import React from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, HeartPulse, ShieldCheck, Snowflake, Stethoscope } from 'lucide-react';
import { PublicShell } from './PublicShell';

export const PublicAbout: React.FC<{ defaultSlug?: string; basePath?: string }> = ({ defaultSlug, basePath }) => {
  return (
    <PublicShell defaultSlug={defaultSlug} basePath={basePath}>
      {({ profile }) => (
        <div>
          {/* Hero */}
          <section className="bg-gradient-to-b from-emerald-50/70 to-white py-14">
            <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
              <span className="inline-block rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800">
                About {profile.name}
              </span>
              <h1 className="font-display mt-4 text-3xl font-extrabold text-slate-900 sm:text-5xl">
                Trusted Healthcare &amp; Genuine Medicines for Every Family
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
                {profile.about}
              </p>
              <div className="mt-8 overflow-hidden rounded-3xl border border-emerald-100 shadow-lg">
                <img
                  src="/images/pharmacy-interior.jpg"
                  alt={profile.name}
                  className="h-64 sm:h-80 w-full object-cover animate-ken-burns"
                />
              </div>
            </div>
          </section>

          {/* Quality Pillars */}
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-slate-900">100% Genuine Sourcing</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Every medicine is procured directly from authorized pharmaceutical distributors with strict batch
                  number and expiry date verification.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                  <Snowflake className="h-6 w-6" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-slate-900">Cold-Chain Storage</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Temperature-monitored refrigeration (2°C–8°C) for insulins, vaccines, eye drops, and sensitive
                  biologics to preserve full potency.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <HeartPulse className="h-6 w-6" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-slate-900">Patient-First Counseling</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Clear dosage instructions, generic alternative guidance, and drug-interaction checks supervised by our
                  registered pharmacist.
                </p>
              </div>
            </div>
          </section>

          {/* Pharmacist & Regulatory Card */}
          <section className="bg-slate-50 py-14">
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex items-start gap-4">
                  <img
                    src="/images/pharmacist-care.jpg"
                    alt={profile.pharmacistName}
                    className="h-20 w-20 rounded-2xl object-cover shadow-xs shrink-0"
                  />
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      <Award className="h-3 w-3" /> Supervising Pharmacist
                    </span>
                    <h3 className="font-display mt-1.5 text-xl font-bold text-slate-900">
                      {profile.pharmacistName}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500">
                      Reg. No: {profile.pharmacistRegNo} • {profile.pharmacistQualification}
                    </p>
                    <p className="mt-3 text-xs text-slate-600 leading-relaxed">{profile.pharmacistBio}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">Store Licences &amp; Standards</h3>
                  <ul className="mt-3 space-y-2 text-xs text-slate-600">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Drug Licence: {profile.drugLicenceNo}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Licence Type: {profile.drugLicenceType}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>GSTIN: {profile.gstin}</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to={`/store/${profile.slug}/info`}
                  className="mt-5 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  View Official Licence &amp; QR Disclosure →
                </Link>
              </div>
            </div>
          </section>
        </div>
      )}
    </PublicShell>
  );
};
