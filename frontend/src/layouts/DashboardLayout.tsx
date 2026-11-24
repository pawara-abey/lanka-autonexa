import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  CarFront,
  CreditCard,
  Fuel,
  HeadphonesIcon,
  LayoutDashboard,
  LogIn,
  Menu,
  Package,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Footer } from '../components/Footer';
import type { UserRole } from '../types/auth';

interface DashboardLayoutProps {
  title: string;
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Command Center',
    to: '/admin/dashboard',
    icon: <LayoutDashboard className="w-4 h-4" />,
    roles: ['ADMIN'],
  },
  {
    label: 'Fuel POS',
    to: '/fuel/dashboard',
    icon: <Fuel className="w-4 h-4" />,
    roles: ['FUEL_ATTENDANT', 'ADMIN'],
  },
  {
    label: 'Service Booking',
    to: '/customer/dashboard',
    icon: <CarFront className="w-4 h-4" />,
    roles: ['CUSTOMER', 'ADMIN'],
  },
  {
    label: 'Technician',
    to: '/technician/dashboard',
    icon: <Wrench className="w-4 h-4" />,
    roles: ['SERVICE_TECHNICIAN', 'ADMIN'],
  },
  {
    label: 'Inventory',
    to: '/inventory/dashboard',
    icon: <Package className="w-4 h-4" />,
    roles: ['SERVICE_TECHNICIAN', 'ACCOUNTS_OFFICER', 'ADMIN'],
  },
  {
    label: 'Billing',
    to: '/accounts/dashboard',
    icon: <CreditCard className="w-4 h-4" />,
    roles: ['ACCOUNTS_OFFICER', 'ADMIN'],
  },
  {
    label: 'CRM',
    to: '/crm/dashboard',
    icon: <HeadphonesIcon className="w-4 h-4" />,
    roles: ['CUSTOMER_RELATIONS_OFFICER', 'ADMIN'],
  },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ title, children }) => {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => (user ? item.roles.includes(user.role) : false));

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#0B192C] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white font-heading font-extrabold text-sm flex items-center justify-center shadow-sm shadow-[#2563EB]/30 transition group-hover:bg-[#1D4ED8]">
                LA
              </div>
              <div className="leading-tight">
                <div className="font-heading text-sm font-extrabold tracking-wide text-white">
                  LANKA AUTONEXA
                </div>
                <div className="text-[10px] text-[#93C5FD] font-medium hidden sm:block">
                  Fuel &amp; Service Platform
                </div>
              </div>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 flex-wrap">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                'px-2.5 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ' +
                (isActive
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-300 hover:bg-[#13294B] hover:text-white')
              }
            >
              Home
            </NavLink>
            {visibleNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ' +
                  (isActive
                    ? 'bg-[#2563EB] text-white shadow-xs shadow-[#2563EB]/25'
                    : 'text-slate-300 hover:bg-[#13294B] hover:text-white')
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right Role Badge + Login Button + Mobile Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            {user?.role && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#13294B] text-[#93C5FD] border border-white/10">
                <ShieldCheck className="w-3.5 h-3.5 text-[#60A5FA]" />
                {user.role}
              </span>
            )}
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition shadow-xs"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded-xl bg-[#13294B] hover:bg-[#2563EB] text-white border border-white/10 transition cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0B192C] border-t border-white/10 px-4 py-3 space-y-1">
            <NavLink
              to="/"
              end
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                'block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ' +
                (isActive
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-300 hover:bg-[#13294B] hover:text-white')
              }
            >
              Home
            </NavLink>
            {visibleNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  'flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ' +
                  (isActive
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-300 hover:bg-[#13294B] hover:text-white')
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        )}
      </header>

      {/* Page Sub-Header */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="font-heading text-lg sm:text-xl font-extrabold text-[#0B192C]">
              {title}
            </h1>
            <p className="text-xs text-[#475569]">
              Integrated Fuel Dispensing, Service Bay &amp; Spare Parts Operations
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      <Footer />
    </div>
  );
};