import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Fuel,
  MessageSquare,
  Receipt,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { apiRequest } from '../../services/apiClient';

interface FeedbackItem {
  id: number;
  customerName: string;
  customerEmail: string;
  bookingCode?: string;
  rating: number;
  category: string;
  comments: string;
  status: string;
  croResponse?: string;
  createdAt?: string;
}

const CATEGORIES = [
  { value: 'SERVICE_QUALITY', label: 'Service Quality', icon: Wrench },
  { value: 'FUEL_POS', label: 'Fuel POS', icon: Fuel },
  { value: 'BILLING', label: 'Billing', icon: Receipt },
  { value: 'WAIT_TIME', label: 'Wait Time', icon: Clock },
] as const;

const RATING_LABELS: Record<number, { text: string; color: string }> = {
  1: { text: 'Critical', color: 'text-rose-600 bg-rose-50 border-rose-200' },
  2: { text: 'Poor', color: 'text-orange-600 bg-orange-50 border-orange-200' },
  3: { text: 'Average', color: 'text-amber-700 bg-amber-50 border-amber-200' },
  4: { text: 'Good', color: 'text-sky-700 bg-sky-50 border-sky-200' },
  5: { text: 'Excellent', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
};

const QUICK_REPLIES = [
  'Thank you for your valuable feedback! We look forward to serving you again.',
  'We sincerely apologize for the inconvenience and have shared this with our service lead.',
  'Your billing inquiry has been reviewed and resolved. Please contact us for any further help.',
];

function formatCategoryLabel(cat: string): string {
  const found = CATEGORIES.find((c) => c.value === cat);
  return found ? found.label : cat.replace(/_/g, ' ');
}

export const CrmDashboard: React.FC = () => {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [bookingCode, setBookingCode] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [category, setCategory] = useState<string>('SERVICE_QUALITY');
  const [comments, setComments] = useState('');
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED'>('ALL');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const loadFeedback = useCallback(async () => {
    setErrMsg(null);
    try {
      const data = await apiRequest<FeedbackItem[]>('/crm/feedback');
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setErrMsg('Failed to load customer feedback.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const stats = useMemo(() => {
    const total = items.length;
    const resolved = items.filter((i) => i.status === 'RESOLVED').length;
    const open = total - resolved;
    const avg =
      total === 0
        ? 0
        : items.reduce((acc, i) => acc + Number(i.rating || 0), 0) / total;
    return {
      total,
      resolved,
      open,
      avgDisplay: avg.toFixed(1),
      avgNumeric: avg,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((fb) => {
      const isResolved = fb.status === 'RESOLVED';
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'RESOLVED' ? isResolved : !isResolved);
      const matchesQuery =
        !q ||
        fb.customerName.toLowerCase().includes(q) ||
        fb.customerEmail.toLowerCase().includes(q) ||
        (fb.bookingCode && fb.bookingCode.toLowerCase().includes(q)) ||
        fb.category.toLowerCase().includes(q) ||
        fb.comments.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [items, searchQuery, statusFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErrMsg(null);
    setBusy(true);
    try {
      await apiRequest('/crm/feedback', {
        method: 'POST',
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          bookingCode: bookingCode.trim() || null,
          rating,
          category,
          comments: comments.trim(),
        }),
      });
      setCustomerName('');
      setCustomerEmail('');
      setBookingCode('');
      setRating(5);
      setComments('');
      setMsg('Customer feedback logged successfully.');
      await loadFeedback();
    } catch {
      setErrMsg('Failed to submit feedback.');
    } finally {
      setBusy(false);
    }
  };

  const handleRespond = async (id: number) => {
    const reply = (responses[id] ?? '').trim();
    if (!reply) return;
    setMsg(null);
    setErrMsg(null);
    setBusy(true);
    try {
      await apiRequest(`/crm/feedback/${id}/respond`, {
        method: 'PATCH',
        body: JSON.stringify({ croResponse: reply, status: 'RESOLVED' }),
      });
      setResponses((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      setMsg('CRO response saved and case marked as RESOLVED.');
      await loadFeedback();
    } catch {
      setErrMsg('Failed to save response.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout title="Customer Relations (CRM)">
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

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="nw-card p-5 shadow-[0_8px_24px_-10px_rgba(15,23,42,0.08)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Total Feedback Entries</span>
            <span className="w-7 h-7 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <MessageSquare className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-1.5">
            {stats.total}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">
            {stats.resolved} resolved cases logged
          </div>
        </div>

        <div className="nw-card p-5 shadow-[0_8px_24px_-10px_rgba(37,99,235,0.12)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Customer Satisfaction</span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={
                    'w-3.5 h-3.5 ' +
                    (s <= Math.round(stats.avgNumeric)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300')
                  }
                />
              ))}
            </div>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#2563EB] mt-1.5 flex items-baseline gap-1.5">
            <span>{stats.avgDisplay}</span>
            <span className="text-xs font-semibold text-[#64748B]">/ 5.0</span>
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">
            Overall service &amp; forecourt rating
          </div>
        </div>

        <div className="nw-card p-5 !bg-gradient-to-br !from-amber-50/90 !via-white !to-white border-amber-200 shadow-[0_10px_28px_-10px_rgba(217,119,6,0.18)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800">Open Follow-Up Cases</span>
            <span className="w-7 h-7 rounded-xl bg-amber-500 text-white flex items-center justify-center">
              <AlertCircle className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-1.5">
            {stats.open}
          </div>
          <div className="text-[11px] font-medium text-amber-800/80 mt-1">
            {stats.open === 0 ? 'All customer inquiries resolved' : 'Awaiting CRO response'}
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Log Customer Feedback Form */}
        <form
          onSubmit={handleSubmit}
          className="nw-card p-5 sm:p-6 space-y-4 self-start shadow-[0_10px_30px_-12px_rgba(15,23,42,0.08)]"
        >
          <div className="flex items-center gap-2.5 font-heading font-bold text-[#0B192C]">
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </span>
            <span>Log Customer Feedback</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">
                Customer Name
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Kasun Perera"
                className="nw-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="customer@example.com"
                className="nw-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">
                Booking / Job Reference <span className="text-[#64748B] font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={bookingCode}
                onChange={(e) => setBookingCode(e.target.value)}
                placeholder="BKG-XXXX or JOB-XXXX"
                className="nw-input font-mono text-xs"
              />
            </div>
          </div>

          {/* Interactive Star Rating Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-[#0B192C]">
                Experience Rating
              </label>
              <span
                className={
                  'text-[11px] font-bold px-2 py-0.5 rounded-full border ' +
                  RATING_LABELS[rating].color
                }
              >
                {rating}/5 - {RATING_LABELS[rating].text}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((starVal) => {
                const active = starVal <= rating;
                return (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRating(starVal)}
                    className={
                      'py-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ' +
                      (active
                        ? 'bg-amber-50/90 border-amber-300 text-amber-600 shadow-[0_4px_10px_-3px_rgba(245,158,11,0.25)]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-slate-400 hover:border-amber-200')
                    }
                  >
                    <Star
                      className={
                        'w-4 h-4 ' + (active ? 'fill-amber-400 text-amber-400' : 'text-slate-300')
                      }
                    />
                    <span className="text-[10px] font-bold text-[#0B192C]">{starVal}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Pills */}
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
              Feedback Category
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {CATEGORIES.map(({ value, label, icon: Icon }) => {
                const active = category === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setCategory(value)}
                    className={
                      'px-2.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ' +
                      (active
                        ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-[0_4px_12px_-2px_rgba(37,99,235,0.4)]'
                        : 'bg-[#F8FAFC] text-[#0B192C] border-[#CBD5E1] hover:border-[#2563EB]')
                    }
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">
              Comments &amp; Details
            </label>
            <textarea
              rows={3}
              required
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Write customer feedback or inquiry details..."
              className="nw-input"
            />
          </div>

          <button type="submit" disabled={busy} className="nw-btn-primary w-full py-2.5 text-sm">
            {busy ? 'Saving...' : 'Save Feedback'}
          </button>
        </form>

        {/* Feedback & Follow-ups Feed */}
        <div className="lg:col-span-2 nw-card p-5 sm:p-6 space-y-4 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-heading text-base font-bold text-[#0B192C]">
              Feedback &amp; Follow-ups ({filteredItems.length} / {items.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search customer, code..."
                  className="nw-input !py-1.5 !pl-8 !text-xs w-44"
                />
              </div>

              {(['ALL', 'OPEN', 'RESOLVED'] as const).map((st) => {
                const isActive = statusFilter === st;
                let activeClass = 'bg-[#2563EB] text-white border-[#2563EB]';
                if (st === 'OPEN') {
                  activeClass = 'bg-amber-500 text-white border-amber-500';
                } else if (st === 'RESOLVED') {
                  activeClass = 'bg-emerald-600 text-white border-emerald-600';
                }
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={
                      'px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ' +
                      (isActive
                        ? activeClass
                        : 'bg-[#F8FAFC] text-[#0B192C] border-[#CBD5E1] hover:border-[#2563EB]')
                    }
                  >
                    {st}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={loadFeedback}
                disabled={loading}
                className="nw-btn-secondary !py-1.5 !px-3 !text-xs"
              >
                <RefreshCw className={'w-3.5 h-3.5 ' + (loading ? 'animate-spin' : '')} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#64748B] rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC]/60">
              No matching customer feedback found.
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredItems.map((fb) => {
                const isResolved = fb.status === 'RESOLVED';
                const numRating = Number(fb.rating || 5);
                const isLowRating = numRating <= 2;

                return (
                  <div
                    key={fb.id}
                    className={
                      'rounded-2xl border p-4 space-y-3 transition-all duration-200 ' +
                      (isResolved
                        ? 'border-emerald-200/90 bg-emerald-50/35 shadow-[0_6px_18px_-8px_rgba(5,150,105,0.12)]'
                        : isLowRating
                          ? 'border-rose-200 bg-rose-50/45 shadow-[0_6px_18px_-8px_rgba(225,29,72,0.14)]'
                          : 'border-amber-200/90 bg-amber-50/40 shadow-[0_6px_18px_-8px_rgba(217,119,6,0.12)]')
                    }
                  >
                    {/* Header Row */}
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#0B192C]">{fb.customerName}</span>
                          <span className="text-xs text-[#64748B]">{fb.customerEmail}</span>
                          {fb.bookingCode && (
                            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-white border border-[#CBD5E1] text-[#2563EB]">
                              #{fb.bookingCode}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[11px] font-semibold text-[#475569]">
                            {formatCategoryLabel(fb.category)}
                          </span>
                          {fb.createdAt && (
                            <span className="text-[11px] text-[#64748B]">
                              • {new Date(fb.createdAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <span
                          className={
                            'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border ' +
                            (RATING_LABELS[numRating]?.color ??
                              'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]')
                          }
                        >
                          <Star className="w-3 h-3 fill-current" />
                          <span>{numRating}/5</span>
                        </span>
                        <span
                          className={
                            'px-2.5 py-0.5 rounded-full text-[11px] font-bold border ' +
                            (isResolved
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border-amber-300')
                          }
                        >
                          {fb.status}
                        </span>
                      </div>
                    </div>

                    {/* Customer Comment */}
                    <p className="text-sm text-[#0F172A] leading-relaxed bg-white/80 rounded-xl px-3.5 py-2.5 border border-slate-200/70">
                      {fb.comments}
                    </p>

                    {/* Existing CRO Response */}
                    {fb.croResponse && (
                      <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3.5 py-2.5 text-xs text-[#0B192C]">
                        <span className="font-bold text-[#2563EB]">CRO Response: </span>
                        <span>{fb.croResponse}</span>
                      </div>
                    )}

                    {/* Quick Reply Templates + Input */}
                    <div className="space-y-2 pt-0.5">
                      {!isResolved && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#64748B]">
                            <Sparkles className="w-3 h-3 text-[#2563EB]" />
                            Quick reply:
                          </span>
                          {QUICK_REPLIES.map((tpl, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setResponses((prev) => ({ ...prev, [fb.id]: tpl }))
                              }
                              className="text-[10px] font-medium px-2 py-0.5 rounded-lg bg-white border border-[#CBD5E1] text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB] transition cursor-pointer truncate max-w-[210px]"
                              title={tpl}
                            >
                              {tpl}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={responses[fb.id] ?? ''}
                          onChange={(e) =>
                            setResponses((prev) => ({ ...prev, [fb.id]: e.target.value }))
                          }
                          placeholder={
                            isResolved
                              ? 'Add an updated CRO follow-up note...'
                              : 'Write CRO follow-up response to resolve...'
                          }
                          className="nw-input !py-1.5 !text-xs flex-1 bg-white"
                        />
                        <button
                          type="button"
                          disabled={busy || !(responses[fb.id] ?? '').trim()}
                          onClick={() => handleRespond(fb.id)}
                          className="nw-btn-primary !py-1.5 !px-3.5 !text-xs shrink-0"
                        >
                          <Send className="w-3 h-3" />
                          <span>{isResolved ? 'Update' : 'Resolve'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};