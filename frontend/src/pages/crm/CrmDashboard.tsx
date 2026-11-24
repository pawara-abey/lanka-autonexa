import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
  Star,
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

export const CrmDashboard: React.FC = () => {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [bookingCode, setBookingCode] = useState('');
  const [rating, setRating] = useState('5');
  const [category, setCategory] = useState('SERVICE_QUALITY');
  const [comments, setComments] = useState('');
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED'>('ALL');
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
    }
  }, []);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const avgRating = useMemo(() => {
    if (items.length === 0) return '0.0';
    const sum = items.reduce((acc, i) => acc + Number(i.rating || 0), 0);
    return (sum / items.length).toFixed(1);
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((fb) => {
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'RESOLVED' ? fb.status === 'RESOLVED' : fb.status !== 'RESOLVED');
      const matchesQuery =
        !q ||
        fb.customerName.toLowerCase().includes(q) ||
        fb.customerEmail.toLowerCase().includes(q) ||
        (fb.bookingCode && fb.bookingCode.toLowerCase().includes(q)) ||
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
          rating: parseInt(rating, 10) || 5,
          category,
          comments: comments.trim(),
        }),
      });
      setCustomerName('');
      setCustomerEmail('');
      setBookingCode('');
      setComments('');
      setMsg('Customer feedback logged.');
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
      setMsg('CRO response saved.');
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="nw-card p-5">
          <div className="text-xs font-semibold text-[#475569]">Total Feedback Entries</div>
          <div className="font-heading text-2xl font-extrabold text-[#0B192C] mt-1">
            {items.length}
          </div>
        </div>
        <div className="nw-card p-5">
          <div className="text-xs font-semibold text-[#475569]">Average Rating</div>
          <div className="font-heading text-2xl font-extrabold text-[#2563EB] mt-1 flex items-center gap-1.5">
            <span>{avgRating}</span>
            <Star className="w-5 h-5 fill-[#2563EB] text-[#2563EB]" />
          </div>
        </div>
        <div className="nw-card p-5 bg-[#0B192C] text-white border-[#0B192C]">
          <div className="text-xs font-semibold text-[#93C5FD]">Open Cases</div>
          <div className="font-heading text-2xl font-extrabold text-white mt-1">
            {items.filter((i) => i.status !== 'RESOLVED').length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="nw-card p-5 sm:p-6 space-y-3.5 self-start">
          <div className="flex items-center gap-2 font-heading font-bold text-[#0B192C]">
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </span>
            <span>Log Customer Feedback</span>
          </div>

          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Customer Name"
            className="nw-input"
          />
          <input
            type="email"
            required
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="customer@example.com"
            className="nw-input"
          />
          <input
            type="text"
            value={bookingCode}
            onChange={(e) => setBookingCode(e.target.value)}
            placeholder="Booking Code (Optional)"
            className="nw-input"
          />

          <div className="grid grid-cols-2 gap-2.5">
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="nw-input bg-white"
            >
              <option value="5">5 - Excellent</option>
              <option value="4">4 - Good</option>
              <option value="3">3 - Average</option>
              <option value="2">2 - Poor</option>
              <option value="1">1 - Critical</option>
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="nw-input bg-white"
            >
              <option value="SERVICE_QUALITY">Service Quality</option>
              <option value="FUEL_POS">Fuel POS</option>
              <option value="BILLING">Billing</option>
              <option value="WAIT_TIME">Wait Time</option>
            </select>
          </div>

          <textarea
            rows={3}
            required
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Feedback or inquiry details..."
            className="nw-input"
          />

          <button type="submit" disabled={busy} className="nw-btn-primary w-full py-2.5 text-sm">
            Save Feedback
          </button>
        </form>

        <div className="lg:col-span-2 nw-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-heading text-base font-bold text-[#0B192C]">
              Feedback &amp; Follow-ups ({filteredItems.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search customer or code..."
                  className="nw-input !py-1.5 !pl-8 !text-xs w-44"
                />
              </div>

              {(['ALL', 'OPEN', 'RESOLVED'] as const).map((st) => (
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
                onClick={loadFeedback}
                className="nw-btn-secondary !py-1.5 !px-3 !text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <p className="text-sm text-[#475569] py-4">No matching customer feedback found.</p>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((fb) => (
                <div
                  key={fb.id}
                  className={
                    'rounded-2xl border p-4 space-y-2.5 transition ' +
                    (Number(fb.rating) <= 2
                      ? 'bg-[#F8FAFC] border-[#2563EB]/50'
                      : 'bg-white border-[#E2E8F0]')
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-sm text-[#0B192C]">{fb.customerName}</span>
                      <span className="text-xs text-[#64748B] ml-2">{fb.customerEmail}</span>
                      {fb.bookingCode && (
                        <span className="text-xs font-mono text-[#2563EB] ml-2">
                          #{fb.bookingCode}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                        {fb.rating}/5
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0B192C] text-white">
                        {fb.status}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#0F172A]">{fb.comments}</p>

                  {fb.croResponse && (
                    <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3.5 py-2 text-xs text-[#0B192C]">
                      <span className="font-bold text-[#2563EB]">CRO Reply:</span> {fb.croResponse}
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={responses[fb.id] ?? ''}
                      onChange={(e) =>
                        setResponses((prev) => ({ ...prev, [fb.id]: e.target.value }))
                      }
                      placeholder="Write CRO follow-up response..."
                      className="nw-input !py-1.5 !text-xs flex-1"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRespond(fb.id)}
                      className="nw-btn-primary !py-1.5 !px-3.5 !text-xs"
                    >
                      <Send className="w-3 h-3" />
                      <span>Reply</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};