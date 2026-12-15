import React, { useCallback, useEffect, useState } from 'react';
import { Globe, Plus, Search, X } from 'lucide-react';
import type { MedicineWithStock, ScheduleClass } from '../../../../shared/types';
import { useDemo } from '../../context/DemoContext';
import { apiFetch } from '../../lib/api';
import { formatINR } from '../../lib/format';

export const Medicines: React.FC = () => {
  const { activeProfile, currentPermissions, refreshProfile } = useDemo();
  const [medicines, setMedicines] = useState<MedicineWithStock[]>([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    brand: '',
    genericName: '',
    manufacturer: '',
    composition: '',
    category: 'Fever & Pain',
    dosageForm: 'Tablet (10s)',
    strength: '500mg',
    hsnCode: '30049099',
    gstRate: 12,
    scheduleClass: 'OTC' as ScheduleClass,
    prescriptionRequired: false,
    isPublic: true,
    batchNumber: 'NEW2501',
    expiryDate: '2028-06-30',
    purchasePrice: 45,
    mrp: 65,
    sellingPrice: 60,
    qty: 50,
  });

  const loadMeds = useCallback(async () => {
    if (!activeProfile) return;
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    const data = await apiFetch<MedicineWithStock[]>(`/inventory/medicines${params}`);
    setMedicines(data);
  }, [activeProfile, search]);

  useEffect(() => {
    loadMeds();
  }, [loadMeds]);

  const togglePublic = async (med: MedicineWithStock) => {
    setError('');
    try {
      await apiFetch(`/inventory/medicines/${med.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublic: !med.isPublic }),
      });
      await Promise.all([loadMeds(), refreshProfile()]);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/inventory/medicines', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          initialBatch: {
            batchNumber: form.batchNumber,
            expiryDate: form.expiryDate,
            purchasePrice: form.purchasePrice,
            mrp: form.mrp,
            sellingPrice: form.sellingPrice,
            qty: form.qty,
          },
        }),
      });
      setShowAdd(false);
      await Promise.all([loadMeds(), refreshProfile()]);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Medicine Master</h1>
          <p className="text-xs text-slate-500">
            Manage product catalogue, GST/HSN, schedule classification, and public website visibility
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search medicine, salt, barcode..."
              className="rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs"
            />
          </div>
          {currentPermissions.manageMedicines && (
            <button
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Medicine
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Medicine / Salt</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Schedule</th>
              <th className="px-4 py-3">HSN / GST</th>
              <th className="px-4 py-3 text-right">Valid Stock</th>
              <th className="px-4 py-3 text-right">MRP</th>
              <th className="px-4 py-3 text-center">Public Website</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {medicines.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">{m.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {m.genericName} • {m.brand} ({m.dosageForm})
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-700">{m.category}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      m.scheduleClass === 'OTC'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {m.scheduleClass}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {m.hsnCode} • {m.gstRate}%
                </td>
                <td className="px-4 py-3 text-right font-bold text-slate-900">{m.totalAvailableQty}</td>
                <td className="px-4 py-3 text-right font-semibold text-slate-800">
                  {m.highestMrp ? formatINR(m.highestMrp) : '—'}
                </td>
                <td className="px-4 py-3 text-center">
                  <button
                    onClick={() => togglePublic(m)}
                    disabled={!currentPermissions.manageMedicines}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      m.isPublic
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    <Globe className="h-3 w-3" />
                    {m.isPublic ? 'Published' : 'Hidden'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Medicine Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAdd}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-bold text-slate-900">Add New Medicine &amp; Opening Batch</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Medicine Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Combiflam Tablet"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Brand *</label>
                <input
                  required
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="e.g., Sanofi"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Generic Salt *</label>
                <input
                  required
                  value={form.genericName}
                  onChange={(e) => setForm({ ...form, genericName: e.target.value })}
                  placeholder="e.g., Ibuprofen + Paracetamol"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Category</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Schedule Class</label>
                <select
                  value={form.scheduleClass}
                  onChange={(e) => setForm({ ...form, scheduleClass: e.target.value as ScheduleClass })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                >
                  <option value="OTC">OTC</option>
                  <option value="Schedule H">Schedule H</option>
                  <option value="Schedule H1">Schedule H1</option>
                  <option value="Schedule X">Schedule X</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">GST Rate (%)</label>
                <select
                  value={form.gstRate}
                  onChange={(e) => setForm({ ...form, gstRate: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                >
                  <option value={5}>5%</option>
                  <option value={12}>12%</option>
                  <option value={18}>18%</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">Opening Batch No</label>
                <input
                  required
                  value={form.batchNumber}
                  onChange={(e) => setForm({ ...form, batchNumber: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Expiry Date</label>
                <input
                  type="date"
                  required
                  value={form.expiryDate}
                  onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Opening Qty</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.qty}
                  onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-semibold text-slate-700">Pur. ₹</label>
                  <input
                    type="number"
                    required
                    value={form.purchasePrice}
                    onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-2 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">MRP ₹</label>
                  <input
                    type="number"
                    required
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-2 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Sale ₹</label>
                  <input
                    type="number"
                    required
                    value={form.sellingPrice}
                    onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-2 py-2"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Save &amp; Sync to Website
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
