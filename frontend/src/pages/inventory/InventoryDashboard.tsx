import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Minus,
  Package,
  PackagePlus,
  Plus,
  RefreshCw,
  Search,
  Wrench,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { inventoryService } from '../../services/inventoryService';
import { serviceJobService } from '../../services/serviceJobService';
import type { ApiError } from '../../types/auth';
import type { JobPartUsageItem, SparePartItem } from '../../types/inventory';
import type { JobCardItem } from '../../types/serviceJob';

export const InventoryDashboard: React.FC = () => {
  const [parts, setParts] = useState<SparePartItem[]>([]);
  const [jobs, setJobs] = useState<JobCardItem[]>([]);
  const [usages, setUsages] = useState<JobPartUsageItem[]>([]);
  const [partSearch, setPartSearch] = useState('');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [restockPartId, setRestockPartId] = useState('');
  const [restockQty, setRestockQty] = useState('');
  const [restockRef, setRestockRef] = useState('');

  const [issueJobId, setIssueJobId] = useState('');
  const [issuePartId, setIssuePartId] = useState('');
  const [issueQty, setIssueQty] = useState('');

  const [partCode, setPartCode] = useState('');
  const [partName, setPartName] = useState('');
  const [category, setCategory] = useState('FILTERS');
  const [unitPrice, setUnitPrice] = useState('');
  const [stockQty, setStockQty] = useState('');
  const [reorderLevel, setReorderLevel] = useState('');
  const [supplierName, setSupplierName] = useState('');

  const loadAll = useCallback(async () => {
    setErrorMsg(null);
    try {
      const [partsData, jobsData, usagesData] = await Promise.all([
        inventoryService.getParts(),
        serviceJobService.getJobCards(),
        inventoryService.getUsages(),
      ]);
      setParts(partsData);
      setJobs(jobsData);
      setUsages(usagesData);

      if (partsData.length > 0) {
        if (!restockPartId) setRestockPartId(String(partsData[0].id));
        if (!issuePartId) setIssuePartId(String(partsData[0].id));
      }
      if (jobsData.length > 0 && !issueJobId) {
        setIssueJobId(String(jobsData[0].id));
      }
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to load spare parts inventory.');
    } finally {
      setLoading(false);
    }
  }, [issueJobId, issuePartId, restockPartId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredParts = useMemo(() => {
    const q = partSearch.trim().toLowerCase();
    return parts.filter((pt) => {
      if (onlyLowStock && !pt.lowStock) return false;
      if (!q) return true;
      return (
        pt.partCode.toLowerCase().includes(q) ||
        pt.name.toLowerCase().includes(q) ||
        pt.category.toLowerCase().includes(q)
      );
    });
  }, [parts, partSearch, onlyLowStock]);

  const selectedRestockPart = useMemo(
    () => parts.find((p) => String(p.id) === restockPartId) ?? null,
    [parts, restockPartId]
  );

  const selectedIssuePart = useMemo(
    () => parts.find((p) => String(p.id) === issuePartId) ?? null,
    [parts, issuePartId]
  );

  const adjustRestockQty = (delta: number) => {
    const current = parseInt(restockQty, 10) || 0;
    const next = Math.max(1, current + delta);
    setRestockQty(String(next));
  };

  const adjustIssueQty = (delta: number) => {
    const current = parseInt(issueQty, 10) || 0;
    const maxAvail = selectedIssuePart ? selectedIssuePart.stockQuantity : Number.MAX_SAFE_INTEGER;
    const upper = maxAvail > 0 ? maxAvail : Number.MAX_SAFE_INTEGER;
    const next = Math.min(upper, Math.max(1, current + delta));
    setIssueQty(String(next));
  };

  const setExactIssueQty = (val: number) => {
    if (val <= 0) return;
    setIssueQty(String(val));
  };

  const issueExceedsStock = useMemo(() => {
    const qty = parseInt(issueQty, 10);
    if (!selectedIssuePart || Number.isNaN(qty) || qty <= 0) return false;
    return qty > selectedIssuePart.stockQuantity;
  }, [selectedIssuePart, issueQty]);

  const restockPreviewTotal = useMemo(() => {
    const qty = parseInt(restockQty, 10);
    if (!selectedRestockPart || Number.isNaN(qty) || qty <= 0) return null;
    return selectedRestockPart.stockQuantity + qty;
  }, [selectedRestockPart, restockQty]);

  const issuePreviewTotalCost = useMemo(() => {
    const qty = parseInt(issueQty, 10);
    if (!selectedIssuePart || Number.isNaN(qty) || qty <= 0) return null;
    return selectedIssuePart.unitPrice * qty;
  }, [selectedIssuePart, issueQty]);

  const handleRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockPartId) return;
    const qty = parseInt(restockQty, 10);
    if (Number.isNaN(qty) || qty <= 0) {
      setErrorMsg('Enter a valid restock quantity.');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const updated = await inventoryService.restockPart({
        partId: Number(restockPartId),
        quantityAdded: qty,
        referenceCode: restockRef.trim() || undefined,
      });
      setRestockQty('');
      setRestockRef('');
      setSuccessMsg('Restocked ' + updated.name + ' (New stock: ' + updated.stockQuantity + ').');
      await loadAll();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to restock part.');
    } finally {
      setBusy(false);
    }
  };

  const handleIssuePart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueJobId || !issuePartId) {
      setErrorMsg('Select both a job card and a spare part.');
      return;
    }
    const qty = parseInt(issueQty, 10);
    if (Number.isNaN(qty) || qty <= 0) {
      setErrorMsg('Enter a valid issue quantity.');
      return;
    }
    if (selectedIssuePart && qty > selectedIssuePart.stockQuantity) {
      setErrorMsg(
        `Requested ${qty} exceeds available stock for ${selectedIssuePart.name} (${selectedIssuePart.stockQuantity}).`
      );
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const issued = await inventoryService.issuePartToJob({
        jobCardId: Number(issueJobId),
        partId: Number(issuePartId),
        quantityUsed: qty,
      });
      setIssueQty('');
      setSuccessMsg(
        'Issued ' + issued.quantityUsed + 'x ' + issued.partName + ' to ' + issued.jobNumber + '.'
      );
      await loadAll();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to issue part to job card.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreatePart = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(unitPrice);
    const qty = parseInt(stockQty, 10);
    const reorder = parseInt(reorderLevel, 10);
    if (!partCode.trim() || !partName.trim() || Number.isNaN(price) || price <= 0) {
      setErrorMsg('Please fill part code, name, and valid unit price.');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const created = await inventoryService.createPart({
        partCode: partCode.trim().toUpperCase(),
        name: partName.trim(),
        category,
        unitPrice: price,
        stockQuantity: Number.isNaN(qty) ? 0 : qty,
        reorderLevel: Number.isNaN(reorder) ? 5 : reorder,
        supplierName: supplierName.trim() || undefined,
      });
      setPartCode('');
      setPartName('');
      setUnitPrice('');
      setStockQty('');
      setReorderLevel('');
      setSupplierName('');
      setSuccessMsg('Added new spare part ' + created.partCode + '.');
      await loadAll();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to create spare part.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout title="Spare Parts & Inventory Control">
      {errorMsg && (
        <div className="mb-5 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-3 text-sm text-[#0B192C] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Spare Parts Stock Table */}
      <div className="nw-card p-5 sm:p-6 mb-6 overflow-x-auto space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
            <h2 className="font-heading text-base font-bold text-[#0B192C]">
              Spare Parts Stock ({filteredParts.length} / {parts.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={partSearch}
                onChange={(e) => setPartSearch(e.target.value)}
                placeholder="Search code, part, category..."
                className="nw-input !py-1.5 !pl-8 !text-xs w-52"
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlyLowStock((prev) => !prev)}
              className={
                'px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ' +
                (onlyLowStock
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-[#F8FAFC] text-[#0B192C] border-[#CBD5E1] hover:border-[#2563EB]')
              }
            >
              Low Stock Only
            </button>

            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="nw-btn-secondary !py-1.5 !px-3 !text-xs"
            >
              <RefreshCw className={'w-3.5 h-3.5 ' + (loading ? 'animate-spin' : '')} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[#475569]">
              <th className="py-2.5 pr-3">Code</th>
              <th className="py-2.5 pr-3">Part Name</th>
              <th className="py-2.5 pr-3">Category</th>
              <th className="py-2.5 pr-3">Unit Price (LKR)</th>
              <th className="py-2.5 pr-3">Stock</th>
              <th className="py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filteredParts.map((pt) => (
              <tr key={pt.id} className="hover:bg-[#F8FAFC] transition">
                <td className="py-2.5 pr-3 font-mono text-xs text-[#0B192C]">{pt.partCode}</td>
                <td className="py-2.5 pr-3 font-semibold text-[#0B192C]">{pt.name}</td>
                <td className="py-2.5 pr-3 text-[#475569]">{pt.category}</td>
                <td className="py-2.5 pr-3 text-[#0F172A]">
                  {pt.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td className="py-2.5 pr-3 font-bold text-[#0B192C]">{pt.stockQuantity}</td>
                <td className="py-2.5">
                  {pt.lowStock ? (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#0B192C] text-white">
                      LOW STOCK
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                      IN STOCK
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Restock & Issue to Job Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="nw-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <PackagePlus className="w-4 h-4" />
              </span>
              <h2 className="font-heading text-base font-bold text-[#0B192C]">
                Restock Spare Part
              </h2>
            </div>
            {restockPreviewTotal !== null && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                New Stock: {restockPreviewTotal}
              </span>
            )}
          </div>

          <form onSubmit={handleRestock} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Spare Part
              </label>
              <select
                value={restockPartId}
                onChange={(e) => setRestockPartId(e.target.value)}
                className="nw-input bg-white"
              >
                {parts.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.partCode} - {pt.name} (Stock: {pt.stockQuantity})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#0B192C]">
                    Quantity Added
                  </label>
                  <div className="flex items-center gap-1">
                    {[1, 5, 10, 25].map((inc) => (
                      <button
                        key={inc}
                        type="button"
                        onClick={() => adjustRestockQty(inc)}
                        className="px-1.5 py-0.5 rounded-lg text-[10px] font-bold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] hover:bg-[#2563EB] hover:text-white transition cursor-pointer"
                      >
                        +{inc}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustRestockQty(-1)}
                    aria-label="Decrease restock quantity"
                    className="w-10 h-10 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#2563EB] text-[#0B192C] flex items-center justify-center shrink-0 transition cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    required
                    value={restockQty}
                    onChange={(e) => setRestockQty(e.target.value)}
                    placeholder="Enter qty"
                    className="nw-input text-center font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => adjustRestockQty(1)}
                    aria-label="Increase restock quantity"
                    className="w-10 h-10 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#2563EB] text-[#0B192C] flex items-center justify-center shrink-0 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  GRN / Reference
                </label>
                <input
                  type="text"
                  value={restockRef}
                  onChange={(e) => setRestockRef(e.target.value)}
                  placeholder="GRN-2026-09"
                  className="nw-input"
                />
              </div>
            </div>

            <button type="submit" disabled={busy} className="nw-btn-secondary w-full py-2.5 text-sm">
              <span>{busy ? 'Restocking...' : 'Add Stock'}</span>
            </button>
          </form>
        </div>

        <div className="nw-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <Wrench className="w-4 h-4" />
              </span>
              <h2 className="font-heading text-base font-bold text-[#0B192C]">
                Issue Part to Service Job Card
              </h2>
            </div>
            {issuePreviewTotalCost !== null && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                LKR {issuePreviewTotalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            )}
          </div>

          <form onSubmit={handleIssuePart} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Service Job Card
              </label>
              <select
                value={issueJobId}
                onChange={(e) => setIssueJobId(e.target.value)}
                className="nw-input bg-white"
              >
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.jobNumber} - {j.licensePlate} ({j.serviceName}) [{j.status}]
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Spare Part
                </label>
                <select
                  value={issuePartId}
                  onChange={(e) => setIssuePartId(e.target.value)}
                  className="nw-input bg-white"
                >
                  {parts.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.name} (Avail: {pt.stockQuantity})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#0B192C]">
                    Quantity Used
                  </label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 4].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setExactIssueQty(preset)}
                        className="px-1.5 py-0.5 rounded-lg text-[10px] font-bold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] hover:bg-[#2563EB] hover:text-white transition cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                    {selectedIssuePart && selectedIssuePart.stockQuantity > 0 && (
                      <button
                        type="button"
                        onClick={() => setExactIssueQty(selectedIssuePart.stockQuantity)}
                        className="px-1.5 py-0.5 rounded-lg text-[10px] font-bold bg-[#F8FAFC] text-[#0B192C] border border-[#CBD5E1] hover:border-[#2563EB] hover:text-[#2563EB] transition cursor-pointer"
                      >
                        Max
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustIssueQty(-1)}
                    aria-label="Decrease quantity used"
                    className="w-10 h-10 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#2563EB] text-[#0B192C] flex items-center justify-center shrink-0 transition cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    required
                    value={issueQty}
                    onChange={(e) => setIssueQty(e.target.value)}
                    placeholder="Enter qty"
                    className="nw-input text-center font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => adjustIssueQty(1)}
                    aria-label="Increase quantity used"
                    className="w-10 h-10 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#2563EB] text-[#0B192C] flex items-center justify-center shrink-0 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {issueExceedsStock && selectedIssuePart && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                Only {selectedIssuePart.stockQuantity} units available in stock.
              </div>
            )}

            <button
              type="submit"
              disabled={busy || issueExceedsStock}
              className="nw-btn-primary w-full py-2.5 text-sm"
            >
              <span>
                {busy
                  ? 'Issuing...'
                  : issueExceedsStock
                    ? 'Insufficient Stock'
                    : 'Issue Part & Update Job Bill'}
              </span>
            </button>
          </form>
        </div>
      </div>

      {/* Create Part & Recent Issuances */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="nw-card p-5 sm:p-6">
          <h2 className="font-heading text-base font-bold text-[#0B192C] mb-3">
            Add New Spare Part
          </h2>
          <form onSubmit={handleCreatePart} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={partCode}
                onChange={(e) => setPartCode(e.target.value)}
                placeholder="PRT-AIR-01"
                className="nw-input"
              />
              <input
                type="text"
                required
                value={partName}
                onChange={(e) => setPartName(e.target.value)}
                placeholder="Air Filter Element"
                className="nw-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="nw-input bg-white"
              >
                <option value="FILTERS">FILTERS</option>
                <option value="LUBRICANTS">LUBRICANTS</option>
                <option value="BRAKES">BRAKES</option>
                <option value="IGNITION">IGNITION</option>
                <option value="ELECTRICAL">ELECTRICAL</option>
              </select>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="Unit Price (LKR)"
                className="nw-input"
              />
              <input
                type="number"
                min="0"
                required
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
                placeholder="Initial Stock"
                className="nw-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="number"
                min="0"
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                placeholder="Reorder Level"
                className="nw-input"
              />
              <input
                type="text"
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                placeholder="Supplier Name"
                className="nw-input"
              />
            </div>

            <button type="submit" disabled={busy} className="nw-btn-secondary w-full py-2.5 text-sm">
              <span>Create Part</span>
            </button>
          </form>
        </div>

        <div className="nw-card p-5 sm:p-6 overflow-x-auto">
          <h2 className="font-heading text-base font-bold text-[#0B192C] mb-3">
            Recent Job Part Issuances
          </h2>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#475569]">
                <th className="py-2 pr-2">Job</th>
                <th className="py-2 pr-2">Part</th>
                <th className="py-2 pr-2">Qty</th>
                <th className="py-2">Total (LKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {usages.map((u) => (
                <tr key={u.id} className="hover:bg-[#F8FAFC] transition">
                  <td className="py-2 pr-2 font-mono text-[#0B192C]">{u.jobNumber}</td>
                  <td className="py-2 pr-2 text-[#0F172A]">{u.partName}</td>
                  <td className="py-2 pr-2 text-[#0F172A]">{u.quantityUsed}</td>
                  <td className="py-2 font-bold text-[#0B192C]">{u.lineTotal.toFixed(2)}</td>
                </tr>
              ))}
              {usages.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-[#64748B]">
                    No parts issued yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};