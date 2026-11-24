import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CarFront,
  CheckCircle2,
  CreditCard,
  Fuel,
  HeadphonesIcon,
  Layers,
  LogIn,
  Package,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { useAuth } from '../contexts/AuthContext';

interface FeatureHighlight {
  id: string;
  badge: string;
  title: string;
  description: string;
  points: string[];
  ctaLabel: string;
  ctaTo: string;
  icon: React.ReactNode;
}

const HIGHLIGHTS: FeatureHighlight[] = [
  {
    id: 'fuel',
    badge: 'Forecourt Operations',
    title: 'Real-Time Fuel POS & Tank Stock Control',
    description:
      'Dispense fuel smoothly across pumps, track tank levels and refills, and generate instant LKR receipts with live revenue visibility.',
    points: ['Pump-level dispensing & receipts', 'Automatic tank stock deductions', 'Refill logs & price management'],
    ctaLabel: 'Open Fuel POS',
    ctaTo: '/fuel/dashboard',
    icon: <Fuel className="w-5 h-5" />,
  },
  {
    id: 'service',
    badge: 'Workshop Workflow',
    title: 'Seamless Bookings, Job Cards & Spare Parts',
    description:
      'Turn customer service bookings into structured technician job cards, track part usage from inventory, and keep bays moving without bottlenecks.',
    points: ['Booking-to-job-card workflow', 'Live spare parts stock & low-stock alerts', 'Clear technician status progression'],
    ctaLabel: 'Explore Technician View',
    ctaTo: '/technician/dashboard',
    icon: <Wrench className="w-5 h-5" />,
  },
  {
    id: 'ledger',
    badge: 'Accounts & Customer Care',
    title: 'Fast Invoicing, Payments & Customer Relations',
    description:
      'Generate invoices directly from completed job cards, record cash/card/online payments, and resolve customer feedback with structured replies.',
    points: ['Invoice generation & balance tracking', 'Cash, Card & Online payment support', 'Customer feedback & resolution tracking'],
    ctaLabel: 'Open Billing & Accounts',
    ctaTo: '/accounts/dashboard',
    icon: <CreditCard className="w-5 h-5" />,
  },
];

const MODULES = [
  {
    title: 'Service Booking',
    desc: 'Book vehicle services and view live status.',
    to: '/customer/dashboard',
    icon: <CarFront className="w-4 h-4" />,
  },
  {
    title: 'Spare Parts Inventory',
    desc: 'Monitor stock levels, restocks, and part usage.',
    to: '/inventory/dashboard',
    icon: <Package className="w-4 h-4" />,
  },
  {
    title: 'Customer Relations',
    desc: 'Track ratings, feedback, and CRO responses.',
    to: '/crm/dashboard',
    icon: <HeadphonesIcon className="w-4 h-4" />,
  },
  {
    title: 'Admin Command Center',
    desc: 'Consolidated KPIs across fuel, service, and stock.',
    to: '/admin/dashboard',
    icon: <Layers className="w-4 h-4" />,
  },
];

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('fuel');

  const currentHighlight = HIGHLIGHTS.find((item) => item.id === activeTab) || HIGHLIGHTS[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#0B192C] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white font-heading font-extrabold text-sm flex items-center justify-center shadow-sm shadow-[#2563EB]/30">
              LA
            </div>
            <div className="leading-tight">
              <div className="font-heading text-sm font-extrabold tracking-wide text-white">
                LANKA AUTONEXA
              </div>
              <div className="text-[10px] text-[#93C5FD] font-medium hidden sm:block">
                Automotive &amp; Fuel Station Suite
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
            <a href="#capabilities" className="hover:text-white transition">
              Capabilities
            </a>
            <a href="#workflows" className="hover:text-white transition">
              Workflows
            </a>
            <a href="#modules" className="hover:text-white transition">
              Modules
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {user?.role && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#13294B] text-[#93C5FD] border border-white/10">
                <ShieldCheck className="w-3.5 h-3.5 text-[#60A5FA]" />
                {user.role}
              </span>
            )}
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition shadow-xs"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#0B192C] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2563EB]/20 border border-[#2563EB]/40 text-[#93C5FD] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#60A5FA]" />
              <span>Modern Automotive &amp; Fuel Operations</span>
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl xl:text-6xl font-extrabold text-white leading-[1.08]">
              Smarter fuel dispensing and service bay flow.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Lanka AutoNexa brings fuel POS sales, vehicle bookings, technician job cards, spare parts stock, invoice billing, and customer relations into one clean, responsive platform.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/login" className="nw-btn-primary text-sm px-5 py-3">
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#workflows"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#13294B] hover:bg-[#1B3A69] text-white border border-white/15 transition"
              >
                <span>Explore Workflows</span>
              </a>
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#13294B] border border-white/10 p-6 space-y-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#93C5FD]">
                    Station Overview
                  </div>
                  <div className="font-heading text-lg font-bold text-white mt-0.5">
                    Connected Operations
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#2563EB]/25 text-[#93C5FD] border border-[#2563EB]/40">
                  Live Ready
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="rounded-xl bg-[#0B192C] p-4 border border-white/10">
                  <div className="text-xs text-slate-400">Fuel &amp; POS</div>
                  <div className="font-heading text-base font-bold text-white mt-1">
                    Pumps &amp; Stock
                  </div>
                </div>
                <div className="rounded-xl bg-[#0B192C] p-4 border border-white/10">
                  <div className="text-xs text-slate-400">Service Bays</div>
                  <div className="font-heading text-base font-bold text-white mt-1">
                    Job Cards
                  </div>
                </div>
                <div className="rounded-xl bg-[#0B192C] p-4 border border-white/10">
                  <div className="text-xs text-slate-400">Accounts</div>
                  <div className="font-heading text-base font-bold text-white mt-1">
                    Invoices &amp; Pay
                  </div>
                </div>
                <div className="rounded-xl bg-[#0B192C] p-4 border border-white/10">
                  <div className="text-xs text-slate-400">Customer Care</div>
                  <div className="font-heading text-base font-bold text-white mt-1">
                    Ratings &amp; CRM
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Workflow Showcase */}
      <section id="workflows" className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-14 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Interactive Workflows
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0B192C] mt-1">
              Designed for speed and clarity
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {HIGHLIGHTS.map((item) => {
              const isSelected = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={
                    'px-4 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ' +
                    (isSelected
                      ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                      : 'bg-white text-[#0B192C] border-[#CBD5E1] hover:border-[#2563EB] hover:text-[#2563EB]')
                  }
                >
                  {item.badge}
                </button>
              );
            })}
          </div>
        </div>

        <div className="nw-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold">
              {currentHighlight.icon}
              <span>{currentHighlight.badge}</span>
            </div>

            <h3 className="font-heading text-2xl font-extrabold text-[#0B192C]">
              {currentHighlight.title}
            </h3>

            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              {currentHighlight.description}
            </p>

            <ul className="space-y-2.5 pt-1">
              {currentHighlight.points.map((pt) => (
                <li key={pt} className="flex items-center gap-2.5 text-sm text-[#0F172A]">
                  <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link to={currentHighlight.ctaTo} className="nw-btn-primary text-sm">
                <span>{currentHighlight.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Workflow Focus
            </div>
            <div className="font-heading text-xl font-extrabold text-[#0B192C]">
              End-to-End Traceability
            </div>
            <p className="text-sm text-[#475569] leading-relaxed">
              Every action—from dispensing fuel or booking a bay to issuing an invoice or replying to customer feedback—updates cleanly with role-based access control.
            </p>
          </div>
        </div>
      </section>

      {/* Capabilities & Modules */}
      <section id="modules" className="max-w-7xl w-full mx-auto px-4 sm:px-8 pb-16 space-y-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            System Modules
          </div>
          <h2 className="font-heading text-2xl font-extrabold text-[#0B192C] mt-1">
            Dedicated workspaces for every role
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MODULES.map((mod) => (
            <Link
              key={mod.title}
              to={mod.to}
              className="nw-card p-5 flex flex-col justify-between gap-4 hover:border-[#2563EB] transition group"
            >
              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  {mod.icon}
                </div>
                <h3 className="font-heading text-base font-bold text-[#0B192C] group-hover:text-[#2563EB] transition">
                  {mod.title}
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">{mod.desc}</p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
                <span>Open Module</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};