import React, { useCallback, useEffect, useState } from 'react';
import { Eye, RotateCcw, Search } from 'lucide-react';
import type { SaleInvoice } from '../../../../shared/types';
import { useDemo } from '../../context/DemoContext';
import { apiFetch } from '../../lib/api';
import { formatDateTime, formatINR } from '../../lib/format';
import { InvoiceModal } from '../../components/InvoiceModal';

export const SalesHistory: React.FC = () => {
  const { activeProfile, currentPermissions, refreshProfile } = useDemo();
  const [invoices, setInvoices] = useState<SaleInvoice[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedInvoice, setSelectedInvoice] = useState<SaleInvoice | null>(null);
  const [error, setError] = useState('');

  const loadInvoices = useCallback(async () => {
    if (!activeProfile) return;
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (statusFilter !== 'ALL') params.set('status', statusFilter);
    const list = await apiFetch<SaleInvoice[]>(`/pos/invoices?${params.toString()}`);
    setInvoices(list);
  }, [activeProfile, search, statusFilter]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  const handleReturn = async (inv: SaleInvoice) => {
    setError('');
    try {
      await apiFetch(`/pos/invoices/${inv.id}/return`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Customer sales return from Sales History' }),
      });
      await Promise.all([loadInvoices(), refreshProfile()]);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Sales &amp; Returns</h1>
          <p className="text-xs text-slate-500">
            Reprint GST invoices (A4 / 80mm / 58mm), download PDFs, or process sales returns with automatic stock restoration
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bill no or customer..."
              className="rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium"
          >
            <option value="ALL">All Status</option>
            <option value="COMPLETED">Completed</option>
            <option value="HELD">Held</option>
            <option value="RETURNED">Returned</option>
          </select>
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
              <th className="px-4 py-3">Invoice No</th>
              <th className="px-4 py-3">Date &amp; Time</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3 text-right">Net Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-bold text-slate-900">{inv.invoiceNumber}</td>
                <td className="px-4 py-3 text-slate-500">{formatDateTime(inv.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-800">{inv.customerName}</div>
                  {inv.customerPhone && <div className="text-[10px] text-slate-400">{inv.customerPhone}</div>}
                </td>
                <td className="px-4 py-3 text-slate-600">{inv.items.length} line(s)</td>
                <td className="px-4 py-3 font-medium text-slate-700">{inv.paymentMethod}</td>
                <td className="px-4 py-3 text-right font-bold text-slate-900">{formatINR(inv.netAmount)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      inv.status === 'COMPLETED'
                        ? 'bg-emerald-50 text-emerald-700'
                        : inv.status === 'RETURNED'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {inv.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Eye className="h-3 w-3" />
                      View / Print
                    </button>
                    {inv.status === 'COMPLETED' && currentPermissions.cancelOrReturnBill && (
                      <button
                        onClick={() => handleReturn(inv)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Return
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedInvoice && activeProfile && (
        <InvoiceModal
          invoice={selectedInvoice}
          profile={activeProfile}
          onClose={() => setSelectedInvoice(null)}
        />
      )}
    </div>
  );
};
