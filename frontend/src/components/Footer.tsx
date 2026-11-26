import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';

const WORKSHOP_BG_IMAGE =
  'https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=1600&q=80';

export const Footer: React.FC = () => {
  const [bgFailed, setBgFailed] = useState(false);

  return (
    <footer className="relative bg-[#091526] text-white border-t border-white/15 overflow-hidden mt-auto">
      {/* Workshop Backdrop Image + Balanced Navy Readability Overlay */}
      {!bgFailed && (
        <img
          src={WORKSHOP_BG_IMAGE}
          alt=""
          aria-hidden="true"
          onError={() => setBgFailed(true)}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-45 brightness-95 contrast-105"
        />
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(9, 21, 38, 0.72) 0%, rgba(11, 25, 44, 0.78) 55%, rgba(6, 14, 26, 0.86) 100%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-8 pt-14 pb-8 space-y-12 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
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

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-sm">
              A complete vehicle service centre and 24-hour fuel station. Book online, follow your job live, pay bills cleanly, and earn rewards on every visit.
            </p>

            <div className="space-y-2.5 pt-1">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-300">
                Reach Us
              </div>
              <div className="flex items-center gap-2.5">
                <a
                  href="https://wa.me/94710652335?text=Hello%20Lanka%20AutoNexa!"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-9 h-9 rounded-xl bg-[#13294B]/85 backdrop-blur-xs hover:bg-[#2563EB] border border-white/20 flex items-center justify-center text-slate-100 hover:text-white transition"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <a
                  href="tel:+94710652335"
                  aria-label="Phone"
                  className="w-9 h-9 rounded-xl bg-[#13294B]/85 backdrop-blur-xs hover:bg-[#2563EB] border border-white/20 flex items-center justify-center text-slate-100 hover:text-white transition"
                >
                  <Phone className="w-4 h-4" />
                </a>
                <a
                  href="mailto:appawara2002@gmail.com"
                  aria-label="Email"
                  className="w-9 h-9 rounded-xl bg-[#13294B]/85 backdrop-blur-xs hover:bg-[#2563EB] border border-white/20 flex items-center justify-center text-slate-100 hover:text-white transition"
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
            <ul className="space-y-2.5 text-xs text-slate-200">
              <li>
                <Link to="/" className="hover:text-[#60A5FA] transition">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/customer/dashboard"
                  className="text-[#93C5FD] hover:text-white font-semibold transition"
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
            <ul className="space-y-2.5 text-xs text-slate-200">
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
            <div className="space-y-3 text-xs text-slate-200">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                <span>Main Station &amp; Service Bays, Colombo, Sri Lanka</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                <div>
                  <div className="font-mono font-semibold text-white">071 065 2335</div>
                  <div className="text-[11px] text-slate-300">Call or WhatsApp</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                <a
                  href="mailto:appawara2002@gmail.com"
                  className="hover:text-[#60A5FA] transition break-all"
                >
                  appawara2002@gmail.com
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div>Workshop: Mon &ndash; Sat, 8:00 am &ndash; 6:00 pm</div>
                  <div className="text-[#93C5FD] font-semibold">Fuel station: open 24 hours</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Developer Credit */}
        <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
          <div>&copy; 2026 Lanka AutoNexa. All rights reserved.</div>
          <div className="text-slate-200 font-medium">
            Developed by <span className="text-white font-semibold">Pawara Abey</span>
          </div>
        </div>
      </div>
    </footer>
  );
};