import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  CarFront,
  CheckCircle2,
  Clock,
  CreditCard,
  Droplets,
  Fuel,
  Gauge,
  HeadphonesIcon,
  Layers,
  LogIn,
  MessageCircle,
  Package,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { MagneticWrapper } from '../components/MagneticWrapper';
import { ThemeSwitcher } from '../components/ThemeSwitcher';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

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

interface CarNeedOption {
  id: string;
  promptLabel: string;
  badge: string;
  serviceTitle: string;
  description: string;
  imageUrl: string;
  tags: string[];
  startingPrice: string;
  duration: string;
  ctaLabel: string;
  ctaTo: string;
  icon: React.ReactNode;
}

interface FuelPreset {
  id: string;
  label: string;
  litres: string;
  rate: string;
  gaugeAngle: number;
}

interface RewardTier {
  id: string;
  name: string;
  desc: string;
  bannerClass: string;
}

interface ServiceBrand {
  id: string;
  name: string;
  renderLogo: () => React.ReactNode;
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

const SL_BRANDS: ServiceBrand[] = [
  {
    id: 'toyota',
    name: 'Toyota',
    renderLogo: () => (
      <svg viewBox="0 0 48 36" className="w-11 h-8" fill="none">
        <ellipse cx="24" cy="18" rx="20" ry="12" stroke="#22D3EE" strokeWidth="2.4" />
        <ellipse cx="24" cy="18" rx="7.5" ry="12" stroke="#2563EB" strokeWidth="2.2" />
        <ellipse cx="24" cy="12.5" rx="14.5" ry="4.5" stroke="#22D3EE" strokeWidth="2.2" />
      </svg>
    ),
  },
  {
    id: 'honda',
    name: 'Honda',
    renderLogo: () => (
      <svg viewBox="0 0 48 36" className="w-11 h-8" fill="none">
        <rect x="6" y="5" width="36" height="26" rx="6" stroke="#22D3EE" strokeWidth="2.3" />
        <path
          d="M15 11V25M33 11V25M15 18H33M27 18C30.5 18 33 20.8 33 25"
          stroke="#2563EB"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'nissan',
    name: 'Nissan',
    renderLogo: () => (
      <svg viewBox="0 0 48 36" className="w-11 h-8" fill="none">
        <circle cx="24" cy="18" r="12" stroke="#22D3EE" strokeWidth="2.3" />
        <rect
          x="7"
          y="13.5"
          width="34"
          height="9"
          rx="2"
          fill="#0B1628"
          stroke="#2563EB"
          strokeWidth="2"
        />
        <text
          x="24"
          y="20.2"
          textAnchor="middle"
          fill="#CBD5E1"
          fontSize="6.2"
          fontWeight="800"
          letterSpacing="0.8"
        >
          NISSAN
        </text>
      </svg>
    ),
  },
  {
    id: 'suzuki',
    name: 'Suzuki',
    renderLogo: () => (
      <svg viewBox="0 0 48 36" className="w-11 h-8" fill="none">
        <path
          d="M34 9L16 18.5L29 20.5L14 28.5"
          stroke="#22D3EE"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'mitsubishi',
    name: 'Mitsubishi',
    renderLogo: () => (
      <svg viewBox="0 0 48 36" className="w-11 h-8" fill="none">
        <polygon points="24,5 29.5,15.5 24,25.5 18.5,15.5" fill="#22D3EE" />
        <polygon points="13,26 18.5,16.5 24,26 18.5,33" fill="#2563EB" />
        <polygon points="35,26 29.5,16.5 24,26 29.5,33" fill="#22D3EE" />
      </svg>
    ),
  },
  {
    id: 'hyundai',
    name: 'Hyundai',
    renderLogo: () => (
      <svg viewBox="0 0 48 36" className="w-11 h-8" fill="none">
        <ellipse cx="24" cy="18" rx="19" ry="12.5" stroke="#22D3EE" strokeWidth="2.3" />
        <path
          d="M16 11L28 25M32 11L20 25M17 18H31"
          stroke="#2563EB"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'kia',
    name: 'Kia',
    renderLogo: () => (
      <svg viewBox="0 0 48 36" className="w-11 h-8" fill="none">
        <rect x="5" y="7" width="38" height="22" rx="11" stroke="#22D3EE" strokeWidth="2.2" />
        <text
          x="24"
          y="21.5"
          textAnchor="middle"
          fill="#22D3EE"
          fontSize="10.5"
          fontWeight="900"
          letterSpacing="1.5"
        >
          KIA
        </text>
      </svg>
    ),
  },
  {
    id: 'mazda',
    name: 'Mazda',
    renderLogo: () => (
      <svg viewBox="0 0 48 36" className="w-11 h-8" fill="none">
        <ellipse cx="24" cy="18" rx="18" ry="12" stroke="#22D3EE" strokeWidth="2.3" />
        <path
          d="M12 22C16 13 21 12 24 18C27 12 32 13 36 22"
          stroke="#2563EB"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'bmw',
    name: 'BMW',
    renderLogo: () => (
      <svg viewBox="0 0 48 36" className="w-11 h-8" fill="none">
        <circle cx="24" cy="18" r="13.5" stroke="#22D3EE" strokeWidth="2.4" />
        <circle cx="24" cy="18" r="9.2" stroke="#2563EB" strokeWidth="1.6" />
        <path d="M24 8.8A9.2 9.2 0 0 1 33.2 18H24V8.8Z" fill="#22D3EE" />
        <path d="M14.8 18A9.2 9.2 0 0 1 24 8.8V18H14.8Z" fill="#0B1628" />
        <path d="M24 27.2A9.2 9.2 0 0 1 14.8 18H24V27.2Z" fill="#22D3EE" />
        <path d="M33.2 18A9.2 9.2 0 0 1 24 27.2V18H33.2Z" fill="#0B1628" />
      </svg>
    ),
  },
  {
    id: 'mercedes-benz',
    name: 'Mercedes-Benz',
    renderLogo: () => (
      <svg viewBox="0 0 48 36" className="w-11 h-8" fill="none">
        <circle cx="24" cy="18" r="13.5" stroke="#22D3EE" strokeWidth="2.3" />
        <path
          d="M24 4.5V18M24 18L12.5 25.5M24 18L35.5 25.5"
          stroke="#2563EB"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'audi',
    name: 'Audi',
    renderLogo: () => (
      <svg viewBox="0 0 54 36" className="w-12 h-8" fill="none">
        <circle cx="14" cy="18" r="7" stroke="#22D3EE" strokeWidth="2" />
        <circle cx="23" cy="18" r="7" stroke="#2563EB" strokeWidth="2" />
        <circle cx="32" cy="18" r="7" stroke="#22D3EE" strokeWidth="2" />
        <circle cx="41" cy="18" r="7" stroke="#2563EB" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: 'volkswagen',
    name: 'Volkswagen',
    renderLogo: () => (
      <svg viewBox="0 0 48 36" className="w-11 h-8" fill="none">
        <circle cx="24" cy="18" r="13.5" stroke="#22D3EE" strokeWidth="2.3" />
        <path
          d="M15.5 11.5L21 24.5L24 17.5L27 24.5L32.5 11.5M17.5 11.5L24 26L30.5 11.5"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

const FUEL_FEATURES = [
  {
    title: 'Open 24 hours',
    desc: 'Day or night, every day of the year.',
    icon: <Clock className="w-4 h-4 text-[#22D3EE]" />,
  },
  {
    title: 'Petrol & diesel',
    desc: 'Digital pumps with accurate metering.',
    icon: <Fuel className="w-4 h-4 text-[#22D3EE]" />,
  },
  {
    title: 'National Fuel Pass',
    desc: 'Accepted at every pump; attendants check your quota.',
    icon: <QrCode className="w-4 h-4 text-[#22D3EE]" />,
  },
  {
    title: 'Workshop next door',
    desc: 'Fuel up while your car is serviced on the same site.',
    icon: <Wrench className="w-4 h-4 text-[#22D3EE]" />,
  },
];

const FUEL_PRESETS: FuelPreset[] = [
  { id: 'p92', label: 'Petrol 92', litres: '40.00', rate: 'LKR 371 / L', gaugeAngle: 32 },
  { id: 'p95', label: 'Petrol 95', litres: '25.50', rate: 'LKR 435 / L', gaugeAngle: 8 },
  { id: 'diesel', label: 'Auto Diesel', litres: '55.00', rate: 'LKR 317 / L', gaugeAngle: 52 },
];

const REWARD_TIERS: RewardTier[] = [
  {
    id: 'bronze',
    name: 'Bronze',
    desc: 'Every member starts here and earns points from the first paid bill.',
    bannerClass: 'from-[#0F1E36] via-[#2563EB]/70 to-[#22D3EE]/60',
  },
  {
    id: 'silver',
    name: 'Silver',
    desc: 'Reached as your lifetime points grow with regular visits.',
    bannerClass: 'from-[#11223E] via-[#1D4ED8]/75 to-[#38BDF8]/65',
  },
  {
    id: 'gold',
    name: 'Gold',
    desc: 'For our loyal regulars — keep servicing and climbing.',
    bannerClass: 'from-[#13294B] via-[#2563EB] to-[#22D3EE]/75',
  },
  {
    id: 'platinum',
    name: 'Platinum',
    desc: 'Our top tier for the most dedicated Lanka AutoNexa drivers.',
    bannerClass: 'from-[#17325C] via-[#2563EB] to-[#22D3EE]',
  },
];

const CAR_NEEDS: CarNeedOption[] = [
  {
    id: 'due-service',
    promptLabel: 'Due for a service',
    badge: 'WE RECOMMEND',
    serviceTitle: 'Basic Mileage Service',
    description: 'The regular check-up that keeps a healthy car healthy across daily city & highway runs.',
    imageUrl:
      'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=1000&q=80',
    tags: ['Oil top-up & fluid levels', 'Tyre pressure & tread', '25-point safety inspection'],
    startingPrice: 'LKR 4,500',
    duration: 'About 1h in the bay',
    ctaLabel: 'Book this service',
    ctaTo: '/customer/dashboard',
    icon: <Gauge className="w-4 h-4" />,
  },
  {
    id: 'oil-change',
    promptLabel: 'Oil change',
    badge: 'POPULAR PICK',
    serviceTitle: 'Synthetic Engine Oil & Filter Change',
    description: 'Fresh high-grade engine oil and OEM filter replacement to protect engine internals and smooth torque.',
    imageUrl:
      'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1000&q=80',
    tags: ['Full/semi synthetic oil', 'New oil filter seal', 'Engine bay wipe & check'],
    startingPrice: 'LKR 7,800',
    duration: 'About 45m in the bay',
    ctaLabel: 'Book this service',
    ctaTo: '/customer/dashboard',
    icon: <Droplets className="w-4 h-4" />,
  },
  {
    id: 'warning-light',
    promptLabel: 'Warning light is on',
    badge: 'DIAGNOSTIC BAY',
    serviceTitle: 'OBD-II Computer Scan & Fault Check',
    description: 'Pinpoint check-engine, ABS, or sensor alerts quickly using diagnostic telemetry before small issues grow.',
    imageUrl:
      'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=80',
    tags: ['Live DTC fault code scan', 'Sensor & wiring check', 'Clear repair estimate'],
    startingPrice: 'LKR 3,500',
    duration: 'About 40m in the bay',
    ctaLabel: 'Book this service',
    ctaTo: '/customer/dashboard',
    icon: <AlertTriangle className="w-4 h-4" />,
  },
  {
    id: 'brakes',
    promptLabel: 'Brakes squeak or feel soft',
    badge: 'SAFETY PRIORITY',
    serviceTitle: 'Brake Pad, Disc & Hydraulic Inspection',
    description: 'Restore crisp pedal response and confident stopping power with thorough brake pad and caliper checks.',
    imageUrl:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80',
    tags: ['Pad thickness measure', 'Brake fluid moisture test', 'Calipers & rotor check'],
    startingPrice: 'LKR 5,200',
    duration: 'About 1h in the bay',
    ctaLabel: 'Book this service',
    ctaTo: '/customer/dashboard',
    icon: <Wrench className="w-4 h-4" />,
  },
  {
    id: 'hybrid-check',
    promptLabel: 'Hybrid battery check',
    badge: 'HYBRID SPECIALISTS',
    serviceTitle: 'Hybrid HV Battery & Cooling Health Check',
    description: 'Monitor hybrid battery block balance, inverter health, and cooling fan airflow for peak fuel economy.',
    imageUrl:
      'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1000&q=80',
    tags: ['HV pack voltage balance', 'Cooling duct inspection', 'Fuel efficiency report'],
    startingPrice: 'LKR 6,500',
    duration: 'About 1h 15m in the bay',
    ctaLabel: 'Book this service',
    ctaTo: '/customer/dashboard',
    icon: <BatteryCharging className="w-4 h-4" />,
  },
  {
    id: 'just-fuel',
    promptLabel: 'I just need fuel',
    badge: '24/7 FORECOURT',
    serviceTitle: 'Express Fuel POS & Tank Refill',
    description: 'Drive straight onto our pumps for fast fuel dispensing, tank level monitoring, and instant LKR receipts.',
    imageUrl:
      'https://images.unsplash.com/photo-1545262810-77515befe149?auto=format&fit=crop&w=1000&q=80',
    tags: ['Multi-pump fast lanes', 'Instant printed/digital receipt', 'Live station stock'],
    startingPrice: 'LKR 371 / L',
    duration: 'Instant pump service',
    ctaLabel: 'Open Fuel POS',
    ctaTo: '/fuel/dashboard',
    icon: <Fuel className="w-4 h-4" />,
  },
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
    icon: <Fuel className="w-5 h-5 text-[#22D3EE]" />,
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
    icon: <Wrench className="w-5 h-5 text-[#22D3EE]" />,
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
    icon: <CreditCard className="w-5 h-5 text-[#22D3EE]" />,
  },
];

const CAPABILITIES = [
  {
    title: 'Unified Station Telemetry',
    desc: 'Fuel sales, bay utilization, and stock alerts sync into one real-time command view.',
    icon: <Activity className="w-5 h-5 text-[#22D3EE]" />,
  },
  {
    title: 'Role-Based Access Guard',
    desc: 'Dedicated permissions for Admin, Fuel POS, Technician, Inventory, Accounts, CRM & Customer.',
    icon: <ShieldCheck className="w-5 h-5 text-[#22D3EE]" />,
  },
  {
    title: 'Zero-Bottleneck Handoffs',
    desc: 'Bookings flow straight into technician job cards, spare part issues, and final invoices.',
    icon: <Layers className="w-5 h-5 text-[#22D3EE]" />,
  },
];

const MODULES = [
  {
    title: 'Service Booking',
    desc: 'Book vehicle services and view live status.',
    to: '/customer/dashboard',
    icon: <CarFront className="w-4 h-4 text-[#22D3EE]" />,
  },
  {
    title: 'Spare Parts Inventory',
    desc: 'Monitor stock levels, restocks, and part usage.',
    to: '/inventory/dashboard',
    icon: <Package className="w-4 h-4 text-[#22D3EE]" />,
  },
  {
    title: 'Customer Relations',
    desc: 'Track ratings, feedback, and CRO responses.',
    to: '/crm/dashboard',
    icon: <HeadphonesIcon className="w-4 h-4 text-[#22D3EE]" />,
  },
  {
    title: 'Admin Command Center',
    desc: 'Consolidated KPIs across fuel, service, and stock.',
    to: '/admin/dashboard',
    icon: <Layers className="w-4 h-4 text-[#22D3EE]" />,
  },
];

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [selectedNeedId, setSelectedNeedId] = useState<string>('due-service');
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const [fuelPresetId, setFuelPresetId] = useState<string>('p92');
  const [selectedTierId, setSelectedTierId] = useState<string>('gold');
  const [selectedBrandId, setSelectedBrandId] = useState<string>('toyota');
  const [activeTab, setActiveTab] = useState<string>('fuel');

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    delete document.documentElement.dataset.theme;
  }, []);

  const selectedNeed = CAR_NEEDS.find((n) => n.id === selectedNeedId) || CAR_NEEDS[0];
  const selectedFuel = FUEL_PRESETS.find((f) => f.id === fuelPresetId) || FUEL_PRESETS[0];
  const currentHighlight = HIGHLIGHTS.find((item) => item.id === activeTab) || HIGHLIGHTS[0];

  const handleSelectNeed = (id: string) => {
    setSelectedNeedId(id);
    setImgFailed(false);
  };

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        isDark ? 'bg-[#0B1628] text-white' : 'bg-[#F8FAFC] text-[#0B1628]'
      }`}
    >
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
        .autonexa-brands-track {
          display: flex;
          width: max-content;
          animation: autonexaMarqueeRtl 30s linear infinite;
          will-change: transform;
        }
        .autonexa-brands-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* Top Navbar */}
      <header
        className={`sticky top-0 z-30 backdrop-blur-md border-b transition-colors duration-300 ${
          isDark
            ? 'bg-[#0B1628]/95 text-white border-white/10'
            : 'bg-white/95 text-[#0B1628] border-slate-200 shadow-2xs'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white font-heading font-extrabold text-sm flex items-center justify-center shadow-sm shadow-[#2563EB]/30 group-hover:scale-105 transition">
              LA
            </div>
            <div className="leading-tight">
              <div
                className={`font-heading text-sm font-extrabold tracking-wide ${
                  isDark ? 'text-white' : 'text-[#0B1628]'
                }`}
              >
                LANKA AUTONEXA
              </div>
              <div className="text-[10px] text-[#22D3EE] font-semibold hidden sm:block">
                Automotive &amp; Fuel Station Suite
              </div>
            </div>
          </Link>

          <nav
            className={`hidden md:flex items-center gap-6 text-xs font-semibold ${
              isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
            }`}
          >
            <a
              href="#car-needs"
              onClick={(e) => scrollToSection(e, 'car-needs')}
              className={`transition ${isDark ? 'hover:text-[#22D3EE]' : 'hover:text-[#2563EB]'}`}
            >
              Services
            </a>
            <a
              href="#fuel-station"
              onClick={(e) => scrollToSection(e, 'fuel-station')}
              className={`transition ${isDark ? 'hover:text-[#22D3EE]' : 'hover:text-[#2563EB]'}`}
            >
              Fuel 24/7
            </a>
            <a
              href="#brands"
              onClick={(e) => scrollToSection(e, 'brands')}
              className={`transition ${isDark ? 'hover:text-[#22D3EE]' : 'hover:text-[#2563EB]'}`}
            >
              Brands
            </a>
            <a
              href="#rewards"
              onClick={(e) => scrollToSection(e, 'rewards')}
              className={`transition ${isDark ? 'hover:text-[#22D3EE]' : 'hover:text-[#2563EB]'}`}
            >
              Rewards
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            {user?.role && (
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border ${
                  isDark
                    ? 'bg-[#10203A] text-[#CBD5E1] border-white/10'
                    : 'bg-blue-50 text-[#2563EB] border-blue-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#22D3EE]" />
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

      {/* Hero Section */}
      <section
        className={`relative overflow-hidden transition-colors duration-300 ${
          isDark ? 'bg-[#0B1628] text-white' : 'bg-white text-[#0B1628] border-b border-slate-200'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #22D3EE 1px, transparent 1px), linear-gradient(to bottom, #22D3EE 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="pointer-events-none absolute -top-28 right-12 w-96 h-96 rounded-full bg-[#2563EB]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-10 w-80 h-80 rounded-full bg-[#22D3EE]/10 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-wider uppercase border ${
                isDark
                  ? 'bg-[#10203A] border-[#22D3EE]/35 text-[#CBD5E1]'
                  : 'bg-blue-50 border-blue-200 text-[#0B1628]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#22D3EE]" />
              <span>Service Centre &bull; Fuel Station &bull; Colombo</span>
            </div>

            <h1
              className={`font-heading text-4xl sm:text-5xl xl:text-[3.35rem] font-extrabold leading-[1.08] tracking-tight ${
                isDark ? 'text-white' : 'text-[#0B1628]'
              }`}
            >
              Expert car care,{' '}
              <span className="text-[#22D3EE]">booked in minutes.</span>
            </h1>

            <p
              className={`text-sm sm:text-base leading-relaxed max-w-xl ${
                isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
              }`}
            >
              Book a service online, follow your vehicle from check-in to pickup, manage fuel POS &amp; tank stock, and settle invoices cleanly — all in one unified station platform.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <MagneticWrapper strength={0.16} maxPull={11} damping={0.08}>
                <Link
                  to="/customer/dashboard"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition shadow-lg shadow-[#2563EB]/30"
                >
                  <span>Book a Service</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticWrapper>

              <MagneticWrapper strength={0.13} maxPull={9} damping={0.08}>
                <Link
                  to="/register"
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold border transition ${
                    isDark
                      ? 'bg-[#10203A] hover:bg-[#162B4D] text-[#CBD5E1] border-white/15'
                      : 'bg-white hover:bg-slate-50 text-[#0B1628] border-slate-300'
                  }`}
                >
                  <span>Create an Account</span>
                </Link>
              </MagneticWrapper>
            </div>

            <div
              className={`flex flex-wrap items-center gap-5 pt-2 text-xs ${
                isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
              }`}
            >
              <a
                href="https://wa.me/94710652335?text=Hello%20Lanka%20AutoNexa!%20I%20would%20like%20to%20book%20a%20service."
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 transition group ${
                  isDark ? 'hover:text-white' : 'hover:text-[#0B1628]'
                }`}
              >
                <span className="w-7 h-7 rounded-lg bg-[#2563EB]/20 border border-[#22D3EE]/40 text-[#22D3EE] flex items-center justify-center group-hover:bg-[#2563EB] group-hover:text-white transition">
                  <MessageCircle className="w-3.5 h-3.5" />
                </span>
                <span className="font-semibold underline-offset-4 group-hover:underline">
                  Chat on WhatsApp
                </span>
              </a>

              <a
                href="tel:+94710652335"
                className={`inline-flex items-center gap-2 transition ${
                  isDark ? 'hover:text-white' : 'hover:text-[#0B1628]'
                }`}
              >
                <Phone className="w-3.5 h-3.5 text-[#22D3EE]" />
                <span className="font-mono font-semibold">071 065 2335</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-12 gap-3.5 items-stretch">
              <MagneticWrapper strength={0.08} maxPull={6} damping={0.07} className="col-span-7">
                <div className="relative h-full min-h-[270px] rounded-3xl bg-[#10203A] border border-white/15 p-5 flex flex-col justify-between shadow-2xl overflow-hidden text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#0B1628]/90 text-[#CBD5E1] border border-white/10">
                      <span className="w-2 h-2 rounded-full bg-[#22D3EE]" />
                      <span>Live job tracking</span>
                    </span>
                    <Wrench className="w-4 h-4 text-[#22D3EE]" />
                  </div>

                  <div className="my-4 rounded-2xl bg-[#0B1628]/85 border border-white/10 p-4 space-y-2">
                    <div className="text-[11px] font-mono text-[#22D3EE]">JOB #JB-204 &bull; BAY 02</div>
                    <div className="font-heading text-base font-bold text-white">
                      Full Periodic Service &amp; Diagnostics
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#CBD5E1] pt-1">
                      <span>Technician Assigned</span>
                      <span className="text-[#22D3EE] font-semibold">In Progress</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="w-3/4 h-full rounded-full bg-[#2563EB]" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#CBD5E1]">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#22D3EE]" />
                      <span>Real-time bay updates</span>
                    </span>
                    <span className="font-mono text-[#22D3EE]">75%</span>
                  </div>
                </div>
              </MagneticWrapper>

              <div className="col-span-5 flex flex-col gap-3.5">
                <MagneticWrapper strength={0.09} maxPull={7} damping={0.07}>
                  <div
                    className={`rounded-3xl border p-4 space-y-2.5 shadow-xl ${
                      isDark
                        ? 'bg-[#10203A] border-white/15 text-white'
                        : 'bg-slate-50 border-slate-200 text-[#0B1628]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#22D3EE]">
                        Forecourt POS
                      </span>
                      <span className="w-7 h-7 rounded-xl bg-[#2563EB]/20 text-[#22D3EE] flex items-center justify-center">
                        <Fuel className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="font-heading text-sm font-bold leading-snug">
                      Live Tank Stock &amp; Pump Receipts
                    </div>
                    <div className={`text-[11px] ${isDark ? 'text-[#CBD5E1]' : 'text-slate-600'}`}>
                      Instant LKR billing &amp; refill logs
                    </div>
                  </div>
                </MagneticWrapper>

                <MagneticWrapper strength={0.09} maxPull={7} damping={0.07}>
                  <div
                    className={`rounded-3xl border p-4 space-y-2.5 shadow-xl ${
                      isDark
                        ? 'bg-[#10203A] border-white/15 text-white'
                        : 'bg-slate-50 border-slate-200 text-[#0B1628]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#22D3EE]">
                        Spare Parts
                      </span>
                      <span className="w-7 h-7 rounded-xl bg-[#2563EB]/20 text-[#22D3EE] flex items-center justify-center">
                        <Package className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="font-heading text-sm font-bold leading-snug">
                      Auto Stock &amp; Reorder Alerts
                    </div>
                    <div className={`text-[11px] ${isDark ? 'text-[#CBD5E1]' : 'text-slate-600'}`}>
                      Linked directly to job cards
                    </div>
                  </div>
                </MagneticWrapper>

                <div
                  className={`rounded-2xl border px-4 py-3 flex items-center gap-3 shadow-lg ${
                    isDark
                      ? 'bg-[#081120] border-[#2563EB]/50 text-white'
                      : 'bg-blue-50 border-blue-200 text-[#0B1628]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 text-[#22D3EE] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Ready for pickup</div>
                    <div className={`text-[10px] truncate ${isDark ? 'text-[#CBD5E1]' : 'text-slate-600'}`}>
                      Mileage Service &bull; Bay 2
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Station Stats Strip */}
        <div
          className={`relative border-t ${
            isDark
              ? 'border-white/10 bg-[#081120]/90 text-white'
              : 'border-slate-200 bg-slate-50 text-[#0B1628]'
          }`}
        >
          <div
            className={`max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x ${
              isDark ? 'divide-white/10' : 'divide-slate-200'
            }`}
          >
            {STATION_STATS.map((stat) => (
              <div key={stat.label} className="px-4 py-6 text-center">
                <div className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {stat.value}
                </div>
                <div
                  className={`text-[11px] font-bold uppercase tracking-[0.16em] mt-1 ${
                    isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
                  }`}
                >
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
                    <span className="text-[#22D3EE] text-[10px]">&#9670;</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What Does Your Car Need? Interactive Service Matcher */}
      <section
        id="car-needs"
        className={`scroll-mt-20 border-b py-14 sm:py-16 transition-colors duration-300 ${
          isDark ? 'bg-[#0B1628] text-white border-white/10' : 'bg-white text-[#0B1628] border-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#22D3EE]">
                  Not sure what to book?
                </div>
                <h2
                  className={`font-heading text-3xl sm:text-4xl font-extrabold leading-tight ${
                    isDark ? 'text-white' : 'text-[#0B1628]'
                  }`}
                >
                  What does your car need?
                </h2>
                <div className="w-10 h-1 rounded-full bg-[#2563EB]" />
                <p
                  className={`text-xs sm:text-sm leading-relaxed pt-1 ${
                    isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
                  }`}
                >
                  Pick what&apos;s going on and we&apos;ll show you the right service, starting price, and estimated bay time.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CAR_NEEDS.map((need) => {
                  const active = need.id === selectedNeed.id;
                  return (
                    <button
                      key={need.id}
                      type="button"
                      onClick={() => handleSelectNeed(need.id)}
                      className={
                        'w-full text-left px-4 py-3.5 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center justify-between gap-2.5 transition cursor-pointer ' +
                        (active
                          ? isDark
                            ? 'bg-[#10203A] border-[#2563EB] text-white shadow-md shadow-[#2563EB]/20'
                            : 'bg-blue-50 border-[#2563EB] text-[#0B1628] shadow-xs'
                          : isDark
                          ? 'bg-[#0E1C33] border-white/10 text-[#CBD5E1] hover:border-[#22D3EE]/50 hover:text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#2563EB]/60 hover:text-[#0B1628]')
                      }
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className={active ? 'text-[#22D3EE]' : 'text-[#22D3EE]/80'}>
                          {need.icon}
                        </span>
                        <span className="truncate">{need.promptLabel}</span>
                      </span>
                      {active && <span className="w-2 h-2 rounded-full bg-[#22D3EE] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                className={`rounded-3xl border overflow-hidden shadow-2xl ${
                  isDark ? 'bg-[#10203A] border-white/15' : 'bg-white border-slate-200'
                }`}
              >
                <div className="relative h-52 sm:h-60 bg-[#081120] overflow-hidden">
                  {!imgFailed ? (
                    <img
                      src={selectedNeed.imageUrl}
                      alt={selectedNeed.serviceTitle}
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#10203A] via-[#2563EB]/25 to-[#0B1628] flex items-center justify-center text-[#22D3EE]">
                      <Wrench className="w-12 h-12 opacity-75" />
                    </div>
                  )}
                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${
                      isDark
                        ? 'from-[#10203A] via-[#10203A]/30 to-transparent'
                        : 'from-white via-white/25 to-transparent'
                    }`}
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#0B1628]/90 text-[#22D3EE] border border-[#22D3EE]/30 backdrop-blur-xs">
                      {selectedNeed.badge}
                    </span>
                  </div>
                </div>

                <div className="p-6 sm:p-7 space-y-5">
                  <div className="space-y-1.5">
                    <h3
                      className={`font-heading text-2xl sm:text-3xl font-extrabold ${
                        isDark ? 'text-white' : 'text-[#0B1628]'
                      }`}
                    >
                      {selectedNeed.serviceTitle}
                    </h3>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
                      }`}
                    >
                      {selectedNeed.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selectedNeed.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-semibold ${
                          isDark
                            ? 'bg-[#0B1628]/85 border-white/10 text-[#CBD5E1]'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>

                  <div
                    className={`pt-3 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isDark ? 'border-white/10' : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <div
                        className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
                          isDark ? 'text-[#CBD5E1]/80' : 'text-slate-500'
                        }`}
                      >
                        Starting from
                      </div>
                      <div
                        className={`font-heading text-2xl font-extrabold mt-0.5 ${
                          isDark ? 'text-white' : 'text-[#0B1628]'
                        }`}
                      >
                        {selectedNeed.startingPrice}
                      </div>
                      <div
                        className={`inline-flex items-center gap-1.5 text-xs mt-1 ${
                          isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5 text-[#22D3EE]" />
                        <span>{selectedNeed.duration}</span>
                      </div>
                    </div>

                    <MagneticWrapper strength={0.15} maxPull={10} damping={0.08}>
                      <Link
                        to={selectedNeed.ctaTo}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition shadow-lg shadow-[#2563EB]/30"
                      >
                        <span>{selectedNeed.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </MagneticWrapper>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 24/7 Fuel Station Showcase + Digital Pump Visual */}
      <section
        id="fuel-station"
        className={`scroll-mt-20 border-b py-14 sm:py-16 transition-colors duration-300 ${
          isDark ? 'bg-[#081120] text-white border-white/10' : 'bg-[#F1F5F9] text-[#0B1628] border-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#22D3EE]">
                  Fuel Station
                </div>
                <h2
                  className={`font-heading text-3xl sm:text-4xl font-extrabold leading-tight ${
                    isDark ? 'text-white' : 'text-[#0B1628]'
                  }`}
                >
                  Fuel up any time, day or night.
                </h2>
                <div className="w-10 h-1 rounded-full bg-[#2563EB]" />
                <p
                  className={`text-xs sm:text-sm leading-relaxed max-w-2xl pt-1 ${
                    isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
                  }`}
                >
                  Our 24-hour station sits right beside the service bay — fill the tank when you drop your car off, check fuel quotas smoothly, or refuel on your way home.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {FUEL_FEATURES.map((feat) => (
                  <div
                    key={feat.title}
                    className={`rounded-2xl border p-4 space-y-2 transition ${
                      isDark
                        ? 'bg-[#10203A] border-white/10 hover:border-[#22D3EE]/50'
                        : 'bg-white border-slate-200 hover:border-[#2563EB]/60 shadow-2xs'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl border flex items-center justify-center ${
                        isDark ? 'bg-[#0B1628] border-white/10' : 'bg-blue-50 border-blue-100'
                      }`}
                    >
                      {feat.icon}
                    </div>
                    <div
                      className={`font-heading text-sm font-bold ${
                        isDark ? 'text-white' : 'text-[#0B1628]'
                      }`}
                    >
                      {feat.title}
                    </div>
                    <div
                      className={`text-xs leading-relaxed ${
                        isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
                      }`}
                    >
                      {feat.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="flex flex-wrap justify-center gap-2 mb-4">
                {FUEL_PRESETS.map((preset) => {
                  const active = preset.id === selectedFuel.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setFuelPresetId(preset.id)}
                      className={
                        'px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ' +
                        (active
                          ? 'bg-[#2563EB] border-[#2563EB] text-white'
                          : isDark
                          ? 'bg-[#10203A] border-white/15 text-[#CBD5E1] hover:text-white'
                          : 'bg-white border-slate-300 text-slate-700 hover:text-[#0B1628]')
                      }
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <MagneticWrapper strength={0.1} maxPull={8} damping={0.07}>
                <div className="w-64 sm:w-72 rounded-[2rem] bg-gradient-to-b from-[#2563EB] via-[#1D4ED8] to-[#0B1628] border border-white/20 p-5 shadow-2xl relative text-white">
                  <div className="text-center text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#22D3EE] mb-3">
                    FUEL 24/7
                  </div>

                  <div className="rounded-2xl bg-[#0B1628] border border-white/15 p-4 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#CBD5E1]">
                      <span>LITRES</span>
                      <span className="text-[#22D3EE]">{selectedFuel.label}</span>
                    </div>
                    <div className="font-mono text-3xl font-extrabold text-[#22D3EE] text-right tracking-tight">
                      {selectedFuel.litres}
                    </div>
                    <div className="text-[11px] font-mono text-[#CBD5E1] text-right">
                      {selectedFuel.rate}
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl bg-[#0B1628]/85 border border-white/10 p-3.5">
                    <div className="relative h-14 flex items-end justify-center overflow-hidden">
                      <div className="w-28 h-28 rounded-full border-[10px] border-t-[#22D3EE] border-r-[#2563EB] border-b-white/15 border-l-[#2563EB] translate-y-14" />
                      <div
                        className="w-1 h-11 bg-[#22D3EE] rounded-full origin-bottom transition-transform duration-300"
                        style={{ transform: `rotate(${selectedFuel.gaugeAngle}deg)` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-extrabold text-[#CBD5E1] px-2 mt-1">
                      <span>E</span>
                      <span className="w-2 h-2 rounded-full bg-[#22D3EE]" />
                      <span>F</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[11px] text-[#CBD5E1]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Fuel className="w-3.5 h-3.5 text-[#22D3EE]" />
                      <span>POS Meter Ready</span>
                    </span>
                    <Link to="/fuel/pos" className="underline font-bold text-[#22D3EE] hover:text-white">
                      Open POS &rarr;
                    </Link>
                  </div>
                </div>
              </MagneticWrapper>
            </div>
          </div>
        </div>
      </section>

      {/* Right-to-Left Sliding Vehicle Brands Bar */}
      <section
        id="brands"
        className={`scroll-mt-20 border-b py-14 sm:py-16 overflow-hidden transition-colors duration-300 ${
          isDark ? 'bg-[#0B1628] text-white border-white/10' : 'bg-white text-[#0B1628] border-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
          <div className="text-center space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#22D3EE]">
              All Makes &amp; Models
            </div>
            <h2
              className={`font-heading text-3xl sm:text-4xl font-extrabold tracking-tight ${
                isDark ? 'text-white' : 'text-[#0B1628]'
              }`}
            >
              Brands we service
            </h2>
            <p
              className={`text-xs sm:text-sm max-w-xl mx-auto ${
                isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
              }`}
            >
              Popular Japanese, Korean, and European vehicles across Sri Lankan roads — serviced with proper diagnostics and genuine parts.
            </p>
          </div>
        </div>

        <div className="mt-8 relative overflow-hidden">
          <div className="autonexa-brands-track items-stretch gap-4 px-2">
            {[0, 1].map((loopIdx) => (
              <div key={loopIdx} className="flex items-stretch gap-4 shrink-0">
                {SL_BRANDS.map((brand) => {
                  const isSelected = brand.id === selectedBrandId;
                  return (
                    <button
                      key={`${loopIdx}-${brand.id}`}
                      type="button"
                      onClick={() => setSelectedBrandId(brand.id)}
                      className={
                        'w-40 sm:w-44 rounded-2xl border px-4 py-5 flex flex-col items-center justify-center gap-2.5 text-center transition cursor-pointer shrink-0 ' +
                        (isSelected
                          ? isDark
                            ? 'bg-[#132645] border-[#2563EB] shadow-lg shadow-[#2563EB]/20'
                            : 'bg-blue-50 border-[#2563EB] shadow-sm'
                          : isDark
                          ? 'bg-[#10203A] border-white/10 hover:border-[#22D3EE]/50 hover:bg-[#132645]'
                          : 'bg-slate-50 border-slate-200 hover:border-[#2563EB]/60 hover:bg-blue-50/40')
                      }
                    >
                      <div className="h-9 flex items-center justify-center">{brand.renderLogo()}</div>
                      <span
                        className={`font-heading text-sm font-bold whitespace-nowrap ${
                          isDark ? 'text-white' : 'text-[#0B1628]'
                        }`}
                      >
                        {brand.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lanka AutoNexa Rewards Tier Cards */}
      <section
        id="rewards"
        className={`scroll-mt-20 border-b py-14 sm:py-16 transition-colors duration-300 ${
          isDark ? 'bg-[#081120] text-white border-white/10' : 'bg-[#F1F5F9] text-[#0B1628] border-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#22D3EE]">
              Lanka AutoNexa Rewards
            </div>
            <h2
              className={`font-heading text-3xl sm:text-4xl font-extrabold tracking-tight ${
                isDark ? 'text-white' : 'text-[#0B1628]'
              }`}
            >
              Service more, save more
            </h2>
            <div className="w-10 h-1 rounded-full bg-[#2563EB] mx-auto" />
            <p
              className={`text-xs sm:text-sm leading-relaxed pt-1 ${
                isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
              }`}
            >
              Earn points on every paid bill, redeem them against your next one, and climb the tiers as your lifetime points grow.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {REWARD_TIERS.map((tier) => {
              const isSelected = tier.id === selectedTierId;
              return (
                <MagneticWrapper
                  key={tier.id}
                  strength={0.08}
                  maxPull={7}
                  damping={0.07}
                  className="h-full"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedTierId(tier.id)}
                    className={
                      'w-full h-full text-left rounded-3xl border overflow-hidden flex flex-col justify-between transition cursor-pointer shadow-xl ' +
                      (isDark ? 'bg-[#10203A] text-white ' : 'bg-white text-[#0B1628] ') +
                      (isSelected
                        ? 'border-[#2563EB] ring-2 ring-[#2563EB]/40'
                        : isDark
                        ? 'border-white/10 hover:border-[#22D3EE]/40'
                        : 'border-slate-200 hover:border-slate-300')
                    }
                  >
                    <div
                      className={`h-36 w-full bg-gradient-to-br ${tier.bannerClass} p-4 flex flex-col justify-between relative overflow-hidden`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#CBD5E1]">
                        <span>MEMBER CARD</span>
                        <Star className="w-4 h-4 text-[#22D3EE]" />
                      </div>
                      <div className="font-heading text-2xl font-extrabold text-white drop-shadow-xs">
                        {tier.name}
                      </div>
                    </div>

                    <div
                      className={`p-4 text-xs leading-relaxed flex-1 flex items-start ${
                        isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
                      }`}
                    >
                      {tier.desc}
                    </div>
                  </button>
                </MagneticWrapper>
              );
            })}
          </div>

          <div className="flex justify-center pt-1">
            <MagneticWrapper strength={0.16} maxPull={11} damping={0.08}>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition shadow-lg shadow-[#2563EB]/30"
              >
                <span>Join free &amp; start earning</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </MagneticWrapper>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section
        id="capabilities"
        className={`scroll-mt-20 border-b py-14 transition-colors duration-300 ${
          isDark ? 'bg-[#0B1628] text-white border-white/10' : 'bg-white text-[#0B1628] border-slate-200'
        }`}
      >
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CAPABILITIES.map((cap) => (
              <MagneticWrapper
                key={cap.title}
                strength={0.07}
                maxPull={6}
                damping={0.07}
                className="h-full"
              >
                <div
                  className={`rounded-3xl border p-5 h-full flex items-start gap-3.5 transition ${
                    isDark
                      ? 'bg-[#10203A] border-white/15 hover:border-[#22D3EE]/50 shadow-xl'
                      : 'bg-slate-50 border-slate-200 hover:border-[#2563EB]/60 shadow-2xs'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      isDark
                        ? 'bg-[#0B1628] border-white/10'
                        : 'bg-[#EFF6FF] border-blue-100'
                    }`}
                  >
                    {cap.icon}
                  </div>
                  <div className="space-y-1">
                    <h3
                      className={`font-heading text-sm font-bold ${
                        isDark ? 'text-white' : 'text-[#0B1628]'
                      }`}
                    >
                      {cap.title}
                    </h3>
                    <p
                      className={`text-xs leading-relaxed ${
                        isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
                      }`}
                    >
                      {cap.desc}
                    </p>
                  </div>
                </div>
              </MagneticWrapper>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Workflow Showcase */}
      <section
        id="workflows"
        className={`scroll-mt-20 border-b py-14 sm:py-16 transition-colors duration-300 ${
          isDark ? 'bg-[#081120] text-white border-white/10' : 'bg-[#F1F5F9] text-[#0B1628] border-slate-200'
        }`}
      >
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#22D3EE]">
                Interactive Workflows
              </div>
              <h2
                className={`font-heading text-2xl sm:text-3xl font-extrabold mt-1 ${
                  isDark ? 'text-white' : 'text-[#0B1628]'
                }`}
              >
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
                          : isDark
                          ? 'bg-[#10203A] text-[#CBD5E1] border-white/15 hover:border-[#22D3EE]/50 hover:text-white'
                          : 'bg-white text-[#0B1628] border-slate-300 hover:border-[#2563EB] hover:text-[#2563EB]')
                      }
                    >
                      {item.badge}
                    </button>
                  </MagneticWrapper>
                );
              })}
            </div>
          </div>

          <div
            className={`rounded-3xl border p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-2xl ${
              isDark ? 'bg-[#10203A] border-white/15' : 'bg-white border-slate-200'
            }`}
          >
            <div className="lg:col-span-7 space-y-4">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${
                  isDark
                    ? 'bg-[#0B1628] border-[#22D3EE]/30 text-[#CBD5E1]'
                    : 'bg-[#EFF6FF] border-blue-200 text-[#0B1628]'
                }`}
              >
                {currentHighlight.icon}
                <span>{currentHighlight.badge}</span>
              </div>

              <h3
                className={`font-heading text-2xl font-extrabold ${
                  isDark ? 'text-white' : 'text-[#0B1628]'
                }`}
              >
                {currentHighlight.title}
              </h3>

              <p
                className={`text-sm sm:text-base leading-relaxed ${
                  isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
                }`}
              >
                {currentHighlight.description}
              </p>

              <ul className="space-y-2.5 pt-1">
                {currentHighlight.points.map((pt) => (
                  <li
                    key={pt}
                    className={`flex items-center gap-2.5 text-sm ${
                      isDark ? 'text-[#CBD5E1]' : 'text-slate-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#22D3EE] shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 inline-block">
                <MagneticWrapper strength={0.14} maxPull={9} damping={0.08}>
                  <Link
                    to={currentHighlight.ctaTo}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition shadow-lg shadow-[#2563EB]/25"
                  >
                    <span>{currentHighlight.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </MagneticWrapper>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#0B1628] text-white p-6 space-y-4 shadow-lg border border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                  Live Pipeline
                </span>
                <span className="text-[11px] font-semibold text-[#CBD5E1]">3-Step Flow</span>
              </div>

              <div className="space-y-2.5">
                {currentHighlight.flowSteps.map((step, idx) => (
                  <div
                    key={step}
                    className="rounded-xl bg-[#10203A] border border-white/10 px-4 py-3 flex items-center gap-3"
                  >
                    <span className="w-6 h-6 rounded-lg bg-[#2563EB] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-white">{step}</span>
                  </div>
                ))}
              </div>

              <p className="text-xs text-[#CBD5E1] leading-relaxed pt-1">
                End-to-end traceability across every shift, service bay, and invoice with role-secured access.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities & Modules */}
      <section
        id="modules"
        className={`scroll-mt-20 py-14 sm:py-16 transition-colors duration-300 ${
          isDark ? 'bg-[#0B1628] text-white' : 'bg-white text-[#0B1628]'
        }`}
      >
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-8 space-y-6">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#22D3EE]">
              System Modules
            </div>
            <h2
              className={`font-heading text-2xl sm:text-3xl font-extrabold mt-1 ${
                isDark ? 'text-white' : 'text-[#0B1628]'
              }`}
            >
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
                  className={`rounded-3xl border p-5 h-full flex flex-col justify-between gap-4 transition group ${
                    isDark
                      ? 'bg-[#10203A] border-white/15 hover:border-[#2563EB] shadow-xl'
                      : 'bg-slate-50 border-slate-200 hover:border-[#2563EB] hover:bg-white shadow-2xs'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center transition ${
                        isDark
                          ? 'bg-[#0B1628] border-white/10 group-hover:bg-[#2563EB] group-hover:text-white'
                          : 'bg-[#EFF6FF] border-blue-100 group-hover:bg-[#2563EB] group-hover:text-white'
                      }`}
                    >
                      {mod.icon}
                    </div>
                    <h3
                      className={`font-heading text-base font-bold transition ${
                        isDark
                          ? 'text-white group-hover:text-[#22D3EE]'
                          : 'text-[#0B1628] group-hover:text-[#2563EB]'
                      }`}
                    >
                      {mod.title}
                    </h3>
                    <p
                      className={`text-xs leading-relaxed ${
                        isDark ? 'text-[#CBD5E1]' : 'text-slate-600'
                      }`}
                    >
                      {mod.desc}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE]">
                    <span>Open Module</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </MagneticWrapper>
            ))}
          </div>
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
            className="group flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-[#0B1628] hover:bg-[#2563EB] text-white border border-[#22D3EE]/30 shadow-xl shadow-[#0B1628]/40 transition-colors"
          >
            <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-[#2563EB] group-hover:bg-[#22D3EE] group-hover:text-[#0B1628] text-white shrink-0 transition-colors">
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