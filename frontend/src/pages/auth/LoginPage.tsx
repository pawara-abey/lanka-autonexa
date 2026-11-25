import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Fuel,
  Lock,
  Mail,
  Package,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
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
  const [showPassword, setShowPassword] = useState(false);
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
      <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-12 bg-[#0B192C] text-white relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#2563EB]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#1D4ED8]/20 blur-3xl" />

        <div className="relative flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-[#2563EB] text-white font-heading font-extrabold text-base flex items-center justify-center shadow-md shadow-[#2563EB]/30 group-hover:scale-105 transition">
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
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="relative space-y-6 max-w-lg my-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#13294B] border border-[#2563EB]/40 text-[#93C5FD] text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-[#60A5FA]" />
            <span>Role-Secured Station Portal</span>
          </div>

          <h2 className="font-heading text-4xl xl:text-5xl font-extrabold text-white leading-tight">
            Clean control for fuel sales, service bays, and billing.
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            Sign in to manage pump dispensing, vehicle bookings, technician job cards, spare parts inventory, accounts, and customer feedback in one place.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-2xl bg-[#13294B]/90 border border-white/10 p-4">
              <Fuel className="w-5 h-5 text-[#60A5FA] mb-2" />
              <div className="text-xs font-bold text-white">Fuel POS</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Pumps &amp; receipts</div>
            </div>
            <div className="rounded-2xl bg-[#13294B]/90 border border-white/10 p-4">
              <Wrench className="w-5 h-5 text-[#60A5FA] mb-2" />
              <div className="text-xs font-bold text-white">Service Bays</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Bookings &amp; jobs</div>
            </div>
            <div className="rounded-2xl bg-[#13294B]/90 border border-white/10 p-4">
              <Package className="w-5 h-5 text-[#60A5FA] mb-2" />
              <div className="text-xs font-bold text-white">Parts &amp; Ledger</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Stock &amp; invoices</div>
            </div>
          </div>
        </div>

        <div className="relative flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-5">
          <span>&copy; 2026 Lanka AutoNexa</span>
          <span className="inline-flex items-center gap-1.5 text-[#93C5FD]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#60A5FA]" />
            <span>Colombo, Sri Lanka</span>
          </span>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12 bg-[#F8FAFC]">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between lg:hidden">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#0B192C] text-white font-heading font-extrabold text-sm flex items-center justify-center">
                LA
              </div>
              <span className="font-heading font-extrabold text-[#0B192C]">LANKA AUTONEXA</span>
            </Link>
            <Link to="/" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Home
            </Link>
          </div>

          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0B192C]">
              Sign in to your account
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Enter your credentials or select a quick demo role below.
            </p>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs sm:text-sm text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-6 sm:p-7 space-y-4"
          >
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
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="nw-input !pl-10 !pr-10"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0B192C] transition cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="nw-btn-primary w-full py-3 text-sm">
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Quick Demo Login
              </span>
              <span className="text-[11px] font-mono text-[#2563EB] font-semibold">
                {email}
              </span>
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
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0B192C] hover:bg-[#EFF6FF] hover:border-[#BFDBFE] hover:text-[#2563EB]')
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