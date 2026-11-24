import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Home, ShieldAlert } from 'lucide-react';

export const UnauthorizedPage: React.FC = () => (
  <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex items-center justify-center p-4">
    <div className="max-w-md w-full nw-card p-8 text-center space-y-5">
      <div className="mx-auto h-14 w-14 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB]">
        <ShieldAlert className="w-7 h-7" />
      </div>

      <div className="space-y-1.5">
        <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
          403 Restricted Area
        </div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B192C]">
          Access Denied
        </h1>
        <p className="text-sm text-[#475569] leading-relaxed">
          You do not have permission to view this section with your current user role.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
        <Link to="/login" className="nw-btn-primary w-full sm:w-auto text-sm">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Sign In</span>
        </Link>
        <Link to="/" className="nw-btn-secondary w-full sm:w-auto text-sm">
          <Home className="w-4 h-4" />
          <span>Home</span>
        </Link>
      </div>
    </div>
  </div>
);