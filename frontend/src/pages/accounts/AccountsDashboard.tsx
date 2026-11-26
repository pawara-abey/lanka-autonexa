import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Globe,
  Printer,
  RefreshCw,
  Search,
  TrendingUp,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { apiRequest } from '../../services/apiClient';
import { fuelService } from '../../services/fuelService';
import type { FuelSummary } from '../../types/fuel';

interface JobCardRow {
  id: number;
  jobNumber: string;
  bayNumber?: string;
  status: string;
  labourCost: number;
  partsCost: number;
  totalCost: number;
  licensePlate?: string;
  serviceName?: string;
  booking?: { bookingCode?: string; customerEmail?: string; vehicle?: { licensePlate?: string } };
}

interface InvoiceRow {
  id: number;
  invoiceNumber: string;
  jobCardId: number;
  jobNumber: string;
  customerEmail: string;
  vehiclePlate: string;
  packageAmount: number;
  labourAmount: number;
  partsAmount: number;
  discountAmount: number;
  grandTotal: number;
  paidAmount: number;
  status: string;
  issuedAt?: string;
}

interface BillingReceiptData {
  receiptNo: string;
  invoiceNumber: string;
  jobNumber: string;
  vehiclePlate: string;
  customerEmail?: string;
  packageAmount: number;
  labourAmount: number;
  partsAmount: number;
  discountAmount: number;
  grandTotal: number;
  amountPaidNow?: number;
  totalPaid: number;
  balanceDue: number;
  paymentMethod?: string;
  status: string;
  issuedAt: string;
  isPaymentReceipt: boolean;
}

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

function fmtMoney(val: number): string {
  return `LKR ${Number(val || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function downloadBillingReceiptPdf(doc: BillingReceiptData) {
  const dateStr = doc.issuedAt ? new Date(doc.issuedAt).toLocaleString() : new Date().toLocaleString();
  const titleBadge = doc.isPaymentReceipt ? 'PAYMENT RECEIPT' : 'SERVICE INVOICE';
  const subtitle = doc.isPaymentReceipt
    ? 'Service Bay & Accounts Ledger - Official Payment Receipt'
    : 'Service Bay & Accounts Ledger - Official Service Invoice';

  const detailRows: Array<[string, string]> = [
    [doc.isPaymentReceipt ? 'Receipt Reference' : 'Document Reference', doc.receiptNo],
    ['Invoice Number', doc.invoiceNumber],
    ['Service Job Card', doc.jobNumber],
    ['Vehicle Plate', doc.vehiclePlate || 'N/A'],
    ['Issued Date & Time', dateStr],
    ['Service Package', fmtMoney(doc.packageAmount)],
    ['Additional Labour', fmtMoney(doc.labourAmount)],
    ['Spare Parts Used', fmtMoney(doc.partsAmount)],
    ['Discount Applied', `- ${fmtMoney(doc.discountAmount)}`],
    ['Invoice Grand Total', fmtMoney(doc.grandTotal)],
  ];

  if (doc.isPaymentReceipt && doc.amountPaidNow !== undefined) {
    detailRows.push(['Payment Received Now', fmtMoney(doc.amountPaidNow)]);
    detailRows.push(['Payment Method', doc.paymentMethod || 'CASH']);
  }

  detailRows.push(['Total Paid to Date', fmtMoney(doc.totalPaid)]);
  detailRows.push(['Balance Due', `${fmtMoney(doc.balanceDue)} (${doc.status})`]);

  const ops: string[] = [];

  // Deep Navy Header Banner (#0B1628 -> RGB 0.043 0.086 0.157)
  ops.push('0.043 0.086 0.157 rg');
  ops.push('0 712 612 80 re f');

  // Electric Royal Blue Accent Strip (#2563EB -> RGB 0.145 0.388 0.922)
  ops.push('0.145 0.388 0.922 rg');
  ops.push('0 708 612 4 re f');

  // Header Typography
  ops.push('BT');
  ops.push('1 1 1 rg');
  ops.push('/F2 20 Tf');
  ops.push('48 746 Td');
  ops.push(`(${toPdfSafeAscii('LANKA AUTONEXA')}) Tj`);

  ops.push('/F1 10 Tf');
  ops.push('0.749 0.859 0.996 rg');
  ops.push('0 -18 Td');
  ops.push(`(${toPdfSafeAscii(subtitle)}) Tj`);

  ops.push('/F2 11 Tf');
  ops.push('1 1 1 rg');
  ops.push('360 18 Td');
  ops.push(`(${toPdfSafeAscii(titleBadge)}) Tj`);
  ops.push('ET');

  // Soft White / Slate Card Container (#F8FAFC)
  ops.push('0.973 0.980 0.988 rg');
  ops.push('48 168 516 516 re f');

  // Card Border (#CBD5E1)
  ops.push('0.796 0.835 0.882 RG');
  ops.push('1 w');
  ops.push('48 168 516 516 re S');

  // Section Heading
  ops.push('BT');
  ops.push('/F2 11 Tf');
  ops.push('0.145 0.388 0.922 rg');
  ops.push('68 656 Td');
  ops.push(`(${toPdfSafeAscii('BILLING & SETTLEMENT SUMMARY')}) Tj`);
  ops.push('ET');

  // Divider line
  ops.push('0.886 0.910 0.941 RG');
  ops.push('0.75 w');
  ops.push('68 644 m 544 644 l S');

  // Key-Value Rows
  let currentY = 622;
  detailRows.forEach(([label, value]) => {
    ops.push('BT');
    ops.push('/F1 10 Tf');
    ops.push('0.278 0.333 0.412 rg');
    ops.push(`72 ${currentY} Td`);
    ops.push(`(${toPdfSafeAscii(label)}) Tj`);
    ops.push('ET');

    ops.push('BT');
    ops.push('/F2 10 Tf');
    ops.push('0.059 0.090 0.165 rg');
    ops.push(`265 ${currentY} Td`);
    ops.push(`(${toPdfSafeAscii(value)}) Tj`);
    ops.push('ET');

    currentY -= 25;
  });

  // Highlight Box (#0B1628 fill with #2563EB left accent bar)
  const highlightLabel = doc.isPaymentReceipt ? 'AMOUNT RECEIVED' : 'GRAND TOTAL';
  const highlightAmount =
    doc.isPaymentReceipt && doc.amountPaidNow !== undefined
      ? fmtMoney(doc.amountPaidNow)
      : fmtMoney(doc.grandTotal);

  ops.push('0.043 0.086 0.157 rg');
  ops.push('68 188 476 46 re f');

  ops.push('0.145 0.388 0.922 rg');
  ops.push('68 188 6 46 re f');

  ops.push('BT');
  ops.push('/F2 11 Tf');
  ops.push('0.749 0.859 0.996 rg');
  ops.push('88 207 Td');
  ops.push(`(${toPdfSafeAscii(highlightLabel)}) Tj`);
  ops.push('ET');

  ops.push('BT');
  ops.push('/F2 14 Tf');
  ops.push('1 1 1 rg');
  ops.push('350 206 Td');
  ops.push(`(${toPdfSafeAscii(highlightAmount)}) Tj`);
  ops.push('ET');

  // Footer Note
  ops.push('BT');
  ops.push('/F1 9.5 Tf');
  ops.push('0.392 0.455 0.545 rg');
  ops.push('48 136 Td');
  ops.push(
    `(${toPdfSafeAscii('Thank you for choosing Lanka AutoNexa Service Center. Please retain this document for your records.')}) Tj`
  );
  ops.push('0 -15 Td');
  ops.push(`(${toPdfSafeAscii('Computer-generated accounts ledger document - No signature required.')}) Tj`);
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
  const safeName = (doc.isPaymentReceipt ? doc.receiptNo : doc.invoiceNumber).replace(/[^a-zA-Z0-9-_]/g, '_');
  link.download = `Lanka-AutoNexa-${safeName}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function printBillingReceipt(doc: BillingReceiptData) {
  const dateStr = doc.issuedAt ? new Date(doc.issuedAt).toLocaleString() : new Date().toLocaleString();
  const docHeading = doc.isPaymentReceipt ? 'Official Payment Receipt' : 'Official Service Invoice';
  const highlightLabel = doc.isPaymentReceipt ? 'Amount Paid Now' : 'Grand Total';
  const highlightValue =
    doc.isPaymentReceipt && doc.amountPaidNow !== undefined
      ? fmtMoney(doc.amountPaidNow)
      : fmtMoney(doc.grandTotal);

  const printWin = window.open('', '_blank', 'width=540,height=760');
  if (!printWin) {
    window.print();
    return;
  }

  printWin.document.write(`
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${docHeading} - ${doc.invoiceNumber}</title>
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
            border: 1px solid #CBD5E1;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 12px 28px rgba(11, 22, 40, 0.08);
          }
          .header {
            background: #0B1628;
            color: #FFFFFF;
            padding: 20px 22px;
            border-bottom: 4px solid #2563EB;
          }
          .brand { font-size: 18px; font-weight: 800; letter-spacing: 0.04em; }
          .subtitle { font-size: 11px; color: #BFDBFE; margin-top: 4px; }
          .body { padding: 20px 22px; }
          .meta-top {
            display: flex;
            justify-content: space-between;
            font-size: 11px;
            color: #475569;
            padding-bottom: 12px;
            margin-bottom: 12px;
            border-bottom: 1px dashed #CBD5E1;
          }
          .row {
            display: flex;
            justify-content: space-between;
            font-size: 12.5px;
            padding: 6px 0;
          }
          .row span { color: #475569; }
          .row strong { color: #0F172A; font-weight: 600; }
          .divider { border-top: 1px solid #E2E8F0; margin: 8px 0; }
          .total-box {
            margin-top: 14px;
            background: #0B1628;
            color: #FFFFFF;
            border-left: 4px solid #2563EB;
            border-radius: 10px;
            padding: 14px 16px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .total-box span { font-size: 11px; color: #BFDBFE; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; }
          .total-box strong { font-size: 16px; font-weight: 800; }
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
            <div class="subtitle">${docHeading}</div>
          </div>
          <div class="body">
            <div class="meta-top">
              <div>Ref: <strong>${doc.receiptNo}</strong></div>
              <div>${dateStr}</div>
            </div>
            <div class="row"><span>Invoice No.</span><strong>${doc.invoiceNumber}</strong></div>
            <div class="row"><span>Service Job</span><strong>${doc.jobNumber}</strong></div>
            <div class="row"><span>Vehicle Plate</span><strong>${doc.vehiclePlate || 'N/A'}</strong></div>
            <div class="divider"></div>
            <div class="row"><span>Service Package</span><strong>${fmtMoney(doc.packageAmount)}</strong></div>
            <div class="row"><span>Additional Labour</span><strong>${fmtMoney(doc.labourAmount)}</strong></div>
            <div class="row"><span>Spare Parts</span><strong>${fmtMoney(doc.partsAmount)}</strong></div>
            <div class="row"><span>Discount</span><strong>- ${fmtMoney(doc.discountAmount)}</strong></div>
            <div class="row"><span>Invoice Grand Total</span><strong>${fmtMoney(doc.grandTotal)}</strong></div>
            <div class="divider"></div>
            ${doc.isPaymentReceipt && doc.paymentMethod ? `<div class="row"><span>Payment Method</span><strong>${doc.paymentMethod}</strong></div>` : ''}
            <div class="row"><span>Total Paid</span><strong>${fmtMoney(doc.totalPaid)}</strong></div>
            <div class="row"><span>Balance Due</span><strong>${fmtMoney(doc.balanceDue)} (${doc.status})</strong></div>
            <div class="total-box">
              <span>${highlightLabel}</span>
              <strong>${highlightValue}</strong>
            </div>
            <div class="footer">
              Thank you for choosing Lanka AutoNexa.<br />
              Please retain this receipt for your records.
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

function buildReceiptFromInvoice(
  inv: InvoiceRow,
  paymentOverride?: { amountPaidNow: number; paymentMethod: string }
): BillingReceiptData {
  const grand = Number(inv.grandTotal || 0);
  const paid = Number(inv.paidAmount || 0);
  const balance = Math.max(0, grand - paid);
  const isPay = Boolean(paymentOverride);
  return {
    receiptNo: isPay ? `RCP-${Date.now().toString().slice(-6)}` : inv.invoiceNumber,
    invoiceNumber: inv.invoiceNumber,
    jobNumber: inv.jobNumber,
    vehiclePlate: inv.vehiclePlate,
    customerEmail: inv.customerEmail,
    packageAmount: Number(inv.packageAmount || 0),
    labourAmount: Number(inv.labourAmount || 0),
    partsAmount: Number(inv.partsAmount || 0),
    discountAmount: Number(inv.discountAmount || 0),
    grandTotal: grand,
    amountPaidNow: paymentOverride?.amountPaidNow,
    totalPaid: paid,
    balanceDue: balance,
    paymentMethod: paymentOverride?.paymentMethod,
    status: inv.status,
    issuedAt: isPay ? new Date().toISOString() : inv.issuedAt || new Date().toISOString(),
    isPaymentReceipt: isPay,
  };
}

const PAYMENT_METHODS = [
  { value: 'CASH', label: 'Cash', icon: Banknote },
  { value: 'CARD', label: 'Card', icon: CreditCard },
  { value: 'ONLINE', label: 'Online', icon: Globe },
] as const;

const getInvoiceStatusBadge = (status: string) => {
  switch (status) {
    case 'PAID':
      return 'bg-emerald-100 text-emerald-800 border border-emerald-300';
    case 'PARTIAL':
      return 'bg-amber-100 text-amber-800 border border-amber-300';
    default:
      return 'bg-rose-100 text-rose-800 border border-rose-300';
  }
};

export const AccountsDashboard: React.FC = () => {
  const [jobs, setJobs] = useState<JobCardRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [fuelSummary, setFuelSummary] = useState<FuelSummary | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [discount, setDiscount] = useState<string>('');
  const [payInvoiceId, setPayInvoiceId] = useState<string>('');
  const [payAmount, setPayAmount] = useState<string>('');
  const [payMethod, setPayMethod] = useState<string>('CASH');
  const [invoiceSearch, setInvoiceSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [receiptModal, setReceiptModal] = useState<BillingReceiptData | null>(null);

  const loadData = useCallback(async () => {
    setErrMsg(null);
    try {
      const [jobsRes, invRes, fSum] = await Promise.all([
        apiRequest<JobCardRow[]>('/service/jobs').catch(() => []),
        apiRequest<InvoiceRow[]>('/billing/invoices'),
        fuelService.getSummary().catch(() => null),
      ]);
      const jobList = Array.isArray(jobsRes) ? jobsRes : [];
      const invList = Array.isArray(invRes) ? invRes : [];
      setJobs(jobList);
      setInvoices(invList);
      setFuelSummary(fSum);
      if (jobList.length > 0 && !selectedJobId) setSelectedJobId(String(jobList[0].id));
      const unpaid = invList.find((x: InvoiceRow) => x.status !== 'PAID') ?? invList[0];
      if (unpaid && !payInvoiceId) {
        setPayInvoiceId(String(unpaid.id));
        const bal = Math.max(0, Number(unpaid.grandTotal) - Number(unpaid.paidAmount));
        setPayAmount(bal > 0 ? bal.toFixed(2) : '');
      }
      return invList;
    } catch {
      setErrMsg('Failed to load billing & job card data.');
      return [];
    }
  }, [payInvoiceId, selectedJobId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const serviceCollected = useMemo(
    () => invoices.reduce((acc, i) => acc + Number(i.paidAmount || 0), 0),
    [invoices]
  );
  const fuelRevenue = Number(fuelSummary?.totalRevenue ?? 0);
  const combinedRevenue = serviceCollected + fuelRevenue;

  const selectedJob = useMemo(
    () => jobs.find((j) => String(j.id) === selectedJobId),
    [jobs, selectedJobId]
  );
  const selectedJobBaseTotal = Number(selectedJob?.totalCost ?? 0);
  const estimatedNetTotal = useMemo(() => {
    const disc = Math.max(0, parseFloat(discount) || 0);
    return Math.max(0, selectedJobBaseTotal - disc);
  }, [selectedJobBaseTotal, discount]);

  const selectedPayInvoice = useMemo(
    () => invoices.find((inv) => String(inv.id) === payInvoiceId),
    [invoices, payInvoiceId]
  );
  const remainingBalance = useMemo(() => {
    if (!selectedPayInvoice) return 0;
    return Math.max(0, Number(selectedPayInvoice.grandTotal) - Number(selectedPayInvoice.paidAmount));
  }, [selectedPayInvoice]);

  const balanceAfterThisPayment = useMemo(() => {
    const entered = Math.max(0, parseFloat(payAmount) || 0);
    return Math.max(0, remainingBalance - entered);
  }, [remainingBalance, payAmount]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesStatus =
        statusFilter === 'ALL' ||
        inv.status === statusFilter ||
        (statusFilter === 'UNPAID' && (inv.status === 'UNPAID' || inv.status === 'PENDING'));
      const q = invoiceSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.jobNumber.toLowerCase().includes(q) ||
        inv.vehiclePlate.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [invoices, invoiceSearch, statusFilter]);

  const applyPercentDiscount = (pct: number) => {
    if (pct <= 0 || selectedJobBaseTotal <= 0) {
      setDiscount('');
      return;
    }
    const calc = (selectedJobBaseTotal * pct) / 100;
    setDiscount(calc.toFixed(2));
  };

  const applyFlatDiscount = (amount: number) => {
    const capped = Math.min(selectedJobBaseTotal, amount);
    setDiscount(capped > 0 ? String(capped) : '');
  };

  const applyPaymentFraction = (fraction: number) => {
    if (remainingBalance <= 0) return;
    setPayAmount((remainingBalance * fraction).toFixed(2));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErrMsg(null);
    if (!selectedJobId) return;
    const discVal = Math.max(0, parseFloat(discount) || 0);
    setBusy(true);
    try {
      const created = await apiRequest<InvoiceRow>('/billing/invoices/generate', {
        method: 'POST',
        body: JSON.stringify({
          jobCardId: Number(selectedJobId),
          discountAmount: discVal,
        }),
      });
      setDiscount('');
      setMsg('Invoice generated successfully.');
      const updatedList = await loadData();
      const targetInv =
        (created?.id ? updatedList.find((x) => x.id === created.id) : null) ??
        updatedList.find((x) => x.jobCardId === Number(selectedJobId)) ??
        created;
      if (targetInv) {
        setReceiptModal(buildReceiptFromInvoice(targetInv));
      }
    } catch (ex: unknown) {
      const m = (ex as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErrMsg(m ?? 'Could not generate invoice.');
    } finally {
      setBusy(false);
    }
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErrMsg(null);
    if (!payInvoiceId) return;
    const amt = parseFloat(payAmount) || 0;
    if (amt <= 0) {
      setErrMsg('Please enter a valid payment amount greater than 0.');
      return;
    }
    const targetId = Number(payInvoiceId);
    const chosenMethod = payMethod;
    setBusy(true);
    try {
      const updatedInv = await apiRequest<InvoiceRow>(`/billing/invoices/${targetId}/pay`, {
        method: 'POST',
        body: JSON.stringify({
          amount: amt,
          paymentMethod: chosenMethod,
        }),
      });
      setMsg('Payment recorded successfully.');
      const updatedList = await loadData();
      const latestInv = updatedList.find((x) => x.id === targetId) ?? updatedInv;
      if (latestInv) {
        const nextBal = Math.max(0, Number(latestInv.grandTotal) - Number(latestInv.paidAmount));
        setPayAmount(nextBal > 0 ? nextBal.toFixed(2) : '');
        setReceiptModal(
          buildReceiptFromInvoice(latestInv, {
            amountPaidNow: amt,
            paymentMethod: chosenMethod,
          })
        );
      }
    } catch {
      setErrMsg('Failed to record payment.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout title="Billing & Accounts Ledger">
      {errMsg && (
        <div className="mb-5 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errMsg}</span>
        </div>
      )}
      {msg && (
        <div className="mb-5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-3 text-sm text-[#0B192C] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {/* Revenue Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="nw-card p-5 shadow-[0_8px_24px_-10px_rgba(15,23,42,0.08)]">
          <div className="text-xs font-semibold text-[#475569]">Service Invoices Paid</div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-1.5">
            LKR {serviceCollected.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">
            Collected across {invoices.filter((i) => Number(i.paidAmount) > 0).length} paid/partial invoices
          </div>
        </div>

        <div className="nw-card p-5 shadow-[0_8px_24px_-10px_rgba(37,99,235,0.12)]">
          <div className="text-xs font-semibold text-[#475569]">Fuel POS Revenue</div>
          <div className="font-heading text-2xl font-extrabold text-[#2563EB] mt-1.5">
            LKR {fuelRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">
            Total dispensed fuel sales ledger
          </div>
        </div>

        <div className="nw-card p-5 !bg-gradient-to-br !from-[#EFF6FF] !via-[#F8FAFC] !to-white border-[#93C5FD] shadow-[0_10px_28px_-10px_rgba(37,99,235,0.2)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1D4ED8]">Combined Station Revenue</span>
            <span className="w-7 h-7 rounded-xl bg-[#2563EB] text-white flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-1.5">
            LKR {combinedRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] font-medium text-[#475569] mt-1">
            Service + Fuel total station inflow
          </div>
        </div>
      </div>

      {/* Generate Invoice & Record Payment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <form
          onSubmit={handleGenerate}
          className="nw-card p-5 sm:p-6 space-y-4 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.08)]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-heading font-bold text-[#0B192C]">
              <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </span>
              <span>Generate Invoice from Job Card</span>
            </div>
            {selectedJob && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F8FAFC] text-[#0B192C] border border-[#CBD5E1]">
                Base: LKR {selectedJobBaseTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
              Select Service Job Card
            </label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="nw-input bg-white"
            >
              {jobs.map((j) => {
                const plate = j.licensePlate ?? j.booking?.vehicle?.licensePlate ?? 'Vehicle';
                return (
                  <option key={j.id} value={j.id}>
                    {j.jobNumber} ({plate}) - LKR {Number(j.totalCost || 0).toFixed(2)} [{j.status}]
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
              <label className="block text-xs font-semibold text-[#0B192C]">
                Discount Amount (LKR)
              </label>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => applyPercentDiscount(0)}
                  className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#F8FAFC] text-[#475569] border border-[#CBD5E1] hover:border-[#2563EB] hover:text-[#2563EB] transition cursor-pointer"
                >
                  Clear
                </button>
                {[5, 10].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => applyPercentDiscount(pct)}
                    className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] hover:bg-[#2563EB] hover:text-white transition cursor-pointer"
                  >
                    {pct}%
                  </button>
                ))}
                {[500, 1000].map((flat) => (
                  <button
                    key={flat}
                    type="button"
                    onClick={() => applyFlatDiscount(flat)}
                    className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] hover:bg-[#2563EB] hover:text-white transition cursor-pointer"
                  >
                    -{flat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <input
                type="number"
                step="0.01"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="Enter discount (optional)"
                className="nw-input"
              />
              <div className="rounded-xl bg-[#EFF6FF]/70 border border-[#BFDBFE] px-3.5 py-2.5 text-xs flex items-center justify-between">
                <span className="text-[#475569] font-medium">Net Total:</span>
                <span className="font-heading font-extrabold text-[#2563EB]">
                  LKR {estimatedNetTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          <button type="submit" disabled={busy || !selectedJobId} className="nw-btn-primary w-full py-2.5 text-sm">
            {busy ? 'Generating...' : 'Generate Invoice'}
          </button>
        </form>

        <form
          onSubmit={handlePay}
          className="nw-card p-5 sm:p-6 space-y-4 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.08)]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-heading font-bold text-[#0B192C]">
              <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </span>
              <span>Record Invoice Payment</span>
            </div>
            {remainingBalance > 0 ? (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                Due: LKR {remainingBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            ) : (
              selectedPayInvoice && (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Fully Settled
                </span>
              )
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
              Select Invoice
            </label>
            <select
              value={payInvoiceId}
              onChange={(e) => {
                const nextId = e.target.value;
                setPayInvoiceId(nextId);
                const found = invoices.find((inv) => String(inv.id) === nextId);
                if (found) {
                  const bal = Math.max(0, Number(found.grandTotal) - Number(found.paidAmount));
                  setPayAmount(bal > 0 ? bal.toFixed(2) : '');
                }
              }}
              className="nw-input bg-white"
            >
              {invoices.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.invoiceNumber} - {inv.vehiclePlate} (Total {Number(inv.grandTotal).toFixed(2)} /
                  Paid {Number(inv.paidAmount).toFixed(2)}) [{inv.status}]
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
              <label className="block text-xs font-semibold text-[#0B192C]">
                Payment Amount (LKR)
              </label>
              {remainingBalance > 0 && (
                <div className="flex items-center gap-1">
                  {[
                    { label: '25%', factor: 0.25 },
                    { label: '50%', factor: 0.5 },
                    { label: 'Full Balance', factor: 1 },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => applyPaymentFraction(opt.factor)}
                      className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] hover:bg-[#2563EB] hover:text-white transition cursor-pointer"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder="Enter amount (LKR)"
                className="nw-input font-semibold"
              />

              <div className="grid grid-cols-3 gap-1.5">
                {PAYMENT_METHODS.map(({ value, label, icon: Icon }) => {
                  const active = payMethod === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setPayMethod(value)}
                      className={
                        'rounded-xl border px-2 py-2 text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer ' +
                        (active
                          ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-[0_4px_12px_-2px_rgba(37,99,235,0.4)]'
                          : 'bg-[#F8FAFC] text-[#0B192C] border-[#CBD5E1] hover:border-[#2563EB]')
                      }
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedPayInvoice && remainingBalance > 0 && (
              <div className="mt-2 text-[11px] text-[#475569] flex items-center justify-between px-1">
                <span>Balance after this payment:</span>
                <span className="font-bold text-[#0B192C]">
                  LKR {balanceAfterThisPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            )}
          </div>

          <button type="submit" disabled={busy || !payInvoiceId} className="nw-btn-primary w-full py-2.5 text-sm">
            {busy ? 'Recording...' : 'Record Payment'}
          </button>
        </form>
      </div>

      {/* Invoices Ledger Table */}
      <div className="nw-card p-5 sm:p-6 overflow-x-auto space-y-4 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="font-heading text-base font-bold text-[#0B192C]">
            Invoices ({filteredInvoices.length} / {invoices.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={invoiceSearch}
                onChange={(e) => setInvoiceSearch(e.target.value)}
                placeholder="Search invoice or plate..."
                className="nw-input !py-1.5 !pl-8 !text-xs w-48"
              />
            </div>

            {(['ALL', 'UNPAID', 'PARTIAL', 'PAID'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={
                  'px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ' +
                  (statusFilter === st
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-[#F8FAFC] text-[#0B192C] border-[#CBD5E1] hover:border-[#2563EB]')
                }
              >
                {st}
              </button>
            ))}

            <button
              type="button"
              onClick={loadData}
              className="nw-btn-secondary !py-1.5 !px-3 !text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[#475569]">
              <th className="py-2.5 pr-3">Invoice #</th>
              <th className="py-2.5 pr-3">Job #</th>
              <th className="py-2.5 pr-3">Vehicle</th>
              <th className="py-2.5 pr-3">Grand Total</th>
              <th className="py-2.5 pr-3">Paid</th>
              <th className="py-2.5 pr-3">Status</th>
              <th className="py-2.5 text-right">Receipt / Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filteredInvoices.map((inv) => {
              const receiptDoc = buildReceiptFromInvoice(inv);
              return (
                <tr key={inv.id} className="hover:bg-[#F8FAFC] transition">
                  <td className="py-2.5 pr-3 font-mono text-xs text-[#0B192C] font-semibold">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-2.5 pr-3">{inv.jobNumber}</td>
                  <td className="py-2.5 pr-3 font-medium">{inv.vehiclePlate}</td>
                  <td className="py-2.5 pr-3 font-bold text-[#0B192C]">
                    {Number(inv.grandTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 pr-3 text-[#2563EB] font-semibold">
                    {Number(inv.paidAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={
                        'inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ' +
                        getInvoiceStatusBadge(inv.status)
                      }
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => printBillingReceipt(receiptDoc)}
                        title="Print Invoice / Receipt"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-[#CBD5E1] bg-white text-[#0B192C] hover:border-[#2563EB] hover:text-[#2563EB] transition cursor-pointer"
                      >
                        <Printer className="w-3 h-3" />
                        <span>Print</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadBillingReceiptPdf(receiptDoc)}
                        title="Download PDF"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] hover:bg-[#2563EB] hover:text-white transition cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Payment / Invoice Receipt Modal (Print + Download PDF) */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                  {receiptModal.isPaymentReceipt ? 'Payment Recorded' : 'Invoice Generated'}
                </div>
                <h3 className="font-heading text-lg font-extrabold text-[#0B192C]">
                  {receiptModal.isPaymentReceipt ? 'Official Payment Receipt' : 'Service Invoice'}
                </h3>
                <div className="text-xs text-[#64748B] mt-0.5">
                  Ref #{receiptModal.receiptNo} | {receiptModal.invoiceNumber}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptModal(null)}
                className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 text-[#475569] hover:text-[#0B192C] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Job Card &amp; Vehicle</span>
                <span className="font-bold text-[#0B192C]">
                  {receiptModal.jobNumber} ({receiptModal.vehiclePlate})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Invoice Grand Total</span>
                <span className="font-semibold text-[#0B192C]">
                  {fmtMoney(receiptModal.grandTotal)}
                </span>
              </div>
              {receiptModal.isPaymentReceipt && receiptModal.paymentMethod && (
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Payment Method</span>
                  <span className="font-semibold text-[#0B192C]">{receiptModal.paymentMethod}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#64748B]">Total Paid to Date</span>
                <span className="font-semibold text-emerald-700">
                  {fmtMoney(receiptModal.totalPaid)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Remaining Balance</span>
                <span className="font-semibold text-[#0B192C]">
                  {fmtMoney(receiptModal.balanceDue)} ({receiptModal.status})
                </span>
              </div>
              <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between items-center">
                <span className="font-bold text-sm text-[#0B192C]">
                  {receiptModal.isPaymentReceipt ? 'Amount Paid Now' : 'Net Invoice Total'}
                </span>
                <span className="font-heading font-extrabold text-base text-[#2563EB]">
                  {receiptModal.isPaymentReceipt && receiptModal.amountPaidNow !== undefined
                    ? fmtMoney(receiptModal.amountPaidNow)
                    : fmtMoney(receiptModal.grandTotal)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => printBillingReceipt(receiptModal)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold border border-[#2563EB] text-[#2563EB] hover:bg-blue-50 transition cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                onClick={() => downloadBillingReceiptPdf(receiptModal)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};