import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CarFront,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { ApiError } from '../../types/auth';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await register({
        fullName,
        email,
        password,
        phone: phone.trim() ? phone.trim() : undefined,
      });
      navigate('/customer/dashboard', { replace: true });
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr?.message ?? 'Registration failed. Please verify your details.');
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
              Customer Vehicle &amp; Service Portal
            </div>
          </div>
        </div>

        <div className="space-y-6 max-w-lg my-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2563EB]/20 border border-[#2563EB]/40 text-[#93C5FD] text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-[#60A5FA]" />
            <span>Quick Customer Onboarding</span>
          </div>

          <h2 className="font-heading text-4xl xl:text-5xl font-extrabold text-white leading-tight">
            Register once, book bays and track every service.
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            Add your vehicles, reserve convenient time slots, and follow real-time job card progress from inspection to completion.
          </p>

          <div className="rounded-2xl bg-[#13294B] border border-white/10 p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB]/25 text-[#60A5FA] flex items-center justify-center shrink-0">
              <CarFront className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Live Service Tracking</div>
              <div className="text-xs text-slate-300">
                View bay assignment, technician notes, and status updates
              </div>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400">
          Lanka AutoNexa &bull; Customer Registration
        </div>
      </div>

      {/* Right Registration Form */}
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
              Create your account
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Book vehicle services and track service progress online.
            </p>
          </div>

          {errorMsg && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs sm:text-sm text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="nw-card p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Kasun Perera"
                  className="nw-input !pl-10"
                />
              </div>
            </div>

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
                  placeholder="kasun@example.com"
                  className="nw-input !pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={25}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0771234567"
                  className="nw-input !pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Password (min 8 chars)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  maxLength={100}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="nw-input !pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="nw-btn-primary w-full py-3 text-sm"
            >
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-[#475569]">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};