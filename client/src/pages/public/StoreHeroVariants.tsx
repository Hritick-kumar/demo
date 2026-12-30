import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Clock,
  HeartPulse,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Snowflake,
  Stethoscope,
  Sun,
  Truck,
} from 'lucide-react';
import type { PharmacyProfile } from '../../../../shared/types';
import {
  AnimatedHeartbeatBar,
  CartoonCapsuleMascot,
  CartoonDeliveryIllustration,
} from '../../components/HealthcareAnimations';

interface VariantHeroProps {
  profile: Omit<PharmacyProfile, 'upiVpa'>;
  base: string;
  search: string;
  setSearch: (v: string) => void;
  onSearch: (e: React.FormEvent) => void;
}

export const StoreHeroVariants: React.FC<VariantHeroProps> = ({
  profile,
  base,
  search,
  setSearch,
  onSearch,
}) => {
  // 1. Nizamgarh Care — Classic Heritage Family Care (Warm Cream & Emerald Editorial)
  if (profile.slug === 'nizamgarh-care') {
    return (
      <section className="relative overflow-hidden bg-gradient-to-b from-amber-50/80 via-white to-emerald-50/40 pt-10 pb-12 border-b border-amber-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100/70 px-4 py-1 text-[11px] font-bold text-amber-900">
              <HeartPulse className="h-3.5 w-3.5 text-emerald-700" />
              Serving {profile.city} Families Since Years • {profile.businessHours}
            </span>
            <h1 className="font-display mt-4 text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
              Your Neighborhood <span className="text-emerald-700">Family Medical Store</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600">{profile.about}</p>

            <form
              onSubmit={onSearch}
              className="mx-auto mt-6 flex max-w-xl items-center rounded-2xl border-2 border-emerald-200 bg-white p-1.5 shadow-lg"
            >
              <Search className="ml-3 h-4 w-4 text-emerald-600 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search medicine availability at Nizamgarh Care..."
                className="w-full px-3 py-2 text-xs sm:text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
              >
                Search Stock
              </button>
            </form>
          </div>

          {/* 3-Step Horizontal Animated Family Care Strip */}
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="animate-float-slow rounded-2xl border border-amber-200/70 bg-white p-5 shadow-xs">
              <div className="text-xs font-extrabold uppercase text-amber-700">Step 01 • Check Online</div>
              <div className="mt-1 text-base font-bold text-slate-900">Verify Live Stock</div>
              <p className="mt-1 text-xs text-slate-600">Check if your prescribed medicine is in stock before visiting.</p>
            </div>
            <div className="animate-float-delayed rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-extrabold uppercase text-emerald-700">Step 02 • Pharmacist Care</div>
              <div className="mt-1 text-base font-bold text-slate-900">{profile.pharmacistName}</div>
              <p className="mt-1 text-xs text-slate-600">Personal dosage guidance and Schedule H/H1 verification.</p>
            </div>
            <div className="animate-float-slow rounded-2xl border border-amber-200/70 bg-white p-5 shadow-xs">
              <div className="text-xs font-extrabold uppercase text-teal-700">Step 03 • Fast Pickup</div>
              <div className="mt-1 text-base font-bold text-slate-900">Main Market, {profile.city}</div>
              <p className="mt-1 text-xs text-slate-600">Call {profile.phone} to keep your bill ready at the counter.</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 2. MetroPlus Chemists — Modern Urban Express (Deep Navy-Cyan & Delivery Scooter Animation)
  if (profile.slug === 'metroplus-chemists') {
    return (
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-cyan-950 to-teal-950 pt-10 pb-12 text-white">
        <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-[11px] font-bold text-cyan-300">
                <Truck className="h-3.5 w-3.5" />
                EXPRESS URBAN PHARMACY • {profile.city.toUpperCase()}
              </div>
              <h1 className="font-display mt-4 text-3xl sm:text-5xl font-extrabold leading-tight">
                Fast-Track Medicines &amp;{' '}
                <span className="text-cyan-300">Express Delivery</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm text-slate-300">{profile.about}</p>

              <form
                onSubmit={onSearch}
                className="mt-6 flex max-w-xl items-center rounded-2xl border border-cyan-400/30 bg-white/10 p-1.5 backdrop-blur-md"
              >
                <Search className="ml-3 h-4 w-4 text-cyan-300 shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search exact stock quantity at MetroPlus..."
                  className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-300/70 focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-cyan-300"
                >
                  Check Qty →
                </button>
              </form>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-cyan-400/20 bg-white/5 p-6 backdrop-blur-md text-center space-y-4">
                <div className="flex justify-center">
                  <CartoonDeliveryIllustration />
                </div>
                <div className="text-lg font-bold text-white">20-Min Gomti Nagar Express</div>
                <p className="text-xs text-cyan-100/80">
                  Real-time exact unit counts displayed online. Order on WhatsApp for instant dispatch.
                </p>
                <div className="flex justify-center">
                  <AnimatedHeartbeatBar />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 3. Aarogya Wellness — Holistic Botanical & Family Wellness (Lime, Sage & Mascot)
  if (profile.slug === 'aarogya-wellness') {
    return (
      <section className="relative overflow-hidden bg-gradient-to-br from-lime-50 via-white to-amber-50/70 pt-10 pb-12 border-b border-lime-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-100 px-3.5 py-1 text-[11px] font-bold text-emerald-800">
                <Sun className="h-3.5 w-3.5 text-amber-600" />
                HOLISTIC FAMILY WELLNESS • {profile.city.toUpperCase()}
              </span>
              <h1 className="font-display mt-4 text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
                Nurturing Family Health,{' '}
                <span className="text-emerald-700">Nutrition &amp; Daily Care</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm text-slate-600">{profile.about}</p>

              <form
                onSubmit={onSearch}
                className="mt-6 flex max-w-xl items-center rounded-full border border-lime-300 bg-white p-1.5 shadow-md"
              >
                <Search className="ml-3.5 h-4 w-4 text-emerald-600 shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search vitamins, pediatric care, or medicines..."
                  className="w-full px-3 py-2 text-xs sm:text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  Explore →
                </button>
              </form>
            </div>

            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative rounded-3xl border border-lime-200 bg-white p-6 shadow-lg text-center max-w-sm w-full">
                <div className="flex justify-center">
                  <CartoonCapsuleMascot />
                </div>
                <h3 className="font-display mt-2 text-lg font-bold text-slate-900">
                  Maternal, Pediatric &amp; Vitamin Care
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Guided by {profile.pharmacistName} at Malviya Nagar, {profile.city}.
                </p>
                <Link
                  to={`${base}/services`}
                  className="mt-4 inline-flex items-center gap-1 rounded-full bg-amber-400 px-5 py-2 text-xs font-bold text-slate-900 hover:bg-amber-500"
                >
                  View Wellness Services <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 4. GreenCross MediMart — 24/7 Clinical & Surgical Emergency Hub
  return (
    <section className="relative overflow-hidden bg-slate-900 pt-8 pb-12 text-white border-b-4 border-emerald-500">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* 24/7 Urgent Banner */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-bold text-rose-200">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-ping" />
            OPEN 24 HOURS • EMERGENCY &amp; SURGICAL DISPENSING ({profile.city})
          </div>
          <a href={`tel:${profile.phone}`} className="inline-flex items-center gap-1 font-bold text-white underline">
            <Phone className="h-3.5 w-3.5" /> Emergency Desk: {profile.phone}
          </a>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
              24/7 Critical Care,{' '}
              <span className="text-emerald-400">Injections &amp; Surgical</span> Pharmacy
            </h1>
            <p className="mt-3 max-w-xl text-sm text-slate-300">{profile.about}</p>

            <form
              onSubmit={onSearch}
              className="mt-6 flex max-w-xl items-center rounded-xl border border-emerald-500/40 bg-slate-800 p-1.5"
            >
              <Search className="ml-3 h-4 w-4 text-emerald-400 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Check emergency vial, surgical, or medicine stock..."
                className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                Verify Stock
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/80 p-4">
              <Clock className="h-5 w-5 text-emerald-400" />
              <div className="mt-2 font-bold">24×7 Counter</div>
              <div className="text-slate-400">Night-shift pharmacist on duty</div>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/80 p-4">
              <Snowflake className="h-5 w-5 text-cyan-400" />
              <div className="mt-2 font-bold">Cold-Chain Vials</div>
              <div className="text-slate-400">2°C–8°C ICU &amp; insulin stock</div>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/80 p-4">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <div className="mt-2 font-bold">Surgical Kits</div>
              <div className="text-slate-400">Sterile disposables &amp; tapes</div>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/80 p-4">
              <MapPin className="h-5 w-5 text-amber-400" />
              <div className="mt-2 font-bold">Hospital Adjacent</div>
              <div className="text-slate-400">{profile.city}, {profile.state}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
