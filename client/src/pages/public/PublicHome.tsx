import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FileCheck2,
  FileText,
  Pill,
  Plus,
  Search,
  Sparkles,
  Stethoscope,
  Truck,
} from 'lucide-react';
import type { PublicMedicineItem } from '../../../../shared/types';
import { formatDateTime, formatINR } from '../../lib/format';
import { API_BASE } from '../../lib/api';
import { PublicShell } from './PublicShell';

export const PublicHome: React.FC<{ defaultSlug?: string; basePath?: string }> = ({ defaultSlug, basePath }) => {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || defaultSlug || 'standard-pharmacy';
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [medicines, setMedicines] = useState<PublicMedicineItem[]>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState('');

  useEffect(() => {
    if (!slug) return;
    fetch(`${API_BASE}/api/public/${slug}/medicines`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json) {
          setMedicines(json.items || []);
          setLastSyncedAt(json.lastSyncedAt || '');
        }
      });
  }, [slug]);

  const base = basePath !== undefined ? basePath : `/store/${slug}`;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`${base}/products${search ? `?search=${encodeURIComponent(search)}` : ''}`);
  };

  return (
    <PublicShell defaultSlug={defaultSlug} basePath={basePath}>
      {({ profile, categories }) => {
        const infoUrl = `${window.location.origin}/store/${profile.slug}/info`;
        return (
          <div>
            {/* Hero Section inspired by reference photo */}
            <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/70 via-white to-teal-50/30 pt-10 pb-14">
              <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="mx-auto max-w-4xl text-center">
                  <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-slate-900 sm:text-5xl leading-[1.15]">
                    Your Health, Our Priority —{' '}
                    <span className="text-emerald-600">Online Pharmacy</span> Made Simple
                  </h1>
                  <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-slate-600">{profile.about}</p>
                </div>

                {/* Central Capsule Visual + Floating Pills + Search */}
                <div className="relative mx-auto mt-8 max-w-5xl">
                  <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                    <div className="hidden lg:flex lg:col-span-3 flex-col items-end gap-5">
                      <Link
                        to={`/store/${profile.slug}/services`}
                        className="inline-flex items-center gap-2.5 rounded-full border border-amber-200/80 bg-amber-50/90 px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:shadow-md transition"
                      >
                        <span>Pharmacist Advice</span>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-white">
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                      <Link
                        to={`/store/${profile.slug}/products`}
                        className="mr-4 inline-flex items-center gap-2.5 rounded-full border border-amber-200/80 bg-amber-50/90 px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:shadow-md transition"
                      >
                        <span>Wellness Products</span>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-white">
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    </div>

                    <div className="lg:col-span-6 flex flex-col items-center">
                      <div className="relative flex h-44 w-44 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400/30 via-emerald-100 to-teal-200/60 shadow-inner">
                        <div className="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-600/25">
                          <Pill className="h-14 w-14 -rotate-12" />
                        </div>
                      </div>

                      <form
                        onSubmit={handleSearch}
                        className="mt-[-22px] z-10 flex w-full max-w-xl items-center rounded-full border border-slate-200 bg-white p-1.5 shadow-xl shadow-emerald-900/10"
                      >
                        <Search className="ml-3.5 h-4 w-4 text-slate-400 shrink-0" />
                        <input
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search medicine name, salt, or brand..."
                          className="w-full px-3 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="shrink-0 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
                        >
                          Check Stock →
                        </button>
                      </form>
                    </div>

                    <div className="hidden lg:flex lg:col-span-3 flex-col items-start gap-5">
                      <Link
                        to={`/store/${profile.slug}/products`}
                        className="inline-flex items-center gap-2.5 rounded-full border border-amber-200/80 bg-amber-50/90 px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:shadow-md transition"
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-white">
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                        <span>Health Supplements</span>
                      </Link>
                      <Link
                        to={`/store/${profile.slug}/services`}
                        className="ml-4 inline-flex items-center gap-2.5 rounded-full border border-amber-200/80 bg-amber-50/90 px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:shadow-md transition"
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-white">
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                        <span>Home Delivery</span>
                      </Link>
                    </div>
                  </div>

                  {/* Bottom Stat Cards */}
                  <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                        <span>Live Store Availability</span>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          LIVE
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full w-full rounded-full bg-gradient-to-r from-lime-400 to-emerald-600" />
                      </div>
                      <div className="mt-1.5 text-[11px] text-slate-500">
                        Updated: {formatDateTime(lastSyncedAt || profile.lastSyncedAt)}
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 text-center">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        100% Genuine &amp; Batch Verified
                      </div>
                      <div className="mt-1 text-[11px] text-slate-600">{profile.businessHours}</div>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                        <span>Customer Satisfaction</span>
                        <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          98%
                        </span>
                      </div>
                      <div className="mt-2 flex items-end gap-1.5 h-6">
                        {[40, 55, 65, 80, 95].map((h, i) => (
                          <div key={i} className="flex-1 rounded-t bg-amber-300/80" style={{ height: `${h}%` }} />
                        ))}
                      </div>
                      <div className="mt-1.5 text-[11px] text-slate-500">Trusted neighborhood care &amp; guidance</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Healthcare Categories */}
            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900">Browse by Category</h2>
                <Link
                  to={`/store/${profile.slug}/products`}
                  className="text-xs font-bold text-emerald-700 hover:underline"
                >
                  All Products →
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {categories.map((c) => (
                  <Link
                    key={c.category}
                    to={`/store/${profile.slug}/products?category=${encodeURIComponent(c.category)}`}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50 transition"
                  >
                    {c.category} ({c.count})
                  </Link>
                ))}
              </div>
            </section>

            {/* Featured Medicines Preview */}
            <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Popular Medicines &amp; Wellness
                  </h2>
                  <p className="text-xs text-slate-500">Real-time store stock availability</p>
                </div>
                <Link
                  to={`/store/${profile.slug}/products`}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  View Full Catalogue ({medicines.length}) <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {medicines.slice(0, 6).map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-200 hover:shadow-md transition"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          {m.category}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            m.stockStatus === 'In Stock'
                              ? 'bg-emerald-50 text-emerald-700'
                              : m.stockStatus === 'Low Stock'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {m.stockStatus}
                          {m.availableQty !== undefined ? ` (${m.availableQty})` : ''}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-slate-900">{m.name}</h3>
                      <p className="text-xs font-medium text-emerald-700">
                        {m.genericName} • {m.brand}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{m.composition}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <div className="text-sm font-bold text-slate-900">
                        {m.mrp ? `MRP ${formatINR(m.mrp)}` : 'Check at store'}
                      </div>
                      {m.prescriptionRequired ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                          <FileText className="h-3 w-3" /> Rx Required
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                          <Pill className="h-3 w-3" /> OTC
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Services Highlight Strip */}
            <section className="border-t border-slate-100 bg-slate-50 py-12">
              <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <h2 className="font-display text-xl font-bold text-slate-900">Our Pharmacy Services</h2>
                  <Link
                    to={`/store/${profile.slug}/services`}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    Explore All Services →
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <FileCheck2 className="h-6 w-6 text-emerald-600" />
                    <h3 className="mt-3 text-sm font-bold text-slate-900">Prescription Dispensing</h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Accurate dispensing supervised by our registered pharmacist with dosage guidance.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <Truck className="h-6 w-6 text-teal-600" />
                    <h3 className="mt-3 text-sm font-bold text-slate-900">Local Doorstep Delivery</h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Same-day delivery for local orders and monthly chronic care refills.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <Stethoscope className="h-6 w-6 text-emerald-600" />
                    <h3 className="mt-3 text-sm font-bold text-slate-900">Pharmacist Consultation</h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Direct advice on medication timing, interactions, and wellness supplements.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Pharmacist + QR Card */}
            <section className="py-12">
              <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2 flex flex-col justify-between">
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                      <Stethoscope className="h-7 w-7" />
                    </div>
                    <div className="flex-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        <Award className="h-3 w-3" /> Registered Pharmacist
                      </span>
                      <h3 className="font-display mt-1.5 text-xl font-bold text-slate-900">
                        {profile.pharmacistName}
                      </h3>
                      <p className="text-xs font-semibold text-slate-600">
                        Reg. No: {profile.pharmacistRegNo} • {profile.pharmacistQualification}
                      </p>
                      <p className="mt-2.5 text-sm text-slate-600">{profile.pharmacistBio}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3 pt-4 border-t border-slate-100">
                    <Link
                      to={`/store/${profile.slug}/about`}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      About Our Pharmacy
                    </Link>
                    <Link
                      to={`/store/${profile.slug}/contact`}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Contact &amp; Directions
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
                  <div>
                    <div className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                      <Sparkles className="h-3.5 w-3.5" /> Scan Store Info QR
                    </div>
                    <h3 className="font-display mt-2 text-lg font-bold text-slate-900">
                      Verify Licence &amp; Pharmacist
                    </h3>
                  </div>
                  <div className="my-4 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
                    <QRCodeSVG value={infoUrl} size={130} />
                  </div>
                  <Link
                    to={`/store/${profile.slug}/info`}
                    className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Open Licence &amp; QR Poster
                  </Link>
                </div>
              </div>
            </section>
          </div>
        );
      }}
    </PublicShell>
  );
};
