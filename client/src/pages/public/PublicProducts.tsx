import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { FileText, Pill, RefreshCw, Search } from 'lucide-react';
import type { PublicMedicineItem } from '../../../../shared/types';
import { formatDateTime, formatINR } from '../../lib/format';
import { apiFetch } from '../../lib/api';
import { PublicShell } from './PublicShell';

export const PublicProducts: React.FC<{ defaultSlug?: string; basePath?: string }> = ({ defaultSlug, basePath }) => {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || defaultSlug || 'standard-pharmacy';
  const [searchParams] = useSearchParams();
  const [medicines, setMedicines] = useState<PublicMedicineItem[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [brand, setBrand] = useState('All');
  const [availability, setAvailability] = useState('All');

  const fetchCatalog = useCallback(async () => {
    if (!slug) return;
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category !== 'All') params.set('category', category);
    if (brand !== 'All') params.set('brand', brand);
    if (availability !== 'All') params.set('availability', availability);

    try {
      const json = await apiFetch<any>(`/public/${slug}/medicines?${params.toString()}`);
      setMedicines(json.items || []);
      setBrands(json.brands || []);
      setCategories(json.categories || []);
      setLastSyncedAt(json.lastSyncedAt || '');
    } catch {
      // ignore
    }
  }, [slug, search, category, brand, availability]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  return (
    <PublicShell defaultSlug={defaultSlug} basePath={basePath}>
      {({ profile }) => (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-extrabold text-slate-900">
              Medicines &amp; Healthcare Products
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Live availability at {profile.name} • Last updated: {formatDateTime(lastSyncedAt)}
            </p>
          </div>

          {/* Search & Filters */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search medicine name, generic salt, brand, or composition..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium"
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium"
              >
                <option value="All">All Brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium"
              >
                <option value="All">All Availability</option>
                <option value="In Stock">In Stock Only</option>
                <option value="Low Stock">Low Stock</option>
              </select>
              <button
                onClick={fetchCatalog}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Refresh
              </button>
            </div>
          </div>

          {medicines.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">
              No medicines match your current filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {medicines.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-200 hover:shadow-md"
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
                    <div>
                      <div className="text-[11px] text-slate-400">
                        {m.dosageForm} • {m.manufacturer}
                      </div>
                      <div className="text-sm font-bold text-slate-900">
                        {m.mrp ? `MRP ${formatINR(m.mrp)}` : 'Check at store'}
                      </div>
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
          )}
        </div>
      )}
    </PublicShell>
  );
};
