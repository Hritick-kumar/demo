import React, { useCallback, useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { Supplier } from '../../../../shared/types';
import { useDemo } from '../../context/DemoContext';
import { apiFetch } from '../../lib/api';
import { formatINR } from '../../lib/format';

export const Suppliers: React.FC = () => {
  const { activeProfile, currentPermissions } = useDemo();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    gstin: '',
    drugLicenceNo: '',
    paymentTerms: '30 Days Credit',
  });

  const load = useCallback(async () => {
    if (!activeProfile) return;
    setSuppliers(await apiFetch<Supplier[]>('/purchases/suppliers'));
  }, [activeProfile]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/purchases/suppliers', { method: 'POST', body: JSON.stringify(form) });
    setShowAdd(false);
    setForm({ name: '', contactPerson: '', phone: '', email: '', address: '', gstin: '', drugLicenceNo: '', paymentTerms: '30 Days Credit' });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Suppliers &amp; Distributors</h1>
          <p className="text-xs text-slate-500">Manage wholesale drug distributors, GSTIN, licences, and payables</p>
        </div>
        {currentPermissions.manageSuppliers && (
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" /> Add Supplier
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {suppliers.map((s) => (
          <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2 text-xs">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">{s.name}</h3>
                <div className="text-slate-500">
                  Contact: {s.contactPerson} • {s.phone}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase text-slate-400">Outstanding</div>
                <div className="text-sm font-extrabold text-amber-700">{formatINR(s.outstandingBalance)}</div>
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-slate-600 space-y-1">
              <div>GSTIN: {s.gstin} • DL: {s.drugLicenceNo}</div>
              <div>Terms: {s.paymentTerms} • {s.address}</div>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3 text-xs">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-display text-base font-bold">Add Supplier</h3>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-4 w-4" /></button>
            </div>
            <input required placeholder="Supplier Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border px-3 py-2" />
            <input placeholder="Contact Person" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className="w-full rounded-xl border px-3 py-2" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border px-3 py-2" />
            <input placeholder="GSTIN" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} className="w-full rounded-xl border px-3 py-2" />
            <input placeholder="Drug Licence No" value={form.drugLicenceNo} onChange={(e) => setForm({ ...form, drugLicenceNo: e.target.value })} className="w-full rounded-xl border px-3 py-2" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-xl border px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
