import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Fuel, Lock, Mail, ShieldCheck, Wrench } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { ApiError, UserRole } from '../../types/auth';

const ROLE_HOME: Record<UserRole, string> = {
  ADMIN: '/admin/dashboard',
  CUSTOMER: '/customer/dashboard',
  SERVICE_TECHNICIAN: '/technician/dashboard',
  FUEL_ATTENDANT: '/fuel/dashboard',
  ACCOUNTS_OFFICER: '/accounts/dashboard',
  CUSTOMER_RELATIONS_OFFICER: '/crm/dashboard',
};

const QUICK_ACCOUNTS = [
  { label: 'Admin', email: 'admin@autonexa.lk' },
  { label: 'Customer', email: 'customer@autonexa.lk' },
  { label: 'Technician', email: 'tech@autonexa.lk' },
  { label: 'Fuel POS', email: 'fuel@autonexa.lk' },
  { label: 'Accounts', email: 'accounts@autonexa.lk' },
  { label: 'CRM', email: 'crm@autonexa.lk' },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@autonexa.lk');
  const [password, setPassword] = useState('Admin@1234');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });
      const target = ROLE_HOME[res.role] || '/customer/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr?.message ?? 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Navy Showcase */}
      <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-12 bg-[#0B192C] text-white">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#2563EB] text-white font-heading font-extrabold text-base flex items-center justify-center shadow-md shadow-[#2563EB]/30">
            LA
          </div>
          <div>
            <div className="font-heading text-base font-extrabold tracking-wide text-white">
              LANKA AUTONEXA
            </div>
            <div className="text-xs text-[#93C5FD] font-medium">
              Service &amp; Fuel Station Management
            </div>
          </div>
        </div>

        <div className="space-y-6 max-w-lg my-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2563EB]/20 border border-[#2563EB]/40 text-[#93C5FD] text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-[#60A5FA]" />
            <span>Unified Station Operations</span>
          </div>

          <h2 className="font-heading text-4xl xl:text-5xl font-extrabold text-white leading-tight">
            Clean control for fuel sales, service bays, and billing.
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            Sign in to manage pump dispensing, vehicle bookings, technician job cards, spare parts inventory, accounts, and customer feedback in one place.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="rounded-2xl bg-[#13294B] border border-white/10 p-4">
              <Fuel className="w-5 h-5 text-[#60A5FA] mb-2" />
              <div className="text-sm font-bold text-white">Fuel Station POS</div>
              <div className="text-xs text-slate-300 mt-0.5">Live stock, refills &amp; receipts</div>
            </div>
            <div className="rounded-2xl bg-[#13294B] border border-white/10 p-4">
              <Wrench className="w-5 h-5 text-[#60A5FA] mb-2" />
              <div className="text-sm font-bold text-white">Service &amp; Billing</div>
              <div className="text-xs text-slate-300 mt-0.5">Job cards, invoices &amp; CRM</div>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400">
          Lanka AutoNexa &bull; Navy &middot; White &middot; Electric Blue System
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md space-y-6">
          <div>
            <div className="lg:hidden flex items-center gap-2.5 mb-5">
              <div className="w-10 h-10 rounded-xl bg-[#0B192C] text-white font-heading font-extrabold text-sm flex items-center justify-center">
                LA
              </div>
              <span className="font-heading font-extrabold text-[#0B192C]">LANKA AUTONEXA</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0B192C]">
              Sign in to your account
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Use your credentials or pick a quick demo role below.
            </p>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs sm:text-sm text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="nw-card p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="nw-input !pl-10"
                  placeholder="admin@autonexa.lk"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="nw-input !pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="nw-btn-primary w-full py-3 text-sm">
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="nw-card p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
              Quick Demo Login (Password: Admin@1234)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {QUICK_ACCOUNTS.map((acc) => {
                const active = email === acc.email;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword('Admin@1234');
                    }}
                    className={
                      'px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ' +
                      (active
                        ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-xs'
                        : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0B192C] hover:bg-[#EFF6FF] hover:border-[#2563EB] hover:text-[#2563EB]')
                    }
                  >
                    {acc.label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-center text-xs text-[#475569]">
            New customer?{' '}
            <Link to="/register" className="font-semibold text-[#2563EB] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};