import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Plus, X } from 'lucide-react';
import type { Customer } from '../../../../shared/types';
import { useDemo } from '../../context/DemoContext';
import { apiFetch } from '../../lib/api';
import { formatDateTime, formatINR } from '../../lib/format';

export const Customers: React.FC = () => {
  const { activeProfile } = useDemo();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', address: '' });

  const load = useCallback(async () => {
    if (!activeProfile) return;
    setCustomers(await apiFetch<Customer[]>('/customers'));
  }, [activeProfile]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/customers', { method: 'POST', body: JSON.stringify(form) });
    setShowAdd(false);
    setForm({ name: '', phone: '', address: '' });
    load();
  };

  const settleBalance = async (c: Customer) => {
    await apiFetch(`/customers/${c.id}/settle`, {
      method: 'POST',
      body: JSON.stringify({ amount: c.outstandingBalance }),
    });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Customers &amp; Credit Ledger</h1>
          <p className="text-xs text-slate-500">Privacy-focused customer profiles, purchase totals, and credit balances</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Plus className="h-3.5 w-3.5" /> Add Customer
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Customer Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Address</th>
              <th className="px-4 py-3 text-right">Total Purchases</th>
              <th className="px-4 py-3 text-right">Credit Balance</th>
              <th className="px-4 py-3">Last Visit</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-bold text-slate-900">{c.name}</td>
                <td className="px-4 py-3 text-slate-600">{c.phone}</td>
                <td className="px-4 py-3 text-slate-500">{c.address || '—'}</td>
                <td className="px-4 py-3 text-right font-semibold">{formatINR(c.totalPurchases)}</td>
                <td className="px-4 py-3 text-right font-bold text-amber-700">{formatINR(c.outstandingBalance)}</td>
                <td className="px-4 py-3 text-slate-500">{formatDateTime(c.lastVisitAt)}</td>
                <td className="px-4 py-3 text-right">
                  {c.outstandingBalance > 0 && (
                    <button
                      onClick={() => settleBalance(c)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Settle Due
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3 text-xs">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-display text-base font-bold">Add Customer</h3>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-4 w-4" /></button>
            </div>
            <input required placeholder="Customer Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border px-3 py-2" />
            <input required placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border px-3 py-2" />
            <input placeholder="Address (optional)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-xl border px-3 py-2" />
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
