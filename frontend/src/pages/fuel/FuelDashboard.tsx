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

function toPdfSafeAscii(input: string): string {
  return input
    .replace(/\u2014|\u2013/g, '-')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u2022/g, '*')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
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

  const detailRows: Array<[string, string]> = [
    ['Receipt Number', receiptTitle],
    ['Issued Date & Time', dateStr],
    ['Fuel Grade', fuelLabel],
    ['Dispensed Volume', litresStr],
    ['Unit Price', rateStr],
    ['Payment Method', paymentStr],
    ['Vehicle Reference', vehicleStr],
    ['Customer', customerStr],
  ];

  // US Letter page: 612 x 792 pt (origin bottom-left)
  const ops: string[] = [];

  // Top Navy Header Banner (#0B1628 -> RGB 0.043 0.086 0.157)
  ops.push('0.043 0.086 0.157 rg');
  ops.push('0 684 612 108 re f');

  // Electric Blue Accent Strip (#2563EB -> RGB 0.145 0.388 0.922)
  ops.push('0.145 0.388 0.922 rg');
  ops.push('0 678 612 6 re f');

  // Brand & Document Title in Header
  ops.push('BT');
  ops.push('1 1 1 rg');
  ops.push('/F2 20 Tf');
  ops.push('48 746 Td');
  ops.push(`(${toPdfSafeAscii('LANKA AUTONEXA')}) Tj`);

  ops.push('/F1 10 Tf');
  ops.push('0.749 0.859 0.996 rg');
  ops.push('0 -18 Td');
  ops.push(`(${toPdfSafeAscii('Fuel Station Point of Sale - Official Tax / Sales Receipt')}) Tj`);

  ops.push('/F2 11 Tf');
  ops.push('1 1 1 rg');
  ops.push('360 18 Td');
  ops.push(`(${toPdfSafeAscii('OFFICIAL RECEIPT')}) Tj`);

  ops.push('ET');

  // Soft White / Slate Card Container (#F8FAFC -> RGB 0.973 0.980 0.988)
  ops.push('0.973 0.980 0.988 rg');
  ops.push('48 310 516 336 re f');

  // Card Border (#CBD5E1 -> RGB 0.796 0.835 0.882)
  ops.push('0.796 0.835 0.882 RG');
  ops.push('1 w');
  ops.push('48 310 516 336 re S');

  // Section Heading inside Card
  ops.push('BT');
  ops.push('/F2 11 Tf');
  ops.push('0.145 0.388 0.922 rg');
  ops.push('68 618 Td');
  ops.push(`(${toPdfSafeAscii('TRANSACTION SUMMARY')}) Tj`);
  ops.push('ET');

  // Divider line under section heading
  ops.push('0.886 0.910 0.941 RG');
  ops.push('0.75 w');
  ops.push('68 606 m 544 606 l S');

  // Key-Value Rows
  let currentY = 582;
  detailRows.forEach(([label, value], index) => {
    if (index > 0 && index % 2 === 1) {
      ops.push('0.945 0.961 0.976 rg');
      ops.push(`64 ${currentY - 5} 484 22 re f`);
    }

    ops.push('BT');
    ops.push('/F1 10.5 Tf');
    ops.push('0.278 0.333 0.412 rg');
    ops.push(`72 ${currentY} Td`);
    ops.push(`(${toPdfSafeAscii(label)}) Tj`);
    ops.push('ET');

    ops.push('BT');
    ops.push('/F2 10.5 Tf');
    ops.push('0.059 0.090 0.165 rg');
    ops.push(`255 ${currentY} Td`);
    ops.push(`(${toPdfSafeAscii(value)}) Tj`);
    ops.push('ET');

    currentY -= 28;
  });

  // Total Highlight Box (#0B1628 fill with #2563EB left accent bar)
  ops.push('0.043 0.086 0.157 rg');
  ops.push('68 332 476 46 re f');

  ops.push('0.145 0.388 0.922 rg');
  ops.push('68 332 6 46 re f');

  ops.push('BT');
  ops.push('/F2 11 Tf');
  ops.push('0.749 0.859 0.996 rg');
  ops.push('88 351 Td');
  ops.push(`(${toPdfSafeAscii('TOTAL AMOUNT PAID')}) Tj`);
  ops.push('ET');

  ops.push('BT');
  ops.push('/F2 14 Tf');
  ops.push('1 1 1 rg');
  ops.push('360 350 Td');
  ops.push(`(${toPdfSafeAscii(totalStr)}) Tj`);
  ops.push('ET');

  // Footer Note
  ops.push('BT');
  ops.push('/F1 9.5 Tf');
  ops.push('0.392 0.455 0.545 rg');
  ops.push('48 278 Td');
  ops.push(`(${toPdfSafeAscii('Thank you for refueling with Lanka AutoNexa. Please retain this receipt for your records.')}) Tj`);
  ops.push('0 -15 Td');
  ops.push(`(${toPdfSafeAscii('Computer-generated POS receipt - No signature required.')}) Tj`);
  ops.push('ET');

  const contentStream = ops.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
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
  link.download = `Lanka-AutoNexa-Receipt-${receiptTitle.replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`;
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

  const printWin = window.open('', '_blank', 'width=520,height=720');
  if (!printWin) {
    window.print();
    return;
  }

  printWin.document.write(`
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Receipt - ${receiptTitle}</title>
        <style>
          * { box-sizing: border-box; }
          body {
            font-family: 'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
            background: #F8FAFC;
            color: #0F172A;
            margin: 0;
            padding: 28px 18px;
          }
          .sheet {
            max-width: 440px;
            margin: 0 auto;
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 25px rgba(11, 22, 40, 0.08);
          }
          .header {
            background: #0B1628;
            color: #FFFFFF;
            padding: 20px 24px;
            border-bottom: 4px solid #2563EB;
          }
          .brand {
            font-size: 18px;
            font-weight: 800;
            letter-spacing: 0.04em;
          }
          .subtitle {
            font-size: 12px;
            color: #BFDBFE;
            margin-top: 3px;
          }
          .body {
            padding: 22px 24px;
          }
          .meta-top {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            color: #475569;
            padding-bottom: 14px;
            border-bottom: 1px solid #E2E8F0;
            margin-bottom: 14px;
          }
          .meta-top strong {
            color: #0F172A;
          }
          .row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 10px;
            border-radius: 8px;
            font-size: 13px;
          }
          .row:nth-child(even) {
            background: #F8FAFC;
          }
          .row span {
            color: #475569;
          }
          .row strong {
            color: #0F172A;
            font-weight: 600;
          }
          .total-box {
            margin-top: 18px;
            background: #0B1628;
            color: #FFFFFF;
            border-left: 5px solid #2563EB;
            border-radius: 10px;
            padding: 14px 16px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .total-box span {
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.05em;
            color: #BFDBFE;
          }
          .total-box strong {
            font-size: 18px;
            font-weight: 800;
            color: #FFFFFF;
          }
          .footer {
            text-align: center;
            font-size: 11px;
            color: #64748B;
            margin-top: 18px;
            line-height: 1.5;
          }
          @media print {
            body { background: #FFFFFF; padding: 0; }
            .sheet { box-shadow: none; border: 1px solid #CBD5E1; max-width: 100%; }
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="header">
            <div class="brand">LANKA AUTONEXA</div>
            <div class="subtitle">Fuel Station POS - Official Sales Receipt</div>
          </div>
          <div class="body">
            <div class="meta-top">
              <div>Receipt: <strong>${receiptTitle}</strong></div>
              <div>${dateStr}</div>
            </div>
            <div class="row"><span>Fuel Grade</span><strong>${fuelLabel}</strong></div>
            <div class="row"><span>Dispensed Volume</span><strong>${litresStr}</strong></div>
            <div class="row"><span>Unit Price</span><strong>${rateStr}</strong></div>
            <div class="row"><span>Payment Method</span><strong>${sale.paymentMethod || 'CASH'}</strong></div>
            ${sale.vehicleNumber ? `<div class="row"><span>Vehicle No.</span><strong>${sale.vehicleNumber}</strong></div>` : ''}
            <div class="total-box">
              <span>TOTAL PAID</span>
              <strong>${totalStr}</strong>
            </div>
            <div class="footer">
              Thank you for choosing Lanka AutoNexa.<br />
              Please keep this receipt for your records.
            </div>
          </div>
        </div>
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