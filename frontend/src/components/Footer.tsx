import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { MagneticWrapper } from './MagneticWrapper';

const WORKSHOP_BG_IMAGE =
  'https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=1600&q=80';

export const Footer: React.FC = () => {
  const [bgFailed, setBgFailed] = useState(false);

  return (
    <footer className="relative bg-[#091526] text-white border-t border-white/10 overflow-hidden mt-auto">
      {/* Subtle Workshop Backdrop Image + Deep Navy Gradient Overlay */}
      {!bgFailed && (
        <img
          src={WORKSHOP_BG_IMAGE}
          alt=""
          aria-hidden="true"
          onError={() => setBgFailed(true)}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-20 mix-blend-luminosity"
        />
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(9, 21, 38, 0.90) 0%, rgba(11, 25, 44, 0.95) 55%, rgba(6, 14, 26, 0.98) 100%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-8 pt-14 pb-8 space-y-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand & Reach Us */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white font-heading font-extrabold text-sm flex items-center justify-center shadow-md shadow-[#2563EB]/30 group-hover:scale-105 transition">
                LA
              </div>
              <div className="leading-tight">
                <div className="font-heading text-base font-extrabold tracking-wide text-white">
                  LANKA AUTONEXA
                </div>
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#93C5FD]">
                  Service &bull; Fuel &bull; Colombo
                </div>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-sm">
              A complete vehicle service centre and 24-hour fuel station. Book online, follow your job live, pay bills cleanly, and earn rewards on every visit.
            </p>

            <div className="space-y-2.5 pt-1">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                Reach Us
              </div>
              <div className="flex items-center gap-2.5">
                <a
                  href="https://wa.me/94710652335?text=Hello%20Lanka%20AutoNexa!"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-9 h-9 rounded-xl bg-[#13294B]/90 hover:bg-[#2563EB] border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <a
                  href="tel:+94710652335"
                  aria-label="Phone"
                  className="w-9 h-9 rounded-xl bg-[#13294B]/90 hover:bg-[#2563EB] border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition"
                >
                  <Phone className="w-4 h-4" />
                </a>
                <a
                  href="mailto:support@lankaautonexa.lk"
                  aria-label="Email"
                  className="w-9 h-9 rounded-xl bg-[#13294B]/90 hover:bg-[#2563EB] border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="font-heading text-sm font-bold text-white tracking-wide">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link to="/" className="hover:text-[#60A5FA] transition">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/customer/dashboard"
                  className="text-[#60A5FA] hover:text-white font-semibold transition"
                >
                  Book a Service
                </Link>
              </li>
              <li>
                <Link to="/accounts/dashboard" className="hover:text-[#60A5FA] transition">
                  My Garage &amp; Bills
                </Link>
              </li>
              <li>
                <Link to="/crm/dashboard" className="hover:text-[#60A5FA] transition">
                  Customer Support
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#60A5FA] transition">
                  Create an Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#60A5FA] transition">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Our Services */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-heading text-sm font-bold text-white tracking-wide">
              Our Services
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link to="/customer/dashboard" className="hover:text-[#60A5FA] transition">
                  Vehicle Servicing
                </Link>
              </li>
              <li>
                <Link to="/technician/dashboard" className="hover:text-[#60A5FA] transition">
                  Mechanical Repair
                </Link>
              </li>
              <li>
                <Link to="/technician/dashboard" className="hover:text-[#60A5FA] transition">
                  Computer Diagnostics
                </Link>
              </li>
              <li>
                <Link to="/customer/dashboard" className="hover:text-[#60A5FA] transition">
                  Hybrid Battery Care
                </Link>
              </li>
              <li>
                <Link to="/fuel/dashboard" className="hover:text-[#60A5FA] transition">
                  Fuel Station (24h)
                </Link>
              </li>
              <li>
                <Link to="/inventory/dashboard" className="hover:text-[#60A5FA] transition">
                  Genuine Spare Parts
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Find Us */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-heading text-sm font-bold text-white tracking-wide">
              Find Us
            </h3>
            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                <span>Main Station &amp; Service Bays, Colombo, Sri Lanka</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                <div>
                  <div className="font-mono font-semibold text-white">071 065 2335</div>
                  <div className="text-[11px] text-slate-400">Call or WhatsApp</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                <span className="break-all">support@lankaautonexa.lk</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div>Workshop: Mon &ndash; Sat, 8:00 am &ndash; 6:00 pm</div>
                  <div className="text-[#93C5FD] font-medium">Fuel station: open 24 hours</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Check-Up Pill */}
        <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>&copy; 2026 Lanka AutoNexa. All rights reserved.</div>

          <div className="rounded-2xl bg-[#13294B]/95 border border-white/15 px-4 py-2 flex items-center gap-3 shadow-lg">
            <span className="text-xs font-semibold text-slate-200">
              Your car deserves a check-up
            </span>
            <MagneticWrapper strength={0.14} maxPull={8} damping={0.08}>
              <Link
                to="/customer/dashboard"
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition"
              >
                <span>Book a Service</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </MagneticWrapper>
          </div>

          <div className="text-xs text-slate-400">Lanka AutoNexa Platform</div>
        </div>
      </div>
    </footer>
  );
};