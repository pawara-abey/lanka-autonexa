import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CarFront,
  CheckCircle2,
  CreditCard,
  Fuel,
  HeadphonesIcon,
  Layers,
  LogIn,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { MagneticWrapper } from '../components/MagneticWrapper';
import { useAuth } from '../contexts/AuthContext';

interface FeatureHighlight {
  id: string;
  badge: string;
  title: string;
  description: string;
  points: string[];
  flowSteps: string[];
  ctaLabel: string;
  ctaTo: string;
  icon: React.ReactNode;
}

const STATION_STATS = [
  { value: '4', label: 'SERVICE BAYS' },
  { value: '4', label: 'FUEL PUMPS' },
  { value: '24/7', label: 'FUEL STATION' },
  { value: '16+', label: 'BRANDS SERVICED' },
];

const RIBBON_ITEMS = [
  'GENUINE SPARE PARTS',
  '24-HOUR FUEL STATION',
  'HYBRID SPECIALISTS',
  'ALL MAKES & MODELS',
  'BOOK ONLINE IN 60 SECONDS',
  'LIVE JOB TRACKING',
];

const HIGHLIGHTS: FeatureHighlight[] = [
  {
    id: 'fuel',
    badge: 'Forecourt Operations',
    title: 'Real-Time Fuel POS & Tank Stock Control',
    description:
      'Dispense fuel smoothly across pumps, track tank levels and refills, and generate instant LKR receipts with live revenue visibility.',
    points: [
      'Pump-level dispensing & receipts',
      'Automatic tank stock deductions',
      'Refill logs & price management',
    ],
    flowSteps: ['Select Active Pump', 'Dispense Fuel & Deduct Tank', 'Print Instant LKR Receipt'],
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
    points: [
      'Booking-to-job-card workflow',
      'Live spare parts stock & low-stock alerts',
      'Clear technician status progression',
    ],
    flowSteps: ['Customer Books Service Bay', 'Technician Updates Job Card', 'Parts Issued & Completed'],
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
    points: [
      'Invoice generation & balance tracking',
      'Cash, Card & Online payment support',
      'Customer feedback & resolution tracking',
    ],
    flowSteps: ['Generate Job Invoice', 'Record Cash / Card / Online Pay', 'Close Loop via CRM Care'],
    ctaLabel: 'Open Billing & Accounts',
    ctaTo: '/accounts/dashboard',
    icon: <CreditCard className="w-5 h-5" />,
  },
];

const CAPABILITIES = [
  {
    title: 'Unified Station Telemetry',
    desc: 'Fuel sales, bay utilization, and stock alerts sync into one real-time command view.',
    icon: <Activity className="w-5 h-5" />,
  },
  {
    title: 'Role-Based Access Guard',
    desc: 'Dedicated permissions for Admin, Fuel POS, Technician, Inventory, Accounts, CRM & Customer.',
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  {
    title: 'Zero-Bottleneck Handoffs',
    desc: 'Bookings flow straight into technician job cards, spare part issues, and final invoices.',
    icon: <Layers className="w-5 h-5" />,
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

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <style>{`
        @keyframes autonexaMarqueeRtl {
          0% {
            transform: translate3d(0%, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .autonexa-marquee-track {
          display: flex;
          width: max-content;
          animation: autonexaMarqueeRtl 24s linear infinite;
          will-change: transform;
        }
        .autonexa-marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#0B192C]/95 backdrop-blur-md text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white font-heading font-extrabold text-sm flex items-center justify-center shadow-sm shadow-[#2563EB]/30 group-hover:scale-105 transition">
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
            <a
              href="#capabilities"
              onClick={(e) => scrollToSection(e, 'capabilities')}
              className="hover:text-white transition"
            >
              Capabilities
            </a>
            <a
              href="#workflows"
              onClick={(e) => scrollToSection(e, 'workflows')}
              className="hover:text-white transition"
            >
              Workflows
            </a>
            <a
              href="#modules"
              onClick={(e) => scrollToSection(e, 'modules')}
              className="hover:text-white transition"
            >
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
            <MagneticWrapper strength={0.14} maxPull={9} damping={0.08}>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition shadow-xs"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
            </MagneticWrapper>
          </div>
        </div>
      </header>

      {/* Editorial Bento Hero Section */}
      <section className="bg-[#0B192C] text-white relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #93C5FD 1px, transparent 1px), linear-gradient(to bottom, #93C5FD 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="pointer-events-none absolute -top-28 right-12 w-96 h-96 rounded-full bg-[#2563EB]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-10 w-80 h-80 rounded-full bg-[#1D4ED8]/20 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy & Quick Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#13294B] border border-[#2563EB]/40 text-[#93C5FD] text-[11px] font-bold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
              <span>Service Centre &bull; Fuel Station &bull; Colombo</span>
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl xl:text-[3.35rem] font-extrabold text-white leading-[1.08] tracking-tight">
              Expert car care,{' '}
              <span className="text-[#60A5FA]">booked in minutes.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Book a service online, follow your vehicle from check-in to pickup, manage fuel POS &amp; tank stock, and settle invoices cleanly — all in one unified station platform.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <MagneticWrapper strength={0.16} maxPull={11} damping={0.08}>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition shadow-lg shadow-[#2563EB]/30"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticWrapper>

              <MagneticWrapper strength={0.13} maxPull={9} damping={0.08}>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold bg-[#13294B] hover:bg-[#1B3A69] text-white border border-white/15 transition"
                >
                  <span>Create an Account</span>
                </Link>
              </MagneticWrapper>
            </div>

            {/* Quick WhatsApp & Phone Row */}
            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-300">
              <a
                href="https://wa.me/94710652335?text=Hello%20Lanka%20AutoNexa!%20I%20would%20like%20to%20book%20a%20service."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white transition group"
              >
                <span className="w-7 h-7 rounded-lg bg-[#25D366]/15 border border-[#25D366]/40 text-[#4ADE80] flex items-center justify-center group-hover:bg-[#25D366] group-hover:text-white transition">
                  <MessageCircle className="w-3.5 h-3.5" />
                </span>
                <span className="font-semibold underline-offset-4 group-hover:underline">
                  Chat on WhatsApp
                </span>
              </a>

              <a
                href="tel:+94710652335"
                className="inline-flex items-center gap-2 hover:text-white transition"
              >
                <Phone className="w-3.5 h-3.5 text-[#60A5FA]" />
                <span className="font-mono font-semibold text-slate-200">071 065 2335</span>
              </a>
            </div>
          </div>

          {/* Right Bento Visual Showcase */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-12 gap-3.5 items-stretch">
              <MagneticWrapper strength={0.08} maxPull={6} damping={0.07} className="col-span-7">
                <div className="relative h-full min-h-[270px] rounded-3xl bg-gradient-to-br from-[#13294B] via-[#0F2240] to-[#091526] border border-white/15 p-5 flex flex-col justify-between shadow-2xl overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#0B192C]/90 text-[#93C5FD] border border-white/10">
                      <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
                      <span>Live job tracking</span>
                    </span>
                    <Wrench className="w-4 h-4 text-[#60A5FA]" />
                  </div>

                  <div className="my-4 rounded-2xl bg-[#0B192C]/75 border border-white/10 p-4 space-y-2">
                    <div className="text-[11px] font-mono text-[#93C5FD]">JOB #JB-204 &bull; BAY 02</div>
                    <div className="font-heading text-base font-bold text-white">
                      Full Periodic Service &amp; Diagnostics
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-300 pt-1">
                      <span>Technician Assigned</span>
                      <span className="text-[#60A5FA] font-semibold">In Progress</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="w-3/4 h-full rounded-full bg-[#2563EB]" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#60A5FA]" />
                      <span>Real-time bay updates</span>
                    </span>
                    <span className="font-mono text-[#93C5FD]">75%</span>
                  </div>
                </div>
              </MagneticWrapper>

              <div className="col-span-5 flex flex-col gap-3.5">
                <MagneticWrapper strength={0.09} maxPull={7} damping={0.07}>
                  <div className="rounded-3xl bg-[#13294B] border border-white/15 p-4 space-y-2.5 shadow-xl">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
                        Forecourt POS
                      </span>
                      <span className="w-7 h-7 rounded-xl bg-[#2563EB]/25 text-[#60A5FA] flex items-center justify-center">
                        <Fuel className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="font-heading text-sm font-bold text-white leading-snug">
                      Live Tank Stock &amp; Pump Receipts
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Instant LKR billing &amp; refill logs
                    </div>
                  </div>
                </MagneticWrapper>

                <MagneticWrapper strength={0.09} maxPull={7} damping={0.07}>
                  <div className="rounded-3xl bg-[#13294B] border border-white/15 p-4 space-y-2.5 shadow-xl">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
                        Spare Parts
                      </span>
                      <span className="w-7 h-7 rounded-xl bg-[#2563EB]/25 text-[#60A5FA] flex items-center justify-center">
                        <Package className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="font-heading text-sm font-bold text-white leading-snug">
                      Auto Stock &amp; Reorder Alerts
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Linked directly to job cards
                    </div>
                  </div>
                </MagneticWrapper>

                <div className="rounded-2xl bg-[#091526] border border-[#2563EB]/40 px-4 py-3 flex items-center gap-3 shadow-lg">
                  <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">Ready for pickup</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      Mileage Service &bull; Bay 2
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Station Stats Strip */}
        <div className="relative border-t border-white/10 bg-[#091526]/90">
          <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            {STATION_STATS.map((stat) => (
              <div key={stat.label} className="px-4 py-6 text-center">
                <div className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {stat.value}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-300 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right-to-Left Sliding Electric Blue Ribbon */}
        <div className="relative bg-[#2563EB] text-white overflow-hidden py-2.5 border-t border-white/15">
          <div className="autonexa-marquee-track items-center">
            {[0, 1].map((loopIdx) => (
              <div key={loopIdx} className="flex items-center shrink-0">
                {RIBBON_ITEMS.map((item) => (
                  <div
                    key={`${loopIdx}-${item}`}
                    className="inline-flex items-center gap-5 px-5 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em] whitespace-nowrap"
                  >
                    <span>{item}</span>
                    <span className="text-white/75 text-[10px]">&#9670;</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="capabilities" className="scroll-mt-20 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CAPABILITIES.map((cap) => (
            <MagneticWrapper
              key={cap.title}
              strength={0.07}
              maxPull={6}
              damping={0.07}
              className="h-full"
            >
              <div className="nw-card p-5 h-full flex items-start gap-3.5 hover:border-[#2563EB]/50 hover:shadow-md transition">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                  {cap.icon}
                </div>
                <div className="space-y-1">
                  <h3 className="font-heading text-sm font-bold text-[#0B192C]">{cap.title}</h3>
                  <p className="text-xs text-[#475569] leading-relaxed">{cap.desc}</p>
                </div>
              </div>
            </MagneticWrapper>
          ))}
        </div>
      </section>

      {/* Interactive Workflow Showcase */}
      <section id="workflows" className="scroll-mt-20 max-w-7xl w-full mx-auto px-4 sm:px-8 py-14 space-y-8">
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
                <MagneticWrapper key={item.id} strength={0.11} maxPull={8} damping={0.08}>
                  <button
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={
                      'px-4 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ' +
                      (isSelected
                        ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm shadow-[#2563EB]/25'
                        : 'bg-white text-[#0B192C] border-[#CBD5E1] hover:border-[#2563EB] hover:text-[#2563EB]')
                    }
                  >
                    {item.badge}
                  </button>
                </MagneticWrapper>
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

            <div className="pt-2 inline-block">
              <MagneticWrapper strength={0.14} maxPull={9} damping={0.08}>
                <Link to={currentHighlight.ctaTo} className="nw-btn-primary text-sm">
                  <span>{currentHighlight.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticWrapper>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#0B192C] text-white p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#93C5FD]">
                Live Pipeline
              </span>
              <span className="text-[11px] font-semibold text-[#60A5FA]">3-Step Flow</span>
            </div>

            <div className="space-y-2.5">
              {currentHighlight.flowSteps.map((step, idx) => (
                <div
                  key={step}
                  className="rounded-xl bg-[#13294B] border border-white/10 px-4 py-3 flex items-center gap-3"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#2563EB] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-white">{step}</span>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed pt-1">
              End-to-end traceability across every shift, service bay, and invoice with role-secured access.
            </p>
          </div>
        </div>
      </section>

      {/* Capabilities & Modules */}
      <section id="modules" className="scroll-mt-20 max-w-7xl w-full mx-auto px-4 sm:px-8 pb-16 space-y-6">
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
            <MagneticWrapper
              key={mod.title}
              strength={0.09}
              maxPull={7}
              damping={0.07}
              className="h-full"
            >
              <Link
                to={mod.to}
                className="nw-card p-5 h-full flex flex-col justify-between gap-4 hover:border-[#2563EB] hover:shadow-md transition group"
              >
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white flex items-center justify-center transition">
                    {mod.icon}
                  </div>
                  <h3 className="font-heading text-base font-bold text-[#0B192C] group-hover:text-[#2563EB] transition">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">{mod.desc}</p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
                  <span>Open Module</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </MagneticWrapper>
          ))}
        </div>
      </section>

      {/* Floating Magnetic WhatsApp Quick-Chat Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <MagneticWrapper strength={0.22} maxPull={14} damping={0.08}>
          <a
            href="https://wa.me/94710652335?text=Hello%20Lanka%20AutoNexa!%20I%20would%20like%20to%20inquire%20about%20your%20services."
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            title="Chat with us on WhatsApp"
            className="group flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-[#0B192C] hover:bg-[#2563EB] text-white border border-white/15 shadow-xl shadow-[#0B192C]/30 transition-colors"
          >
            <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-[#25D366] text-white shrink-0">
              <MessageCircle className="w-4 h-4 fill-current" />
            </span>
            <span className="text-xs font-bold tracking-wide pr-0.5 hidden sm:inline">
              WhatsApp Us
            </span>
          </a>
        </MagneticWrapper>
      </div>

      <Footer />
    </div>
  );
};