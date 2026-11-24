import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  FileText,
  RefreshCw,
  Search,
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

export const AccountsDashboard: React.FC = () => {
  const [jobs, setJobs] = useState<JobCardRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [fuelSummary, setFuelSummary] = useState<FuelSummary | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [discount, setDiscount] = useState<string>('0');
  const [payInvoiceId, setPayInvoiceId] = useState<string>('');
  const [payAmount, setPayAmount] = useState<string>('');
  const [payMethod, setPayMethod] = useState<string>('CASH');
  const [invoiceSearch, setInvoiceSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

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
        setPayAmount(String(Math.max(0, Number(unpaid.grandTotal) - Number(unpaid.paidAmount))));
      }
    } catch {
      setErrMsg('Failed to load billing & job card data.');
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

  const selectedJob = useMemo(
    () => jobs.find((j) => String(j.id) === selectedJobId),
    [jobs, selectedJobId]
  );
  const estimatedNetTotal = useMemo(() => {
    const base = Number(selectedJob?.totalCost ?? 0);
    const disc = Math.max(0, parseFloat(discount) || 0);
    return Math.max(0, base - disc);
  }, [selectedJob, discount]);

  const selectedPayInvoice = useMemo(
    () => invoices.find((inv) => String(inv.id) === payInvoiceId),
    [invoices, payInvoiceId]
  );
  const remainingBalance = useMemo(() => {
    if (!selectedPayInvoice) return 0;
    return Math.max(0, Number(selectedPayInvoice.grandTotal) - Number(selectedPayInvoice.paidAmount));
  }, [selectedPayInvoice]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
      const q = invoiceSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.jobNumber.toLowerCase().includes(q) ||
        inv.vehiclePlate.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [invoices, invoiceSearch, statusFilter]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErrMsg(null);
    if (!selectedJobId) return;
    const discVal = Math.max(0, parseFloat(discount) || 0);
    setBusy(true);
    try {
      await apiRequest('/billing/invoices/generate', {
        method: 'POST',
        body: JSON.stringify({
          jobCardId: Number(selectedJobId),
          discountAmount: discVal,
        }),
      });
      setMsg('Invoice generated successfully.');
      await loadData();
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
    setBusy(true);
    try {
      await apiRequest(`/billing/invoices/${payInvoiceId}/pay`, {
        method: 'POST',
        body: JSON.stringify({
          amount: amt,
          paymentMethod: payMethod,
        }),
      });
      setMsg('Payment recorded successfully.');
      await loadData();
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="nw-card p-5">
          <div className="text-xs font-semibold text-[#475569]">Service Invoices Paid</div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-1">
            LKR {serviceCollected.toFixed(2)}
          </div>
        </div>
        <div className="nw-card p-5">
          <div className="text-xs font-semibold text-[#475569]">Fuel POS Revenue</div>
          <div className="font-heading text-2xl font-extrabold text-[#2563EB] mt-1">
            LKR {fuelRevenue.toFixed(2)}
          </div>
        </div>
        <div className="nw-card p-5 bg-[#0B192C] text-white border-[#0B192C]">
          <div className="text-xs font-semibold text-[#93C5FD]">Combined Station Revenue</div>
          <div className="font-heading text-2xl font-extrabold text-white mt-1">
            LKR {(serviceCollected + fuelRevenue).toFixed(2)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <form onSubmit={handleGenerate} className="nw-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 font-heading font-bold text-[#0B192C]">
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </span>
            <span>Generate Invoice from Job Card</span>
          </div>

          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="nw-input bg-white"
          >
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.jobNumber} ({j.booking?.vehicle?.licensePlate ?? 'Vehicle'}) - LKR{' '}
                {Number(j.totalCost || 0).toFixed(2)} [{j.status}]
              </option>
            ))}
          </select>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <input
              type="number"
              step="0.01"
              min="0"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              placeholder="Discount (LKR)"
              className="nw-input"
            />
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2 text-xs">
              <span className="text-[#475569]">Est. Total: </span>
              <span className="font-bold text-[#0B192C]">LKR {estimatedNetTotal.toFixed(2)}</span>
            </div>
          </div>

          <button type="submit" disabled={busy} className="nw-btn-primary w-full py-2.5 text-sm">
            Generate Invoice
          </button>
        </form>

        <form onSubmit={handlePay} className="nw-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-heading font-bold text-[#0B192C]">
              <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </span>
              <span>Record Invoice Payment</span>
            </div>
            {remainingBalance > 0 && (
              <button
                type="button"
                onClick={() => setPayAmount(remainingBalance.toFixed(2))}
                className="text-xs font-semibold px-3 py-1 rounded-xl bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] transition cursor-pointer"
              >
                Fill Balance ({remainingBalance.toFixed(2)})
              </button>
            )}
          </div>

          <select
            value={payInvoiceId}
            onChange={(e) => {
              const nextId = e.target.value;
              setPayInvoiceId(nextId);
              const found = invoices.find((inv) => String(inv.id) === nextId);
              if (found) {
                setPayAmount(
                  String(Math.max(0, Number(found.grandTotal) - Number(found.paidAmount)).toFixed(2))
                );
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

          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              placeholder="Amount LKR"
              className="nw-input"
            />
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
              className="nw-input bg-white"
            >
              <option value="CASH">CASH</option>
              <option value="CARD">CARD</option>
              <option value="ONLINE">ONLINE</option>
            </select>
          </div>

          <button type="submit" disabled={busy} className="nw-btn-primary w-full py-2.5 text-sm">
            Record Payment
          </button>
        </form>
      </div>

      <div className="nw-card p-5 sm:p-6 overflow-x-auto space-y-4">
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

            {(['ALL', 'PENDING', 'PARTIAL', 'PAID'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={
                  'px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ' +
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
              <th className="py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filteredInvoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-[#F8FAFC] transition">
                <td className="py-2.5 pr-3 font-mono text-xs text-[#0B192C] font-semibold">
                  {inv.invoiceNumber}
                </td>
                <td className="py-2.5 pr-3">{inv.jobNumber}</td>
                <td className="py-2.5 pr-3 font-medium">{inv.vehiclePlate}</td>
                <td className="py-2.5 pr-3 font-bold text-[#0B192C]">
                  {Number(inv.grandTotal).toFixed(2)}
                </td>
                <td className="py-2.5 pr-3 text-[#2563EB] font-semibold">
                  {Number(inv.paidAmount).toFixed(2)}
                </td>
                <td className="py-2.5">
                  <span
                    className={
                      'inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ' +
                      (inv.status === 'PAID'
                        ? 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                        : 'bg-[#0B192C] text-white')
                    }
                  >
                    {inv.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
};