import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Fuel,
  Plus,
  Receipt,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { fuelService } from '../../services/fuelService';
import type { ApiError } from '../../types/auth';
import type {


  FuelCode,
  FuelPaymentMethod,
  FuelSaleItem,
  FuelSummary,
  FuelTypeItem,
  PumpItem,
  RefillItem,
} from '../../types/fuel';

function escapePdfText(input: string): string {
  return input.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function downloadFuelReceiptPdf(sale: {
  id?: string | number;
  receiptNo?: string;
  fuelCode?: string;
  fuelName?: string;
  litres?: number;
  unitPrice?: number;
  totalAmount?: number;
  paymentMethod?: string;
  vehicleNumber?: string;
  customerName?: string;
  createdAt?: string;
}) {
  const receiptTitle = sale.receiptNo ? String(sale.receiptNo) : `SALE-${sale.id ?? Date.now()}`;
  const dateStr = sale.createdAt ? new Date(sale.createdAt).toLocaleString() : new Date().toLocaleString();
  const fuelLabel = `${sale.fuelName || sale.fuelCode || 'Fuel'}${sale.fuelCode ? ` (${sale.fuelCode})` : ''}`;
  const litresStr = `${Number(sale.litres ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L`;
  const rateStr = `LKR ${Number(sale.unitPrice ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / L`;
  const totalStr = `LKR ${Number(sale.totalAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const paymentStr = sale.paymentMethod || 'CASH';
  const vehicleStr = sale.vehicleNumber || 'Walk-in / Pump';
  const customerStr = sale.customerName || 'Forecourt Customer';

  const lines = [
    'LANKA AUTONEXA - FUEL POS RECEIPT',
    '----------------------------------------',
    `Receipt No : ${receiptTitle}`,
    `Date / Time: ${dateStr}`,
    `Fuel Type  : ${fuelLabel}`,
    `Volume     : ${litresStr}`,
    `Unit Rate  : ${rateStr}`,
    `Payment    : ${paymentStr}`,
    `Vehicle    : ${vehicleStr}`,
    `Customer   : ${customerStr}`,
    '----------------------------------------',
    `TOTAL PAID : ${totalStr}`,
    '----------------------------------------',
    'Thank you for choosing Lanka AutoNexa!',
  ];

  const streamOps: string[] = ['BT', '/F1 11 Tf', '50 760 Td', '16 TL'];
  lines.forEach((line, idx) => {
    const safeLine = escapePdfText(line);
    if (idx === 0) {
      streamOps.push('/F2 14 Tf');
      streamOps.push(`(${safeLine}) Tj`);
      streamOps.push('/F1 11 Tf');
    } else {
      streamOps.push(`T* (${safeLine}) Tj`);
    }
  });
  streamOps.push('ET');

  const contentStream = streamOps.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Fuel-Receipt-${receiptTitle.replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function printFuelReceipt(sale: {
  id?: string | number;
  receiptNo?: string;
  fuelCode?: string;
  fuelName?: string;
  litres?: number;
  unitPrice?: number;
  totalAmount?: number;
  paymentMethod?: string;
  vehicleNumber?: string;
  customerName?: string;
  createdAt?: string;
}) {
  const receiptTitle = sale.receiptNo ? String(sale.receiptNo) : `SALE-${sale.id ?? Date.now()}`;
  const dateStr = sale.createdAt ? new Date(sale.createdAt).toLocaleString() : new Date().toLocaleString();
  const fuelLabel = `${sale.fuelName || sale.fuelCode || 'Fuel'}${sale.fuelCode ? ` (${sale.fuelCode})` : ''}`;
  const litresStr = `${Number(sale.litres ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L`;
  const rateStr = `LKR ${Number(sale.unitPrice ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / L`;
  const totalStr = `LKR ${Number(sale.totalAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const printWin = window.open('', '_blank', 'width=440,height=640');
  if (!printWin) {
    window.print();
    return;
  }

  printWin.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>Receipt - ${receiptTitle}</title>
        <style>
          body { font-family: 'Courier New', monospace; padding: 24px; color: #0B192C; max-width: 360px; margin: 0 auto; }
          h2 { margin: 0 0 4px; font-size: 16px; text-align: center; }
          .sub { font-size: 11px; color: #475569; text-align: center; margin-bottom: 14px; }
          hr { border: none; border-top: 1px dashed #94A3B8; margin: 12px 0; }
          .row { display: flex; justify-content: space-between; font-size: 12px; margin: 6px 0; gap: 8px; }
          .total { font-size: 15px; font-weight: 700; }
          .foot { margin-top: 16px; font-size: 11px; text-align: center; color: #475569; }
        </style>
      </head>
      <body>
        <h2>LANKA AUTONEXA</h2>
        <div class="sub">Fuel Station POS Receipt</div>
        <hr />
        <div class="row"><span>Receipt No:</span><strong>${receiptTitle}</strong></div>
        <div class="row"><span>Date/Time:</span><span>${dateStr}</span></div>
        <div class="row"><span>Fuel:</span><strong>${fuelLabel}</strong></div>
        <div class="row"><span>Volume:</span><strong>${litresStr}</strong></div>
        <div class="row"><span>Unit Price:</span><span>${rateStr}</span></div>
        <div class="row"><span>Payment:</span><span>${sale.paymentMethod || 'CASH'}</span></div>
        ${sale.vehicleNumber ? `<div class="row"><span>Vehicle:</span><span>${sale.vehicleNumber}</span></div>` : ''}
        <hr />
        <div class="row total"><span>TOTAL</span><span>${totalStr}</span></div>
        <hr />
        <div class="foot">Thank you for visiting Lanka AutoNexa!</div>
      </body>
    </html>
  `);
  printWin.document.close();
  printWin.focus();
  setTimeout(() => {
    printWin.print();
  }, 150);
}


export const FuelDashboard: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [summary, setSummary] = useState<FuelSummary | null>(null);
  const [receiptSale, setReceiptSale] = useState<any>(null);
  const [fuelTypes, setFuelTypes] = useState<FuelTypeItem[]>([]);
  const [pumps, setPumps] = useState<PumpItem[]>([]);
  const [sales, setSales] = useState<FuelSaleItem[]>([]);
  const [refills, setRefills] = useState<RefillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [lastReceipt, setLastReceipt] = useState<FuelSaleItem | null>(null);

  const [selectedPumpId, setSelectedPumpId] = useState<string>('');
  const [litresInput, setLitresInput] = useState<string>('10');
  const [paymentMethod, setPaymentMethod] = useState<FuelPaymentMethod>('CASH');

  const [refillFuelCode, setRefillFuelCode] = useState<FuelCode>('PETROL_92');
  const [refillLitres, setRefillLitres] = useState<string>('500');
  const [supplierName, setSupplierName] = useState<string>('CEYPETCO');
  const [deliveryRef, setDeliveryRef] = useState<string>('');

  const [newPumpCode, setNewPumpCode] = useState<string>('');
  const [newPumpName, setNewPumpName] = useState<string>('');
  const [newPumpFuelCode, setNewPumpFuelCode] = useState<FuelCode>('PETROL_92');

  const [priceEditCode, setPriceEditCode] = useState<FuelCode>('PETROL_92');
  const [priceEditValue, setPriceEditValue] = useState<string>('');

  const loadAll = useCallback(async () => {
    setErrorMsg(null);
    try {
      const [sumData, typesData, pumpsData, salesData, refillsData] = await Promise.all([
        fuelService.getSummary(),
        fuelService.getFuelTypes(),
        fuelService.getPumps(),
        fuelService.getSales(),
        fuelService.getRefills(),
      ]);
      setSummary(sumData);
      setFuelTypes(typesData);
      setPumps(pumpsData);
      setSales(salesData);
      setRefills(refillsData);

      const firstAvailable = pumpsData.find((p) => p.status === 'AVAILABLE') ?? pumpsData[0];
      if (firstAvailable && !selectedPumpId) {
        setSelectedPumpId(String(firstAvailable.id));
      }
      if (typesData.length > 0 && !priceEditValue) {
        const matched = typesData.find((t) => t.code === priceEditCode) ?? typesData[0];
        setPriceEditValue(String(matched.unitPrice));
      }
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to load fuel operations data.');
    } finally {
      setLoading(false);
    }
  }, [priceEditCode, priceEditValue, selectedPumpId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const selectedPump = useMemo(
    () => pumps.find((p) => String(p.id) === selectedPumpId) ?? null,
    [pumps, selectedPumpId]
  );
  const selectedFuel = useMemo(
    () => (selectedPump ? fuelTypes.find((f) => f.code === selectedPump.fuelCode) ?? null : null),
    [selectedPump, fuelTypes]
  );

  const estimatedTotal = useMemo(() => {
    const qty = parseFloat(litresInput);
    if (!selectedFuel || Number.isNaN(qty) || qty <= 0) return 0;
    return Number((qty * selectedFuel.unitPrice).toFixed(2));
  }, [litresInput, selectedFuel]);

  const exceedsStock = useMemo(() => {
    const qty = parseFloat(litresInput);
    if (!selectedFuel || Number.isNaN(qty) || qty <= 0) return false;
    return qty > selectedFuel.stockLitres;
  }, [litresInput, selectedFuel]);

  const handleRecordSale = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!selectedPumpId) {
      setErrorMsg('Please select a fuel pump.');
      return;
    }
    const qty = parseFloat(litresInput);
    if (Number.isNaN(qty) || qty <= 0) {
      setErrorMsg('Please enter a valid litres quantity greater than 0.');
      return;
    }
    if (selectedFuel && qty > selectedFuel.stockLitres) {
      setErrorMsg(
        `Requested ${qty} L exceeds available ${selectedFuel.name} stock (${selectedFuel.stockLitres} L).`
      );
      return;
    }
    setBusy(true);
    try {
      const receipt = await fuelService.recordSale({
        pumpId: Number(selectedPumpId),
        litres: qty,
        paymentMethod,
      });
      setLastReceipt(receipt);
      setSuccessMsg('Sale completed! Receipt: ' + receipt.receiptNumber);
      const rawReceipt = receipt as any;
      setReceiptSale({
        id: rawReceipt?.id,
        receiptNo: rawReceipt?.receiptNumber || rawReceipt?.receiptNo || `RCP-${Date.now().toString().slice(-6)}`,
        fuelCode: rawReceipt?.fuelCode || '',
        fuelName: rawReceipt?.fuelName || rawReceipt?.fuelCode || 'Fuel',
        litres: Number(rawReceipt?.litres ?? 0),
        unitPrice: Number(rawReceipt?.unitPrice ?? 0),
        totalAmount: Number(rawReceipt?.totalAmount ?? 0),
        paymentMethod: rawReceipt?.paymentMethod || 'CASH',
        vehicleNumber: rawReceipt?.vehicleNumber || '',
        createdAt: rawReceipt?.createdAt || new Date().toISOString(),
      });
      await loadAll();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Unable to process fuel sale.');
    } finally {
      setBusy(false);
    }
  };

  const handleRecordRefill = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const qty = parseFloat(refillLitres);
    if (Number.isNaN(qty) || qty <= 0) {
      setErrorMsg('Please enter valid refill litres.');
      return;
    }
    setBusy(true);
    try {
      const created = await fuelService.recordRefill({
        fuelCode: refillFuelCode,
        litresAdded: qty,
        supplierName: supplierName.trim() || undefined,
        deliveryReference: deliveryRef.trim() || undefined,
      });
      setDeliveryRef('');
      setSuccessMsg('Added ' + created.litresAdded + ' L to ' + created.fuelName + '.');
      await loadAll();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to record fuel refill.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreatePump = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPumpCode.trim() || !newPumpName.trim()) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      await fuelService.createPump({
        pumpCode: newPumpCode.trim().toUpperCase(),
        pumpName: newPumpName.trim(),
        fuelCode: newPumpFuelCode,
      });
      setNewPumpCode('');
      setNewPumpName('');
      setSuccessMsg('New fuel pump created.');
      await loadAll();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to create pump.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePump = async (id: number) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      await fuelService.deletePump(id);
      setSuccessMsg('Pump deactivated.');
      await loadAll();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to delete pump.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdatePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(priceEditValue);
    if (Number.isNaN(val) || val <= 0) {
      setErrorMsg('Enter a valid unit price.');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      await fuelService.updatePrice(priceEditCode, val);
      setSuccessMsg('Updated ' + priceEditCode + ' unit price to LKR ' + val.toFixed(2) + '.');
      await loadAll();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to update price.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
    <DashboardLayout title="Fuel Sales & Pump Operations">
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="nw-card p-5">
          <div className="text-xs font-semibold text-[#475569]">Total Fuel Sold</div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-1">
            {(summary?.totalLitresSold ?? 0).toLocaleString()} L
          </div>
        </div>
        <div className="nw-card p-5">
          <div className="text-xs font-semibold text-[#475569]">Total Fuel Revenue</div>
          <div className="font-heading text-2xl font-extrabold text-[#2563EB] mt-1">
            LKR {(summary?.totalRevenue ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="nw-card p-5">
          <div className="text-xs font-semibold text-[#475569]">Sales Transactions</div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-1">
            {summary?.totalTransactions ?? 0}
          </div>
        </div>
        <div
          className={
            'nw-card p-5 transition ' +
            ((summary?.lowStockFuelCount ?? 0) > 0
              ? 'border-2 border-red-500 ring-2 ring-red-500/20 bg-red-50/40'
              : 'border-slate-200 bg-white')
          }
        >
          <div
            className={
              'text-xs font-semibold ' +
              ((summary?.lowStockFuelCount ?? 0) > 0 ? 'text-red-600' : 'text-[#475569]')
            }
          >
            Low Stock Alerts
          </div>
          <div
            className={
              'font-heading text-2xl font-extrabold mt-1 ' +
              ((summary?.lowStockFuelCount ?? 0) > 0 ? 'text-red-600' : 'text-[#0B192C]')
            }
          >
            {summary?.lowStockFuelCount ?? 0}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">
            {(summary?.lowStockFuelCount ?? 0) > 0
              ? 'Fuel tank(s) need refill'
              : 'All tanks at normal level'}
          </div>
        </div>
      </div>

      {/* Fuel Tanks & Unit Prices */}
      <div className="nw-card p-5 sm:p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </span>
            <h2 className="font-heading text-base font-bold text-[#0B192C]">
              Fuel Tanks, Stock &amp; Unit Prices
            </h2>
          </div>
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

        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {fuelTypes.map((ft) => {
            const isEmpty = Number(ft.stockLitres) <= 0;
            const isLow = !isEmpty && Boolean(ft.lowStock);
            const pct =
              ft.tankCapacityLitres > 0
                ? Math.min(100, Math.round((ft.stockLitres / ft.tankCapacityLitres) * 100))
                : 0;
            return (
              <div
                key={ft.id}
                className={
                  'rounded-2xl border p-4 transition flex flex-col justify-between ' +
                  (isEmpty
                    ? 'border-2 border-red-500 bg-red-50/40'
                    : isLow
                    ? 'border-2 border-red-400 bg-red-50/25'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]')
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] truncate">
                      {ft.code}
                    </span>
                    {isEmpty ? (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-600 text-white whitespace-nowrap shrink-0">
                        OUT OF STOCK
                      </span>
                    ) : isLow ? (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-500 text-white whitespace-nowrap shrink-0">
                        LOW STOCK
                      </span>
                    ) : null}
                  </div>
                  <div className="font-heading text-sm font-bold text-[#0B192C] mt-1.5">
                    {ft.name}
                  </div>
                  <div className="font-heading text-base font-extrabold text-[#2563EB] mt-1">
                    LKR {Number(ft.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })} / L
                  </div>
                  <div className="text-xs text-[#475569] mt-2">
                    Stock:{' '}
                    <strong className={isEmpty ? 'text-red-600' : 'text-[#0B192C]'}>
                      {ft.stockLitres.toLocaleString()} L
                    </strong>{' '}
                    / {ft.tankCapacityLitres.toLocaleString()} L
                  </div>
                  {isEmpty && (
                    <div className="text-[11px] font-semibold text-red-600 mt-2 leading-snug">
                      Tank empty — refill needed
                    </div>
                  )}
                  {isLow && (
                    <div className="text-[11px] font-medium text-red-600 mt-1.5 leading-snug">
                      Low stock — refill soon
                    </div>
                  )}
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mt-3">
                  <div
                    className={
                      isEmpty
                        ? 'h-full bg-red-600'
                        : isLow
                        ? 'h-full bg-red-500'
                        : 'h-full bg-[#2563EB]'
                    }
                    style={{ width: String(pct) + '%' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* POS Sale & Tank Refill */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="nw-card p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Fuel className="w-4 h-4" />
            </span>
            <h2 className="font-heading text-base font-bold text-[#0B192C]">
              Record Fuel Sale (POS)
            </h2>
          </div>

          <form onSubmit={handleRecordSale} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Select Pump
              </label>
              <select
                value={selectedPumpId}
                onChange={(e) => setSelectedPumpId(e.target.value)}
                className="nw-input bg-white"
              >
                <option value="">-- Choose an active pump --</option>
                {pumps.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.pumpCode} - {p.pumpName} ({p.fuelName}) [{p.status}]
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#0B192C]">Litres</label>
                  <div className="flex gap-1">
                    {['5', '10', '20', '50'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setLitresInput(preset)}
                        className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#F8FAFC] hover:bg-[#EFF6FF] text-[#0B192C] hover:text-[#2563EB] border border-[#CBD5E1] transition cursor-pointer"
                      >
                        {preset}L
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  step="0.001"
                  min="0.001"
                  required
                  value={litresInput}
                  onChange={(e) => setLitresInput(e.target.value)}
                  className="nw-input"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as FuelPaymentMethod)}
                  className="nw-input bg-white"
                >
                  <option value="CASH">CASH</option>
                  <option value="CARD">CARD</option>
                  <option value="ONLINE">ONLINE</option>
                </select>
              </div>
            </div>

            <div
              className={
                'rounded-xl border p-3.5 flex items-center justify-between text-sm ' +
                (exceedsStock
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-[#F8FAFC] border-[#E2E8F0]')
              }
            >
              <div>
                <span className="text-[#475569]">Unit Price: </span>
                <strong className="text-[#0B192C]">
                  LKR {(selectedFuel?.unitPrice ?? 0).toFixed(2)}
                </strong>
                {selectedFuel && (
                  <span className="text-xs text-[#475569] ml-2">
                    (Avail: {selectedFuel.stockLitres.toLocaleString()} L)
                  </span>
                )}
              </div>
              <div>
                <span className="text-[#475569]">Total: </span>
                <strong className="font-heading text-base text-[#2563EB]">
                  LKR {estimatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </strong>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy || exceedsStock}
              className="nw-btn-primary w-full py-3 text-sm"
            >
              <span>
                {busy
                  ? 'Processing...'
                  : exceedsStock
                    ? 'Insufficient Tank Stock'
                    : 'Complete Fuel Sale & Generate Bill'}
              </span>
            </button>
          </form>

          {lastReceipt && (
            <div className="mt-4 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 text-xs text-[#0B192C]">
              <div className="flex items-center justify-between font-bold text-[#2563EB] mb-1">
                <span className="inline-flex items-center gap-1.5">
                  <Receipt className="w-4 h-4" /> Receipt #{lastReceipt.receiptNumber}
                </span>
                <span>{lastReceipt.paymentMethod}</span>
              </div>
              <div>
                Pump: <strong>{lastReceipt.pumpCode}</strong> | Fuel:{' '}
                <strong>{lastReceipt.fuelName}</strong>
              </div>
              <div className="mt-1">
                Qty: <strong>{lastReceipt.litres} L</strong> @ LKR{' '}
                {lastReceipt.unitPrice.toFixed(2)} ={' '}
                <strong className="text-sm text-[#0B192C]">
                  LKR {lastReceipt.totalAmount.toFixed(2)}
                </strong>
              </div>
            </div>
          )}
        </div>

        <div className="nw-card p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </span>
            <h2 className="font-heading text-base font-bold text-[#0B192C]">
              Record Fuel Tank Refill
            </h2>
          </div>

          <form onSubmit={handleRecordRefill} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Fuel Type
                </label>
                <select
                  value={refillFuelCode}
                  onChange={(e) => setRefillFuelCode(e.target.value as FuelCode)}
                  className="nw-input bg-white"
                >
                  <option value="PETROL_92">Petrol 92</option>
                  <option value="PETROL_95">Petrol 95</option>
                  <option value="AUTO_DIESEL">Auto Diesel</option>
                  <option value="SUPER_DIESEL">Super Diesel</option>
                  <option value="KEROSENE">Kerosene</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Litres Added
                </label>
                <input
                  type="number"
                  step="0.001"
                  min="0.001"
                  required
                  value={refillLitres}
                  onChange={(e) => setRefillLitres(e.target.value)}
                  className="nw-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Supplier
                </label>
                <input
                  type="text"
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  placeholder="CEYPETCO / IOC"
                  className="nw-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Delivery Reference
                </label>
                <input
                  type="text"
                  value={deliveryRef}
                  onChange={(e) => setDeliveryRef(e.target.value)}
                  placeholder="BOWSER-2026-01"
                  className="nw-input"
                />
              </div>
            </div>

            <button type="submit" disabled={busy} className="nw-btn-secondary w-full py-3 text-sm">
              <span>{busy ? 'Saving...' : 'Add Fuel Stock Refill'}</span>
            </button>
          </form>

          <div className="mt-5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2">
              Recent Refills
            </h3>
            <div className="max-h-40 overflow-y-auto divide-y divide-[#E2E8F0] text-xs">
              {refills.slice(0, 6).map((r) => (
                <div key={r.id} className="py-2 flex items-center justify-between">
                  <div>
                    <strong className="text-[#0B192C]">{r.fuelName}</strong> (+{r.litresAdded} L)
                    <span className="text-[#64748B] ml-2">{r.supplierName || ''}</span>
                  </div>
                  <span className="text-[#64748B]">
                    {new Date(r.refilledAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
              {refills.length === 0 && (
                <div className="py-3 text-[#64748B]">No refills recorded yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Admin Pump & Price Controls */}
      {isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="nw-card p-5 sm:p-6">
            <h2 className="font-heading text-base font-bold text-[#0B192C] mb-3">
              Create Fuel Pump (Admin)
            </h2>
            <form onSubmit={handleCreatePump} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={newPumpCode}
                onChange={(e) => setNewPumpCode(e.target.value)}
                placeholder="PUMP-01"
                className="nw-input"
              />
              <input
                type="text"
                required
                value={newPumpName}
                onChange={(e) => setNewPumpName(e.target.value)}
                placeholder="Island A - Pump 1"
                className="nw-input"
              />
              <select
                value={newPumpFuelCode}
                onChange={(e) => setNewPumpFuelCode(e.target.value as FuelCode)}
                className="nw-input bg-white"
              >
                <option value="PETROL_92">Petrol 92</option>
                <option value="PETROL_95">Petrol 95</option>
                <option value="AUTO_DIESEL">Auto Diesel</option>
                <option value="SUPER_DIESEL">Super Diesel</option>
                <option value="KEROSENE">Kerosene</option>
              </select>
              <button type="submit" disabled={busy} className="nw-btn-primary sm:col-span-3 py-2.5 text-sm">
                <Plus className="w-4 h-4" />
                <span>Add Pump</span>
              </button>
            </form>
          </div>

          <div className="nw-card p-5 sm:p-6">
            <h2 className="font-heading text-base font-bold text-[#0B192C] mb-3">
              Update Fuel Price (Admin)
            </h2>
            <form onSubmit={handleUpdatePrice} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={priceEditCode}
                onChange={(e) => {
                  const code = e.target.value as FuelCode;
                  setPriceEditCode(code);
                  const found = fuelTypes.find((t) => t.code === code);
                  if (found) setPriceEditValue(String(found.unitPrice));
                }}
                className="nw-input bg-white"
              >
                <option value="PETROL_92">Petrol 92</option>
                <option value="PETROL_95">Petrol 95</option>
                <option value="AUTO_DIESEL">Auto Diesel</option>
                <option value="SUPER_DIESEL">Super Diesel</option>
                <option value="KEROSENE">Kerosene</option>
              </select>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={priceEditValue}
                onChange={(e) => setPriceEditValue(e.target.value)}
                placeholder="Unit Price (LKR)"
                className="nw-input"
              />
              <button type="submit" disabled={busy} className="nw-btn-secondary py-2.5 text-sm">
                <span>Update Price</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Pumps & Recent Sales */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="nw-card p-5 sm:p-6">
          <h2 className="font-heading text-base font-bold text-[#0B192C] mb-3">
            Pumps ({pumps.length})
          </h2>
          <div className="divide-y divide-[#E2E8F0] text-sm">
            {pumps.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[#0B192C]">
                    {p.pumpCode}{' '}
                    <span className="font-normal text-[#475569]">- {p.pumpName}</span>
                  </div>
                  <div className="text-xs text-[#475569]">
                    {p.fuelName} |{' '}
                    <span className="font-semibold text-[#2563EB]">{p.status}</span>
                  </div>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDeletePump(p.id)}
                    title="Deactivate Pump"
                    className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            {pumps.length === 0 && (
              <div className="py-4 text-[#64748B] text-xs">No pumps configured yet.</div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 nw-card p-5 sm:p-6 overflow-x-auto">
          <h2 className="font-heading text-base font-bold text-[#0B192C] mb-3">
            Recent Fuel Sales
          </h2>
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#475569]">
                <th className="py-2 pr-3">Receipt</th>
                <th className="py-2 pr-3">Pump</th>
                <th className="py-2 pr-3">Fuel</th>
                <th className="py-2 pr-3">Litres</th>
                <th className="py-2 pr-3">Total (LKR)</th>
                <th className="py-2">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {sales.map((s) => (
                <tr key={s.id} className="hover:bg-[#F8FAFC] transition">
                  <td className="py-2.5 pr-3 font-mono text-xs text-[#0B192C]">
                    {s.receiptNumber}
                  </td>
                  <td className="py-2.5 pr-3 text-[#0F172A]">{s.pumpCode}</td>
                  <td className="py-2.5 pr-3 text-[#0F172A]">{s.fuelName}</td>
                  <td className="py-2.5 pr-3 text-[#0F172A]">{s.litres} L</td>
                  <td className="py-2.5 pr-3 font-bold text-[#0B192C]">
                    {s.totalAmount.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-[#475569]">{s.paymentMethod}</td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-[#64748B]">
                    No fuel sales recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>

      {/* POS Sale Receipt Modal (Print Bill + Download PDF) */}
      {receiptSale && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                  Fuel Sale Recorded
                </div>
                <h3 className="font-heading text-lg font-extrabold text-[#0B192C]">
                  POS Bill &amp; Receipt
                </h3>
                <div className="text-xs text-[#64748B] mt-0.5">
                  {receiptSale.receiptNo ? `Receipt #${receiptSale.receiptNo}` : `Sale #${receiptSale.id ?? ''}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptSale(null)}
                className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 text-[#475569] hover:text-[#0B192C] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Fuel Type</span>
                <span className="font-bold text-[#0B192C]">
                  {receiptSale.fuelName || receiptSale.fuelCode || 'Fuel'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Dispensed Volume</span>
                <span className="font-bold text-[#0B192C]">
                  {Number(receiptSale.litres ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} L
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Unit Rate</span>
                <span className="font-semibold text-[#0B192C]">
                  LKR {Number(receiptSale.unitPrice ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} / L
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Payment Method</span>
                <span className="font-semibold text-[#0B192C]">{receiptSale.paymentMethod || 'CASH'}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between items-center">
                <span className="font-bold text-sm text-[#0B192C]">Total Amount</span>
                <span className="font-heading font-extrabold text-base text-[#2563EB]">
                  LKR {Number(receiptSale.totalAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => printFuelReceipt(receiptSale)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold border border-[#2563EB] text-[#2563EB] hover:bg-blue-50 transition cursor-pointer"
              >
                Print Bill
              </button>
              <button
                type="button"
                onClick={() => downloadFuelReceiptPdf(receiptSale)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition cursor-pointer"
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};