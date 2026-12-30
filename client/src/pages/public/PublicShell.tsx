import React, { useEffect, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { Clock, MapPin, Menu, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';
import type { PharmacyProfile } from '../../../../shared/types';
import { apiFetch } from '../../lib/api';

export interface PublicProfileBundle {
  profile: Omit<PharmacyProfile, 'upiVpa'>;
  categories: { category: string; count: number }[];
}

export const PublicShell: React.FC<{
  defaultSlug?: string;
  basePath?: string;
  children: (bundle: PublicProfileBundle) => React.ReactNode;
}> = ({ defaultSlug, basePath, children }) => {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || defaultSlug || 'standard-pharmacy';
  const [bundle, setBundle] = useState<PublicProfileBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    apiFetch<PublicProfileBundle>(`/public/${slug}`)
      .then((json) => setBundle(json))
      .catch(() => setBundle(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  if (!bundle) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Pharmacy Website Not Found</h1>
        <Link to="/" className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
          Return to Demo Hub
        </Link>
      </div>
    );
  }

  const { profile } = bundle;
  const base = basePath !== undefined ? basePath : `/store/${profile.slug}`;
  const navLinks = [
    { to: base || '/', label: 'Home', end: true },
    { to: `${base}/about`, label: 'About Us' },
    { to: `${base}/services`, label: 'Services' },
    { to: `${base}/products`, label: 'Products' },
    { to: `${base}/contact`, label: 'Contact' },
    { to: `${base}/info`, label: 'Licence & QR' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 py-3">
          <Link to={base} className="flex min-w-0 flex-1 lg:flex-none items-center gap-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white shadow-xs"
              style={{ backgroundColor: profile.accentColor }}
            >
              {profile.logoText}
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                {profile.name}
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {profile.city}, {profile.state}
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-50/90 p-1 text-xs font-medium text-slate-600 lg:flex">
            {navLinks.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-1.5 whitespace-nowrap transition ${
                    isActive
                      ? 'bg-white font-semibold text-emerald-700 shadow-xs'
                      : 'hover:text-slate-900'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href={`https://wa.me/${profile.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 sm:px-4 py-2 text-[11px] sm:text-xs font-bold text-slate-900 shadow-xs hover:bg-amber-500 transition whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Order / Enquire</span>
              <span className="sm:hidden">Enquire</span>
            </a>
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle navigation menu"
              className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenu && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
            <div className="flex flex-col space-y-1">
              {navLinks.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  onClick={() => setMobileMenu(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-2 text-xs font-semibold ${
                      isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children(bundle)}</main>

      {/* Rich Commercial Pharmacy Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 pt-12 pb-8 text-xs text-slate-600">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                style={{ backgroundColor: profile.accentColor }}
              >
                {profile.logoText}
              </div>
              <span className="font-display text-base font-bold text-slate-900">{profile.name}</span>
            </div>
            <p className="mt-3 max-w-md text-slate-600 leading-relaxed">{profile.about}</p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Licensed Retail Pharmacy • DL: {profile.drugLicenceNo}
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-3">Quick Links</h4>
            <ul className="space-y-2">
              {navLinks.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="hover:text-emerald-700 hover:underline">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-3">Store Contact</h4>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>
                  {profile.address}, {profile.city} - {profile.pincode}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>{profile.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>{profile.businessHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-slate-200 px-4 pt-6 text-center text-[11px] text-slate-500 sm:px-6">
          © {new Date().getFullYear()} {profile.name}. All prescription medicines (Schedule H / H1) are dispensed
          strictly against valid medical prescriptions under supervision of a registered pharmacist.
        </div>
      </footer>
    </div>
  );
};
