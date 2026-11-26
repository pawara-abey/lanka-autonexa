import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, RefreshCw, Save, Users, Wrench, X } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { serviceJobService } from '../../services/serviceJobService';
import type { ApiError } from '../../types/auth';
import type { JobCardItem, JobCardStatus } from '../../types/serviceJob';

const TECHNICIANS_STORAGE_KEY = 'autonexa_technician_names_v1';

const DEFAULT_TECHNICIANS = [
  'Kasun Silva',
  'Nimal Perera',
  'Nuwan Jayasinghe',
  'Chaminda Bandara',
  'Ruwan Wickramasinghe',
];

type FilterTab = 'ALL' | JobCardStatus;

const STATUS_STYLES: Record<
  JobCardStatus,
  {
    cardBase: string;
    cardSelected: string;
    badge: string;
    select: string;
    filterInactive: string;
    filterActive: string;
  }
> = {
  PENDING: {
    cardBase:
      'border-amber-200/90 bg-amber-50/55 shadow-[0_6px_18px_-6px_rgba(217,119,6,0.14)] hover:bg-amber-50/90 hover:border-amber-300 hover:shadow-[0_14px_28px_-8px_rgba(217,119,6,0.22)]',
    cardSelected:
      'border-amber-400 bg-amber-50 ring-2 ring-amber-200/80 shadow-[0_14px_30px_-8px_rgba(217,119,6,0.26)]',
    badge: 'bg-amber-100/90 text-amber-800 border border-amber-300/80',
    select: 'border-amber-400 bg-amber-50 text-amber-900 font-semibold',
    filterInactive:
      'bg-amber-50/80 text-amber-800 border-amber-200 hover:bg-amber-100/80 hover:border-amber-300',
    filterActive:
      'bg-amber-500 text-white border-amber-500 shadow-[0_4px_12px_-2px_rgba(245,158,11,0.45)]',
  },
  IN_BAY: {
    cardBase:
      'border-violet-200/90 bg-violet-50/55 shadow-[0_6px_18px_-6px_rgba(124,58,237,0.14)] hover:bg-violet-50/90 hover:border-violet-300 hover:shadow-[0_14px_28px_-8px_rgba(124,58,237,0.22)]',
    cardSelected:
      'border-violet-400 bg-violet-50 ring-2 ring-violet-200/80 shadow-[0_14px_30px_-8px_rgba(124,58,237,0.26)]',
    badge: 'bg-violet-100/90 text-violet-800 border border-violet-300/80',
    select: 'border-violet-400 bg-violet-50 text-violet-900 font-semibold',
    filterInactive:
      'bg-violet-50/80 text-violet-800 border-violet-200 hover:bg-violet-100/80 hover:border-violet-300',
    filterActive:
      'bg-violet-600 text-white border-violet-600 shadow-[0_4px_12px_-2px_rgba(124,58,237,0.45)]',
  },
  IN_PROGRESS: {
    cardBase:
      'border-sky-200/90 bg-sky-50/55 shadow-[0_6px_18px_-6px_rgba(2,132,199,0.14)] hover:bg-sky-50/90 hover:border-sky-300 hover:shadow-[0_14px_28px_-8px_rgba(2,132,199,0.22)]',
    cardSelected:
      'border-sky-400 bg-sky-50 ring-2 ring-sky-200/80 shadow-[0_14px_30px_-8px_rgba(2,132,199,0.26)]',
    badge: 'bg-sky-100/90 text-sky-800 border border-sky-300/80',
    select: 'border-sky-400 bg-sky-50 text-sky-900 font-semibold',
    filterInactive:
      'bg-sky-50/80 text-sky-800 border-sky-200 hover:bg-sky-100/80 hover:border-sky-300',
    filterActive:
      'bg-sky-600 text-white border-sky-600 shadow-[0_4px_12px_-2px_rgba(2,132,199,0.45)]',
  },
  COMPLETED: {
    cardBase:
      'border-emerald-200/90 bg-emerald-50/55 shadow-[0_6px_18px_-6px_rgba(5,150,105,0.14)] hover:bg-emerald-50/90 hover:border-emerald-300 hover:shadow-[0_14px_28px_-8px_rgba(5,150,105,0.22)]',
    cardSelected:
      'border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200/80 shadow-[0_14px_30px_-8px_rgba(5,150,105,0.26)]',
    badge: 'bg-emerald-100/90 text-emerald-800 border border-emerald-300/80',
    select: 'border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold',
    filterInactive:
      'bg-emerald-50/80 text-emerald-800 border-emerald-200 hover:bg-emerald-100/80 hover:border-emerald-300',
    filterActive:
      'bg-emerald-600 text-white border-emerald-600 shadow-[0_4px_12px_-2px_rgba(5,150,105,0.45)]',
  },
  CANCELLED: {
    cardBase:
      'border-rose-200/90 bg-rose-50/55 shadow-[0_6px_18px_-6px_rgba(225,29,72,0.13)] hover:bg-rose-50/90 hover:border-rose-300 hover:shadow-[0_14px_28px_-8px_rgba(225,29,72,0.20)]',
    cardSelected:
      'border-rose-400 bg-rose-50 ring-2 ring-rose-200/80 shadow-[0_14px_30px_-8px_rgba(225,29,72,0.24)]',
    badge: 'bg-rose-100/90 text-rose-800 border border-rose-300/80',
    select: 'border-rose-400 bg-rose-50 text-rose-900 font-semibold',
    filterInactive:
      'bg-rose-50/80 text-rose-800 border-rose-200 hover:bg-rose-100/80 hover:border-rose-300',
    filterActive:
      'bg-rose-600 text-white border-rose-600 shadow-[0_4px_12px_-2px_rgba(225,29,72,0.45)]',
  },
};

const formatCostInput = (val?: number | null): string => {
  const num = Number(val ?? 0);
  return num > 0 ? String(num) : '';
};

const normalizeTechnicianName = (raw?: string | null): string => {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('@')) return '';
  return trimmed;
};

const loadStoredTechnicians = (): string[] => {
  try {
    const saved = localStorage.getItem(TECHNICIANS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter((x): x is string => typeof x === 'string' && x.trim().length > 0);
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_TECHNICIANS;
};

interface MagneticJobCardProps {
  job: JobCardItem;
  isSelected: boolean;
  onSelect: (job: JobCardItem) => void;
}

const MagneticJobCard: React.FC<MagneticJobCardProps> = ({ job, isSelected, onSelect }) => {
  const [offset, setOffset] = useState({ x: 0, y: 0, hovered: false });
  const style = STATUS_STYLES[job.status] ?? STATUS_STYLES.PENDING;
  const techDisplay = normalizeTechnicianName(job.technicianEmail);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({
      x: Number((relX * 7).toFixed(2)),
      y: Number((relY * 5).toFixed(2)),
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0, hovered: false });
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(job)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: offset.hovered
          ? `translate3d(${offset.x}px, ${offset.y - 1.5}px, 0) scale(1.012)`
          : 'translate3d(0px, 0px, 0) scale(1)',
        transition: offset.hovered
          ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease, background-color 220ms ease, border-color 220ms ease'
          : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease, background-color 220ms ease, border-color 220ms ease',
      }}
      className={
        'w-full text-left rounded-2xl border p-3.5 cursor-pointer will-change-transform ' +
        (isSelected ? style.cardSelected : style.cardBase)
      }
    >
      <div className="flex items-center justify-between text-xs gap-2">
        <span className="font-mono font-bold text-[#0B192C]">{job.jobNumber}</span>
        <span className={'px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide ' + style.badge}>
          {job.status}
        </span>
      </div>
      <div className="text-sm font-bold text-[#0B192C] mt-1.5">
        {job.licensePlate} - {job.serviceName}
      </div>
      <div className="text-xs text-[#475569] mt-0.5">
        {job.vehicleSummary} | Bay: {job.bayNumber || 'TBD'}
        {techDisplay ? ` | Tech: ${techDisplay}` : ''}
      </div>
    </button>
  );
};

export const TechnicianDashboard: React.FC = () => {
  const [jobs, setJobs] = useState<JobCardItem[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<FilterTab>('ALL');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [technicians, setTechnicians] = useState<string[]>(loadStoredTechnicians);
  const [showTechManager, setShowTechManager] = useState(false);
  const [newTechName, setNewTechName] = useState('');

  const [bayNumber, setBayNumber] = useState('');
  const [technicianName, setTechnicianName] = useState('');
  const [status, setStatus] = useState<JobCardStatus>('PENDING');
  const [diagnosticNotes, setDiagnosticNotes] = useState('');
  const [labourCost, setLabourCost] = useState('');
  const [partsCost, setPartsCost] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(TECHNICIANS_STORAGE_KEY, JSON.stringify(technicians));
    } catch {
      // Ignore storage write errors
    }
  }, [technicians]);

  const handleAddTechnician = () => {
    const cleaned = newTechName.trim();
    if (!cleaned) return;
    if (!technicians.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setTechnicians((prev) => [...prev, cleaned]);
    }
    setTechnicianName(cleaned);
    setNewTechName('');
  };

  const handleRemoveTechnician = (nameToRemove: string) => {
    setTechnicians((prev) => prev.filter((t) => t !== nameToRemove));
    if (technicianName === nameToRemove) {
      setTechnicianName('');
    }
  };

  const applyJobToForm = (job: JobCardItem) => {
    setSelectedJobId(job.id);
    setBayNumber(job.bayNumber ?? '');
    setTechnicianName(normalizeTechnicianName(job.technicianEmail));
    setStatus(job.status);
    setDiagnosticNotes(job.diagnosticNotes ?? '');
    setLabourCost(formatCostInput(job.labourCost));
    setPartsCost(formatCostInput(job.partsCost));
  };

  const loadJobs = useCallback(async () => {
    setErrorMsg(null);
    try {
      const list = await serviceJobService.getJobCards();
      setJobs(list);
      if (list.length > 0) {
        const current = list.find((j) => j.id === selectedJobId) ?? list[0];
        applyJobToForm(current);
      } else {
        setSelectedJobId(null);
      }
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to load service job cards.');
    } finally {
      setLoading(false);
    }
  }, [selectedJobId]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const filteredJobs = useMemo(() => {
    if (statusFilter === 'ALL') return jobs;
    return jobs.filter((j) => j.status === statusFilter);
  }, [jobs, statusFilter]);

  const activeJob = jobs.find((j) => j.id === selectedJobId) ?? null;

  const estimatedTotal = useMemo(() => {
    const base = Number(activeJob?.totalCost ?? 0);
    const prevLab = Number(activeJob?.labourCost ?? 0);
    const prevPrt = Number(activeJob?.partsCost ?? 0);
    const nextLab = labourCost.trim() === '' ? 0 : Math.max(0, parseFloat(labourCost) || 0);
    const nextPrt = partsCost.trim() === '' ? 0 : Math.max(0, parseFloat(partsCost) || 0);
    return Math.max(0, base - prevLab - prevPrt + nextLab + nextPrt);
  }, [activeJob, labourCost, partsCost]);

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobId) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    const lab = labourCost.trim() === '' ? 0 : parseFloat(labourCost);
    const prt = partsCost.trim() === '' ? 0 : parseFloat(partsCost);
    if (Number.isNaN(lab) || lab < 0 || Number.isNaN(prt) || prt < 0) {
      setErrorMsg('Labour and parts costs must be valid non-negative numbers.');
      return;
    }

    setSaving(true);
    try {
      const updated = await serviceJobService.updateJobCard(selectedJobId, {
        bayNumber: bayNumber.trim(),
        technicianEmail: technicianName.trim(),
        status,
        diagnosticNotes: diagnosticNotes.trim(),
        labourCost: lab,
        partsCost: prt,
      });
      setSuccessMsg('Updated job card ' + updated.jobNumber + ' (' + updated.status + ').');
      await loadJobs();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to update job card.');
    } finally {
      setSaving(false);
    }
  };

  const getFilterButtonClass = (tab: FilterTab) => {
    const isActive = statusFilter === tab;
    const base =
      'px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all duration-200 cursor-pointer ';
    if (tab === 'ALL') {
      return (
        base +
        (isActive
          ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-[0_4px_12px_-2px_rgba(37,99,235,0.45)]'
          : 'bg-[#F8FAFC] text-[#0B192C] border-[#CBD5E1] hover:border-[#2563EB] hover:bg-[#EFF6FF]/60')
      );
    }
    const style = STATUS_STYLES[tab];
    return base + (isActive ? style.filterActive : style.filterInactive);
  };

  return (
    <DashboardLayout title="Service Technician Job Workbench">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Job Queue */}
        <div className="nw-card p-5 sm:p-6 space-y-4 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.08)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <Wrench className="w-4 h-4" />
              </span>
              <h2 className="font-heading text-base font-bold text-[#0B192C]">
                Job Cards ({filteredJobs.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={loadJobs}
              disabled={loading}
              className="nw-btn-secondary !py-1.5 !px-3 !text-xs"
            >
              <RefreshCw className={'w-3.5 h-3.5 ' + (loading ? 'animate-spin' : '')} />
              <span>Refresh</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'PENDING', 'IN_BAY', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={getFilterButtonClass(st)}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-[540px] overflow-y-auto px-1 py-1">
            {filteredJobs.map((j) => (
              <MagneticJobCard
                key={j.id}
                job={j}
                isSelected={j.id === selectedJobId}
                onSelect={applyJobToForm}
              />
            ))}
            {filteredJobs.length === 0 && (
              <div className="py-8 text-center text-xs text-[#64748B]">
                No service job cards in this filter.
              </div>
            )}
          </div>
        </div>

        {/* Job Workbench Editor */}
        <div className="lg:col-span-2 nw-card p-5 sm:p-6 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.08)]">
          <h2 className="font-heading text-base font-bold text-[#0B192C] mb-4">
            Job Card Details &amp; Progress
          </h2>

          {!activeJob ? (
            <div className="py-12 text-center text-sm text-[#64748B]">
              Select a job card from the queue to inspect or update progress.
            </div>
          ) : (
            <form onSubmit={handleSaveJob} className="space-y-4">
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-xs flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong className="text-[#0B192C]">{activeJob.jobNumber}</strong> (Booking:{' '}
                  {activeJob.bookingCode}) -{' '}
                  <span className="text-[#0F172A]">
                    {activeJob.licensePlate} ({activeJob.vehicleSummary})
                  </span>
                </div>
                <div className="font-heading text-sm font-extrabold text-[#2563EB]">
                  Est. Total: LKR{' '}
                  {estimatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                    Service Bay
                  </label>
                  <select
                    value={bayNumber}
                    onChange={(e) => setBayNumber(e.target.value)}
                    className="nw-input bg-white"
                  >
                    <option value="">-- Select Bay --</option>
                    <option value="BAY-01">BAY-01 (Service Bay 1)</option>
                    <option value="BAY-02">BAY-02 (Service Bay 2)</option>
                    <option value="BAY-03">BAY-03 (Service Bay 3)</option>
                    <option value="BAY-04">BAY-04 (Service Bay 4)</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-[#0B192C]">
                      Assigned Technician
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowTechManager((v) => !v)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                    >
                      <Users className="w-3 h-3" />
                      <span>{showTechManager ? 'Done' : 'Edit List'}</span>
                    </button>
                  </div>
                  <select
                    value={technicianName}
                    onChange={(e) => setTechnicianName(e.target.value)}
                    className="nw-input bg-white"
                  >
                    <option value="">-- Select Technician --</option>
                    {technicians.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                    {technicianName && !technicians.includes(technicianName) && (
                      <option value={technicianName}>{technicianName}</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                    Job Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as JobCardStatus)}
                    className={'nw-input transition-colors ' + STATUS_STYLES[status].select}
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="IN_BAY">IN_BAY</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>

              {showTechManager && (
                <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#0B192C]">
                      Customize Technician Dropdown List
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      Saved automatically in browser
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTechName}
                      onChange={(e) => setNewTechName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTechnician();
                        }
                      }}
                      placeholder="Type new technician name..."
                      className="nw-input !py-1.5 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddTechnician}
                      className="nw-btn-primary !py-1.5 !px-3.5 !text-xs shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {technicians.map((name) => (
                      <span
                        key={name}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white border border-[#CBD5E1] text-[#0B192C]"
                      >
                        <span>{name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTechnician(name)}
                          title={`Remove ${name}`}
                          className="text-[#64748B] hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                    Additional Labour Cost (LKR)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={labourCost}
                    onChange={(e) => setLabourCost(e.target.value)}
                    placeholder="0.00"
                    className="nw-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                    Spare Parts Cost (LKR)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={partsCost}
                    onChange={(e) => setPartsCost(e.target.value)}
                    placeholder="0.00"
                    className="nw-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Diagnostic &amp; Work Notes
                </label>
                <textarea
                  rows={3}
                  value={diagnosticNotes}
                  onChange={(e) => setDiagnosticNotes(e.target.value)}
                  placeholder="Inspection findings, replaced parts, oil grade used..."
                  className="nw-input"
                />
              </div>

              <button type="submit" disabled={saving} className="nw-btn-primary py-3 px-6 text-sm">
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Job Card Update'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};