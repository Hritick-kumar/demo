import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Printer, ShieldCheck, Stethoscope } from 'lucide-react';
import type { PharmacyProfile } from '../../../../shared/types';
import { API_BASE } from '../../lib/api';

export const PublicInfo: React.FC<{ defaultSlug?: string; basePath?: string }> = ({ defaultSlug, basePath }) => {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || defaultSlug || 'standard-pharmacy';
  const [profile, setProfile] = useState<Omit<PharmacyProfile, 'upiVpa'> | null>(null);

  useEffect(() => {
    if (!slug) return;
    fetch(`${API_BASE}/api/public/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => setProfile(json?.profile || null));
  }, [slug]);

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading pharmacy disclosure...
      </div>
    );
  }

  const pageUrl = window.location.href;

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4">
      <div className="no-print mx-auto mb-5 flex max-w-3xl items-center justify-between">
        <Link
          to={basePath !== undefined ? (basePath || '/') : `/store/${profile.slug}`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Pharmacy Website
        </Link>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
        >
          <Printer className="h-3.5 w-3.5" />
          Print Counter QR Poster
        </button>
      </div>

      {/* Printable Information & QR Poster */}
      <div className="mx-auto max-w-3xl rounded-3xl border-2 border-emerald-600/20 bg-white p-8 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex items-center gap-3.5">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-extrabold text-white"
              style={{ backgroundColor: profile.accentColor }}
            >
              {profile.logoText}
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Pharmacy &amp; Pharmacist Disclosure
              </div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900">{profile.name}</h1>
              <p className="text-xs text-slate-500">
                {profile.address}, {profile.city}, {profile.state} - {profile.pincode}
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-center">
            <QRCodeSVG value={pageUrl} size={92} />
            <div className="mt-1 text-[10px] font-semibold text-slate-600">Scan to Verify</div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-2xl bg-emerald-50/60 p-5 border border-emerald-100">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              Drug Licence Information
            </div>
            <dl className="mt-3 space-y-2 text-xs">
              <div>
                <dt className="text-slate-500">Licence Number</dt>
                <dd className="font-semibold text-slate-900">{profile.drugLicenceNo}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Licence Type</dt>
                <dd className="font-semibold text-slate-900">{profile.drugLicenceType}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Licence Holder</dt>
                <dd className="font-semibold text-slate-900">{profile.licenceHolderName}</dd>
              </div>
              <div>
                <dt className="text-slate-500">GSTIN</dt>
                <dd className="font-semibold text-slate-900">{profile.gstin}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl bg-slate-50 p-5 border border-slate-200">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Stethoscope className="h-4 w-4 text-teal-600" />
              Registered Pharmacist
            </div>
            <dl className="mt-3 space-y-2 text-xs">
              <div>
                <dt className="text-slate-500">Pharmacist Name</dt>
                <dd className="font-semibold text-slate-900">{profile.pharmacistName}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Registration Number</dt>
                <dd className="font-semibold text-slate-900">{profile.pharmacistRegNo}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Qualification</dt>
                <dd className="font-semibold text-slate-900">{profile.pharmacistQualification}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Contact &amp; Timings</dt>
                <dd className="font-semibold text-slate-900">
                  {profile.phone} • {profile.businessHours}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <strong>Regulatory Note:</strong> This page is designed to support retail pharmacy information-disclosure
          requirements (such as UPFSDA counter display norms). Actual statutory compliance must be verified against
          current applicable pharmacy laws and licence conditions. Demo data is fictional.
        </div>
      </div>
    </div>
  );
};
