import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Globe,
  Layers,
  MapPin,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';

export const DemoSelector: React.FC = () => {
  const { profiles, selectProfile, loading } = useDemo();
  const navigate = useNavigate();

  const openAdmin = (profileId: string) => {
    selectProfile(profileId);
    navigate('/admin');
  };

  const openPos = (profileId: string) => {
    selectProfile(profileId);
    navigate('/admin/pos');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-white to-slate-50">
      {/* Top Navbar */}
      <header className="border-b border-emerald-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-base font-extrabold text-white shadow-sm">
              HB
            </div>
            <div>
              <div className="font-display text-base font-bold text-slate-900">
                HillsBuzz Private Limited
              </div>
              <div className="text-xs font-medium text-emerald-700">
                Pharmacy Website + Billing + Inventory Showcase
              </div>
            </div>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            Client Presentation Demo • Fictional Data
          </span>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 pt-12 pb-10 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-800">
          <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
          One Centralized Inventory = POS Billing + Batch Stock + Public Website
        </div>
        <h1 className="font-display mx-auto mt-5 max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Complete Pharmacy Management &amp;{' '}
          <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Live Connected Website
          </span>{' '}
          Showcase
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">
          Demonstrating how HillsBuzz builds customized digital medical store platforms. Sell a medicine at the POS
          counter or record a supplier purchase—stock and public website availability synchronize automatically in
          real time.
        </p>

        {/* Value Pillars */}
        <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3 text-left">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShoppingCart className="h-4 w-4 text-emerald-600" />
              Fast GST POS Billing
            </div>
            <p className="mt-1 text-xs text-slate-600">
              FEFO batch selection, CGST/SGST split, UPI QR, A4 &amp; 80mm/58mm thermal receipts, sales returns.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <RefreshCw className="h-4 w-4 text-teal-600" />
              Automatic Stock Sync
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Zero manual website updates. Every bill and purchase updates batch ledger and online stock status.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Globe className="h-4 w-4 text-emerald-600" />
              Custom Branded Website
            </div>
            <p className="mt-1 text-xs text-slate-600">
              3 selectable themes, live medicine search, pharmacist profile, drug licence disclosure &amp; QR poster.
            </p>
          </div>
        </div>
      </section>

      {/* 4 Isolated Demo Profiles */}
      <section className="mx-auto max-w-7xl px-6 pb-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Choose What to Demonstrate to Your Client
            </h2>
            <p className="text-sm text-slate-600">
              Present the <strong>Standard Generic Website</strong> and the <strong>Billing &amp; Inventory Software</strong>{' '}
              independently—or demonstrate both working together when a client wants the complete bundle.
            </p>
          </div>
        </div>

        {!loading &&
          profiles
            .filter((p) => p.id === 'prof_standard')
            .map((p) => (
              <div key={p.id} className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Demo 1: Standalone Generic Website */}
                <div className="flex flex-col justify-between rounded-3xl border-2 border-emerald-200 bg-white p-6 shadow-sm">
                  <div>
                    <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Demo 1 • Standard Pharmacy Website
                    </span>
                    <h3 className="font-display mt-3 text-2xl font-extrabold text-slate-900">
                      Generic Pharmacy Website Template
                    </h3>
                    <p className="mt-2 text-sm text-slate-600">
                      A clean, non-branded website (<strong>"{p.name}"</strong>) not tied to any single shop. Show
                      any medical store how their website will look—and customize it for them once they sign up.
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={`/store/${p.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                    >
                      <Globe className="h-4 w-4" />
                      Open Generic Pharmacy Website
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                {/* Demo 2: Standalone Billing, Sales & Inventory Software */}
                <div className="flex flex-col justify-between rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm">
                  <div>
                    <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-800">
                      Demo 2 • Billing, Sales &amp; Inventory Software
                    </span>
                    <h3 className="font-display mt-3 text-2xl font-extrabold text-slate-900">
                      POS Billing &amp; Stock Management
                    </h3>
                    <p className="mt-2 text-sm text-slate-600">
                      Demonstrate GST billing, batch/expiry tracking, sales reports, and automatic stock sync. Can be
                      offered standalone or connected to a client's website.
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => openPos(p.id)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Open POS Billing Counter
                    </button>
                    <button
                      onClick={() => openAdmin(p.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-800 hover:bg-slate-100"
                    >
                      Admin &amp; Reports
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

        <div className="mb-5">
          <h2 className="font-display text-xl font-bold text-slate-900">
            4 Customized Medical Store Examples (Isolated Demos)
          </h2>
          <p className="text-xs text-slate-600">
            Demonstrates how the same generic platform is customized with different store names, themes, and catalogues.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {profiles
              .filter((p) => p.id !== 'prof_standard')
              .map((p) => (
              <div
                key={p.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-extrabold text-white shadow-xs"
                        style={{ backgroundColor: p.accentColor }}
                      >
                        {p.logoText}
                      </div>
                      <div>
                        <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          {p.slug === 'nizamgarh-care'
                            ? 'Design 1: Heritage Family Editorial'
                            : p.slug === 'metroplus-chemists'
                              ? 'Design 2: Urban Express Cyan + Scooter'
                              : p.slug === 'aarogya-wellness'
                                ? 'Design 3: Botanical Wellness + Mascot'
                                : 'Design 4: 24/7 Clinical Emergency Hub'}
                        </span>
                        <h3 className="font-display mt-1 text-lg font-bold text-slate-900">{p.name}</h3>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-slate-600">{p.tagline}</p>

                  <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 sm:grid-cols-2">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        {p.city}, {p.state}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{p.pharmacistName}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                      <span>GSTIN: {p.gstin}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>{p.showExactStockPublic ? 'Shows Exact Qty' : 'Shows Stock Status'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    onClick={() => openAdmin(p.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                  >
                    Admin Dashboard
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => openPos(p.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    POS Counter
                  </button>
                  <a
                    href={`/store/${p.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    Public Website
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
