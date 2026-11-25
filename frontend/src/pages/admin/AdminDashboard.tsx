import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Fuel,
  Package,
  RefreshCw,
  Search,
  Wrench,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { apiRequest } from '../../services/apiClient';
import { fuelService } from '../../services/fuelService';
import type { FuelSummary } from '../../types/fuel';

interface JobRow {
  id: number;
  jobNumber: string;
  status: string;
  totalCost: number;
}

interface InvoiceRow {
  id: number;
  grandTotal: number;
  paidAmount: number;
  status: string;
}

interface PartRow {
  id: number;
  partCode: string;
  name: string;
  stockQuantity: number;
  reorderLevel: number;
}

export const AdminDashboard: React.FC = () => {
  const [fuelSummary, setFuelSummary] = useState<FuelSummary | null>(null);
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [parts, setParts] = useState<PartRow[]>([]);
  const [partQuery, setPartQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setErrMsg(null);
    setLoading(true);
    try {
      const [fSum, jobRes, invRes, partRes] = await Promise.all([
        fuelService.getSummary().catch(() => null),
        apiRequest<JobRow[]>('/service/jobs').catch(() => []),
        apiRequest<InvoiceRow[]>('/billing/invoices').catch(() => []),
        apiRequest<PartRow[]>('/inventory/parts').catch(() => []),
      ]);
      setFuelSummary(fSum);
      setJobs(Array.isArray(jobRes) ? jobRes : []);
      setInvoices(Array.isArray(invRes) ? invRes : []);
      setParts(Array.isArray(partRes) ? partRes : []);
    } catch {
      setErrMsg('Failed to load live command center metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const fuelRev = Number(fuelSummary?.totalRevenue ?? 0);
  const servicePaid = useMemo(
    () => invoices.reduce((sum, i) => sum + Number(i.paidAmount || 0), 0),
    [invoices]
  );
  const activeJobs = useMemo(
    () => jobs.filter((j) => j.status !== 'COMPLETED' && j.status !== 'CANCELLED').length,
    [jobs]
  );
  const lowStockParts = useMemo(
    () => parts.filter((p) => Number(p.stockQuantity) <= Number(p.reorderLevel)),
    [parts]
  );
  const filteredLowStock = useMemo(() => {
    const q = partQuery.trim().toLowerCase();
    if (!q) return lowStockParts;
    return lowStockParts.filter(
      (p) => p.name.toLowerCase().includes(q) || p.partCode.toLowerCase().includes(q)
    );
  }, [lowStockParts, partQuery]);

  return (
    <DashboardLayout title="Admin Command Center">
      {errMsg && (
        <div className="mb-5 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errMsg}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <p className="text-xs sm:text-sm text-[#475569]">
          Live operational &amp; financial overview across Fuel POS, Service Bays, Inventory, and Billing.
        </p>
        <button
          type="button"
          onClick={loadOverview}
          disabled={loading}
          className="nw-btn-secondary !py-2 !px-4 !text-xs self-start sm:self-auto"
        >
          <RefreshCw className={'w-3.5 h-3.5 ' + (loading ? 'animate-spin' : '')} />
          <span>{loading ? 'Refreshing...' : 'Refresh KPIs'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="nw-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Fuel POS Revenue</span>
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Fuel className="w-4 h-4" />
            </span>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-2">
            LKR {fuelRev.toFixed(2)}
          </div>
          <div className="text-xs text-[#475569] mt-1">
            {Number(fuelSummary?.totalLitresSold ?? 0).toFixed(1)} L dispensed
          </div>
        </div>

        <div className="nw-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Service Collected</span>
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#2563EB] mt-2">
            LKR {servicePaid.toFixed(2)}
          </div>
          <div className="text-xs text-[#475569] mt-1">{invoices.length} invoices generated</div>
        </div>

        <div className="nw-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Active Job Cards</span>
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </span>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-2">
            {activeJobs}
          </div>
          <div className="text-xs text-[#475569] mt-1">{jobs.length} total job cards</div>
        </div>

        <div className="nw-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Low-Stock Parts</span>
            <span className="w-8 h-8 rounded-xl bg-[#0B192C] text-white flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-2">
            {lowStockParts.length}
          </div>
          <div className="text-xs text-[#475569] mt-1">{parts.length} catalog items</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="nw-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-heading text-base font-bold text-[#0B192C]">
              Low-Stock Spare Parts Alert
            </h2>
            {lowStockParts.length > 0 && (
              <div className="relative w-full sm:w-48">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={partQuery}
                  onChange={(e) => setPartQuery(e.target.value)}
                  placeholder="Filter part..."
                  className="nw-input !py-1.5 !pl-8 !text-xs"
                />
              </div>
            )}
          </div>

          {filteredLowStock.length === 0 ? (
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-xs sm:text-sm text-[#0B192C] font-medium">
              {lowStockParts.length === 0
                ? 'All spare parts are above reorder level.'
                : 'No matching low-stock parts found.'}
            </div>
          ) : (
            <ul className="divide-y divide-[#E2E8F0] text-sm">
              {filteredLowStock.map((p) => (
                <li key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-semibold text-[#0B192C]">{p.name}</span>
                    <span className="text-xs font-mono text-[#64748B] ml-2">{p.partCode}</span>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] whitespace-nowrap">
                    {p.stockQuantity} / min {p.reorderLevel}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="nw-card p-5 sm:p-6 space-y-4">
          <h2 className="font-heading text-base font-bold text-[#0B192C]">
            Quick Module Navigation
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm font-semibold">
            <Link
              to="/fuel/pos"
              className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EFF6FF] text-[#0B192C] flex items-center justify-between transition group"
            >
              <span>Fuel POS &amp; Shifts</span>
              <ArrowRight className="w-4 h-4 text-[#2563EB] transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/technician/dashboard"
              className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EFF6FF] text-[#0B192C] flex items-center justify-between transition group"
            >
              <span>Technician Workbench</span>
              <ArrowRight className="w-4 h-4 text-[#2563EB] transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/inventory/dashboard"
              className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EFF6FF] text-[#0B192C] flex items-center justify-between transition group"
            >
              <span>Spare Parts Inventory</span>
              <ArrowRight className="w-4 h-4 text-[#2563EB] transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/accounts/dashboard"
              className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EFF6FF] text-[#0B192C] flex items-center justify-between transition group"
            >
              <span>Billing &amp; Ledger</span>
              <ArrowRight className="w-4 h-4 text-[#2563EB] transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/crm/dashboard"
              className="sm:col-span-2 p-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] text-[#0B192C] hover:text-[#2563EB] border border-[#E2E8F0] hover:border-[#BFDBFE] flex items-center justify-between transition group"
            >
              <span>Customer Relations (CRM)</span>
              <ArrowRight className="w-4 h-4 text-[#2563EB] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};