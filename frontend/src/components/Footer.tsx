import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Fuel,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Wrench,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#0B192C] text-white border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white font-heading font-extrabold text-sm flex items-center justify-center shadow-sm shadow-[#2563EB]/30">
                LA
              </div>
              <div>
                <div className="font-heading text-base font-extrabold tracking-wide text-white">
                  LANKA AUTONEXA
                </div>
                <div className="text-xs text-[#93C5FD] font-medium">
                  Service Bay &amp; Fuel Station Operations
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Streamlining forecourt fuel dispensing, vehicle service bookings, technician job cards, spare parts inventory, billing, and customer care in one unified system.
            </p>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#13294B] border border-white/10 text-xs text-[#93C5FD] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#60A5FA]" />
              <span>Role-Secured Station Portal</span>
            </div>
          </div>

          {/* Quick Highlights Column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-300">
              Core Operations
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#13294B] text-[#60A5FA] flex items-center justify-center">
                  <Fuel className="w-3.5 h-3.5" />
                </span>
                <span>Fuel POS &amp; Tank Stock</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#13294B] text-[#60A5FA] flex items-center justify-center">
                  <Wrench className="w-3.5 h-3.5" />
                </span>
                <span>Service Bays &amp; Job Cards</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#13294B] text-[#60A5FA] flex items-center justify-center">
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <span>Colombo, Sri Lanka</span>
              </li>
            </ul>
          </div>

          {/* Alerts / Newsletter Column */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-300">
              Operational Digest
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Get monthly service bay &amp; fuel station summary updates.
            </p>

            <form onSubmit={handleSubscribe} className="flex items-center gap-2 pt-1">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="Enter email address"
                className="flex-1 min-w-0 bg-[#13294B] text-white placeholder:text-slate-400 text-sm px-4 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#2563EB]"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl inline-flex items-center justify-center transition shadow-sm shadow-[#2563EB]/25 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {subscribed && (
              <div className="inline-flex items-center gap-1.5 text-xs text-[#93C5FD] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#60A5FA]" />
                <span>Subscribed to station digest.</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4 text-xs text-slate-400">
          <div>&copy; 2026 Lanka AutoNexa. All rights reserved.</div>

          <div className="flex flex-col items-center sm:items-end gap-2">
            <span className="text-xs text-slate-300">Developed by Pawara Abey</span>
            <div className="flex items-center gap-2">
              <a
                href="https://wa.me/94710652335"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp: 0710652335"
                className="w-8 h-8 rounded-lg bg-[#13294B] hover:bg-[#2563EB] text-slate-300 hover:text-white flex items-center justify-center transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </a>
              <a
                href="#portal"
                onClick={(e) => e.preventDefault()}
                aria-label="Portal"
                className="w-8 h-8 rounded-lg bg-[#13294B] hover:bg-[#2563EB] text-slate-300 hover:text-white flex items-center justify-center transition"
              >
                <Globe className="w-3.5 h-3.5" />
              </a>
              <a
                href="#mail"
                onClick={(e) => e.preventDefault()}
                aria-label="Email"
                className="w-8 h-8 rounded-lg bg-[#13294B] hover:bg-[#2563EB] text-slate-300 hover:text-white flex items-center justify-center transition"
              >
                <Mail className="w-3.5 h-3.5" />
              </a>
              <a
                href="#support"
                onClick={(e) => e.preventDefault()}
                aria-label="Support Line"
                className="w-8 h-8 rounded-lg bg-[#13294B] hover:bg-[#2563EB] text-slate-300 hover:text-white flex items-center justify-center transition"
              >
                <Phone className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};