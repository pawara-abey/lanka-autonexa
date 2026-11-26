import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, Save, Wrench } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { serviceJobService } from '../../services/serviceJobService';
import type { ApiError } from '../../types/auth';
import type { JobCardItem, JobCardStatus } from '../../types/serviceJob';

const TECHNICIAN_OPTIONS = [
  'Kasun Silva',
  'Nuwan Perera',
  'Chaminda Bandara',
  'Ruwan Jayasinghe',
  'Lahiru Wickramasinghe',
];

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

export const TechnicianDashboard: React.FC = () => {
  const [jobs, setJobs] = useState<JobCardItem[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [bayNumber, setBayNumber] = useState('');
  const [technicianName, setTechnicianName] = useState('');
  const [status, setStatus] = useState<JobCardStatus>('PENDING');
  const [diagnosticNotes, setDiagnosticNotes] = useState('');
  const [labourCost, setLabourCost] = useState('');
  const [partsCost, setPartsCost] = useState('');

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
        <div className="nw-card p-5 sm:p-6 space-y-4">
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
            {(['ALL', 'PENDING', 'IN_BAY', 'IN_PROGRESS', 'COMPLETED'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={
                  'px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition cursor-pointer ' +
                  (statusFilter === st
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-[#F8FAFC] text-[#0B192C] border-[#CBD5E1] hover:border-[#2563EB]')
                }
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto">
            {filteredJobs.map((j) => {
              const isSelected = j.id === selectedJobId;
              const techDisplay = normalizeTechnicianName(j.technicianEmail);
              return (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => applyJobToForm(j)}
                  className={
                    isSelected
                      ? 'w-full text-left rounded-2xl border border-[#2563EB] bg-[#EFF6FF] p-3.5 transition cursor-pointer'
                      : 'w-full text-left rounded-2xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] p-3.5 transition cursor-pointer'
                  }
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#0B192C]">{j.jobNumber}</span>
                    <span className="font-bold text-[#2563EB]">{j.status}</span>
                  </div>
                  <div className="text-sm font-bold text-[#0B192C] mt-1">
                    {j.licensePlate} - {j.serviceName}
                  </div>
                  <div className="text-xs text-[#475569] mt-0.5">
                    {j.vehicleSummary} | Bay: {j.bayNumber || 'TBD'}
                    {techDisplay ? ` | Tech: ${techDisplay}` : ''}
                  </div>
                </button>
              );
            })}
            {filteredJobs.length === 0 && (
              <div className="py-8 text-center text-xs text-[#64748B]">
                No service job cards in this filter.
              </div>
            )}
          </div>
        </div>

        {/* Job Workbench Editor */}
        <div className="lg:col-span-2 nw-card p-5 sm:p-6">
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
                  <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                    Assigned Technician
                  </label>
                  <select
                    value={technicianName}
                    onChange={(e) => setTechnicianName(e.target.value)}
                    className="nw-input bg-white"
                  >
                    <option value="">-- Select Technician --</option>
                    {TECHNICIAN_OPTIONS.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                    {technicianName && !TECHNICIAN_OPTIONS.includes(technicianName) && (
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
                    className="nw-input bg-white"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="IN_BAY">IN_BAY</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>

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