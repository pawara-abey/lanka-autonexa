import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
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

const MODULE_LINKS = [
  { to: '/fuel/pos', label: 'Fuel POS & Shifts', meta: 'Pumps, stock & receipts' },
  { to: '/technician/dashboard', label: 'Technician Workbench', meta: 'Bays & job progress' },
  { to: '/inventory/dashboard', label: 'Spare Parts Inventory', meta: 'Catalog & restocking' },
  { to: '/accounts/dashboard', label: 'Billing & Ledger', meta: 'Invoices & payments' },
  { to: '/crm/dashboard', label: 'Customer Relations', meta: 'Feedback & CRO care' },
];

export const AdminDashboard: React.FC = () => {
  const [fuelSummary, setFuelSummary] = useState<FuelSummary | null>(null);
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [parts, setParts] = useState<PartRow[]>([]);
  const [partQuery, setPartQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [lastSynced, setLastSynced] = useState<string | null>(null);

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
      setLastSynced(new Date().toLocaleTimeString());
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
  const totalRevenue = fuelRev + servicePaid;
  const fuelSharePct = totalRevenue > 0 ? Math.round((fuelRev / totalRevenue) * 100) : 0;
  const serviceSharePct = totalRevenue > 0 ? 100 - fuelSharePct : 0;

  const activeJobs = useMemo(
    () => jobs.filter((j) => j.status !== 'COMPLETED' && j.status !== 'CANCELLED').length,
    [jobs]
  );
  const recentJobs = useMemo(() => jobs.slice(0, 5), [jobs]);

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

      <div className="rounded-2xl bg-[#0B192C] text-white p-5 sm:p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/10">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#93C5FD]">
            <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
            <span>Executive Operations View</span>
          </div>
          <h2 className="font-heading text-lg sm:text-xl font-extrabold">
            Station Performance &amp; Department Control
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Monitor fuel dispensing, service bay progress, parts stock, and billing in one place.
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={'w-3.5 h-3.5 ' + (loading ? 'animate-spin' : '')} />
            <span>{loading ? 'Refreshing...' : 'Refresh KPIs'}</span>
          </button>
          {lastSynced && (
            <span className="text-[11px] text-slate-400">Synced {lastSynced}</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="nw-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Fuel POS Revenue</span>
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Fuel className="w-4 h-4 text-[#2563EB]" />
            </span>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-2.5">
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
              <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
            </span>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#2563EB] mt-2.5">
            LKR {servicePaid.toFixed(2)}
          </div>
          <div className="text-xs text-[#475569] mt-1">{invoices.length} invoices generated</div>
        </div>

        <div className="nw-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Active Job Cards</span>
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Wrench className="w-4 h-4 text-[#2563EB]" />
            </span>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-2.5">
            {activeJobs}
          </div>
          <div className="text-xs text-[#475569] mt-1">{jobs.length} total job cards</div>
        </div>

        <div className="nw-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Low-Stock Parts</span>
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Package className="w-4 h-4 text-[#2563EB]" />
            </span>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-2.5">
            {lowStockParts.length}
          </div>
          <div className="text-xs text-[#475569] mt-1">{parts.length} catalog items</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="nw-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-base font-bold text-[#0B192C]">
                  Recent Service Job Cards
                </h3>
                <p className="text-xs text-[#475569]">Latest bay work orders and status</p>
              </div>
              <Link
                to="/technician/dashboard"
                className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
              >
                <span>Open Workbench</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentJobs.length === 0 ? (
              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-xs sm:text-sm text-[#475569]">
                No job cards recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {recentJobs.map((job) => (
                  <div key={job.id} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono font-bold text-[#0B192C] truncate">{job.jobNumber}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EFF6FF] text-[#2563EB] shrink-0">
                        {job.status}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-[#0B192C] shrink-0">
                      LKR {Number(job.totalCost || 0).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="nw-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-heading text-base font-bold text-[#0B192C]">
                Low-Stock Spare Parts Alert
              </h3>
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
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="nw-card p-5 sm:p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-heading text-base font-bold text-[#0B192C]">
                Revenue Split
              </h3>
              <span className="font-heading text-sm font-extrabold text-[#2563EB]">
                LKR {totalRevenue.toFixed(2)}
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-[#EFF6FF] overflow-hidden flex">
              <div className="bg-[#0B192C] h-full" style={{ width: fuelSharePct + '%' }} />
              <div className="bg-[#2563EB] h-full" style={{ width: serviceSharePct + '%' }} />
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-[#0B192C]">
                <span>Fuel POS ({fuelSharePct}%)</span>
                <span className="font-mono font-bold">LKR {fuelRev.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-[#2563EB]">
                <span>Service Collected ({serviceSharePct}%)</span>
                <span className="font-mono font-bold">LKR {servicePaid.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="nw-card p-5 sm:p-6 space-y-4">
            <h3 className="font-heading text-base font-bold text-[#0B192C]">
              Department Modules
            </h3>
            <div className="space-y-2.5">
              {MODULE_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#BFDBFE] flex items-center justify-between gap-3 transition group"
                >
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-[#0B192C] group-hover:text-[#2563EB] transition">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-[#64748B]">{item.meta}</div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#2563EB] shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};