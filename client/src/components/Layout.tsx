import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Boxes,
  Building2,
  ClipboardList,
  ExternalLink,
  FileText,
  Globe,
  LayoutDashboard,
  Menu,
  PackagePlus,
  Pill,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import { formatDateTime } from '../lib/format';
import type { StaffRole } from '../../../shared/types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profiles, activeProfile, staffRole, roles, selectProfile, selectRole, resetAllDemoData } =
    useDemo();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/pos', label: 'POS Billing', icon: ShoppingCart },
    { to: '/admin/sales', label: 'Sales & Returns', icon: FileText },
    { to: '/admin/medicines', label: 'Medicines', icon: Pill },
    { to: '/admin/inventory', label: 'Inventory & Batches', icon: Boxes },
    { to: '/admin/purchases', label: 'Purchases', icon: PackagePlus },
    { to: '/admin/suppliers', label: 'Suppliers', icon: Truck },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/admin/website-builder', label: 'Website Builder', icon: Globe },
    { to: '/admin/qr-code', label: 'QR Code & Poster', icon: QrCode },
    { to: '/admin/roles', label: 'Staff Roles', icon: ShieldCheck },
  ];

  const handleReset = async () => {
    setResetting(true);
    try {
      await resetAllDemoData();
      window.location.reload();
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-sm font-extrabold text-white shadow-xs">
              {activeProfile?.logoText || 'HB'}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 leading-tight">
                {activeProfile?.name || 'HillsBuzz Pharmacy'}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                HillsBuzz Showcase
              </div>
            </div>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
                    isActive
                      ? 'bg-emerald-50 font-semibold text-emerald-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3 space-y-2">
          {activeProfile && (
            <Link
              to={`/store/${activeProfile.slug}`}
              target="_blank"
              className="flex items-center justify-between rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition"
            >
              <span>Open Public Website</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
          <button
            onClick={handleReset}
            disabled={resetting}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${resetting ? 'animate-spin' : ''}`} />
            {resetting ? 'Resetting...' : 'Reset Demo Data'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-xs lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 border border-emerald-200/60">
              <Activity className="h-3.5 w-3.5 animate-pulse" />
              <span>Website Sync Active</span>
              <span className="text-emerald-500">•</span>
              <span className="text-[11px] text-emerald-600">
                {activeProfile ? formatDateTime(activeProfile.lastSyncedAt) : 'Live'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Demo Profile Switcher */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1">
              <Building2 className="h-3.5 w-3.5 text-emerald-600" />
              <select
                aria-label="Select Demo Pharmacy Profile"
                value={activeProfile?.id || ''}
                onChange={(e) => {
                  selectProfile(e.target.value);
                  navigate('/admin');
                }}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.city})
                  </option>
                ))}
              </select>
            </div>

            {/* Staff Role Switcher */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
              <select
                aria-label="Select Staff Role"
                value={staffRole}
                onChange={(e) => selectRole(e.target.value as StaffRole)}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
              >
                {roles.map((r) => (
                  <option key={r.role} value={r.role}>
                    Role: {r.role}
                  </option>
                ))}
              </select>
            </div>

            <Link
              to="/"
              className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Demo Hub
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
};
