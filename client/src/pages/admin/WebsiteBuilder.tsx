import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ExternalLink, Save } from 'lucide-react';
import type { PharmacyProfile, WebsiteTheme } from '../../../../shared/types';
import { useDemo } from '../../context/DemoContext';
import { apiFetch } from '../../lib/api';

export const WebsiteBuilder: React.FC = () => {
  const { activeProfile, currentPermissions, staffRole, refreshProfile } = useDemo();
  const [form, setForm] = useState<Partial<PharmacyProfile>>({});
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (activeProfile) setForm(activeProfile);
  }, [activeProfile]);

  if (!activeProfile) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved('');
    try {
      await apiFetch('/profiles/current', {
        method: 'PATCH',
        body: JSON.stringify(form),
      });
      await refreshProfile();
      setSaved('Website branding & store configuration saved and published!');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Public Website Builder &amp; Settings</h1>
          <p className="text-xs text-slate-500">
            Customize branding, theme, pharmacist profile, and public stock display rules without coding
          </p>
        </div>
        <Link
          to={`/store/${activeProfile.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
        >
          Preview Live Website <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" /> {saved}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4 text-xs">
          <h3 className="font-display text-sm font-bold text-slate-900">Store Branding &amp; Theme</h3>
          <div>
            <label className="font-semibold text-slate-700">Pharmacy Name</label>
            <input
              value={form.name || ''}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700">Tagline</label>
            <input
              value={form.tagline || ''}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700">About Store</label>
            <textarea
              rows={3}
              value={form.about || ''}
              onChange={(e) => setForm({ ...form, about: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700">Website Theme Variation</label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(['emerald-care', 'ocean-teal', 'warm-wellness'] as WebsiteTheme[]).map((th) => (
                <button
                  type="button"
                  key={th}
                  onClick={() => setForm({ ...form, theme: th })}
                  className={`rounded-xl border px-3 py-2 font-semibold capitalize ${
                    form.theme === th
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {th.replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700">Phone</label>
              <input
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Business Hours</label>
              <input
                value={form.businessHours || ''}
                onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4 text-xs">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Pharmacist, Regulatory &amp; Stock Publication Rules
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700">Pharmacist Name</label>
              <input
                value={form.pharmacistName || ''}
                onChange={(e) => setForm({ ...form, pharmacistName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Registration No</label>
              <input
                value={form.pharmacistRegNo || ''}
                onChange={(e) => setForm({ ...form, pharmacistRegNo: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700">GSTIN (Owner Only)</label>
              <input
                disabled={!currentPermissions.configureGstAndSettings}
                value={form.gstin || ''}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">UPI VPA (Owner Only)</label>
              <input
                disabled={!currentPermissions.configureGstAndSettings}
                value={form.upiVpa || ''}
                onChange={(e) => setForm({ ...form, upiVpa: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 disabled:bg-slate-100"
              />
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl bg-slate-50 p-3.5">
            <label className="flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.showExactStockPublic)}
                onChange={(e) => setForm({ ...form, showExactStockPublic: e.target.checked })}
              />
              Display exact available quantity on public website (otherwise shows In Stock / Low Stock badge)
            </label>
            <label className="flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.hideRestrictedPublic)}
                onChange={(e) => setForm({ ...form, hideRestrictedPublic: e.target.checked })}
              />
              Hide Schedule H1 &amp; Schedule X restricted medicines from public website
            </label>
          </div>

          {currentPermissions.configureWebsite ? (
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Save className="h-4 w-4" /> Save &amp; Publish Website Changes
            </button>
          ) : (
            <div className="rounded-xl bg-amber-50 p-3 text-amber-800 font-semibold">
              Role '{staffRole}' has read-only access to Website Builder.
            </div>
          )}
        </div>
      </form>
    </div>
  );
};
