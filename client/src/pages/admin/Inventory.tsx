import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Boxes, History, SlidersHorizontal, X } from 'lucide-react';
import type { Batch, MedicineWithStock, StockMovement } from '../../../../shared/types';
import { useDemo } from '../../context/DemoContext';
import { apiFetch } from '../../lib/api';
import { daysUntil, formatDate, formatDateTime, formatINR } from '../../lib/format';

export const Inventory: React.FC = () => {
  const { activeProfile, currentPermissions, refreshProfile } = useDemo();
  const [tab, setTab] = useState<'batches' | 'alerts' | 'movements'>('batches');
  const [medicines, setMedicines] = useState<MedicineWithStock[]>([]);
  const [alerts, setAlerts] = useState<any>(null);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [adjustModal, setAdjustModal] = useState<{ medName: string; batch: Batch } | null>(null);
  const [qtyChange, setQtyChange] = useState(0);
  const [adjType, setAdjType] = useState<'ADJUSTMENT' | 'DAMAGED' | 'EXPIRED_REMOVAL'>('ADJUSTMENT');
  const [reason, setReason] = useState('Physical stock verification');
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    if (!activeProfile) return;
    const [meds, al, movs] = await Promise.all([
      apiFetch<MedicineWithStock[]>('/inventory/medicines'),
      apiFetch('/inventory/alerts'),
      apiFetch<StockMovement[]>('/inventory/movements'),
    ]);
    setMedicines(meds);
    setAlerts(al);
    setMovements(movs);
  }, [activeProfile]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const submitAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustModal) return;
    setError('');
    try {
      await apiFetch('/inventory/adjust', {
        method: 'POST',
        body: JSON.stringify({
          batchId: adjustModal.batch.id,
          qtyChange,
          transactionType: adjType,
          reason,
        }),
      });
      setAdjustModal(null);
      await Promise.all([loadAll(), refreshProfile()]);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Inventory &amp; Batch Control</h1>
          <p className="text-xs text-slate-500">
            Single source of truth for batch balances, expiry alerts (30/60/90 days), and auditable stock ledger
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            onClick={() => setTab('batches')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
              tab === 'batches' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Boxes className="h-3.5 w-3.5" /> Batches
          </button>
          <button
            onClick={() => setTab('alerts')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
              tab === 'alerts' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" /> Expiry &amp; Stock Alerts
          </button>
          <button
            onClick={() => setTab('movements')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
              tab === 'movements' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="h-3.5 w-3.5" /> Stock Ledger
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {tab === 'batches' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Medicine</th>
                <th className="px-4 py-3">Batch No</th>
                <th className="px-4 py-3">Expiry</th>
                <th className="px-4 py-3 text-right">Purchase ₹</th>
                <th className="px-4 py-3 text-right">MRP ₹</th>
                <th className="px-4 py-3 text-right">Selling ₹</th>
                <th className="px-4 py-3 text-right">Available Qty</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {medicines.flatMap((m) =>
                m.batches.map((b) => {
                  const days = daysUntil(b.expiryDate);
                  return (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-semibold text-slate-900">{m.name}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-700">{b.batchNumber}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            days <= 0
                              ? 'bg-rose-100 text-rose-800'
                              : days <= 30
                                ? 'bg-amber-100 text-amber-800'
                                : days <= 60
                                  ? 'bg-yellow-50 text-yellow-800'
                                  : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {formatDate(b.expiryDate)} ({days <= 0 ? 'EXPIRED' : `${days}d`})
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right">{formatINR(b.purchasePrice)}</td>
                      <td className="px-4 py-2.5 text-right">{formatINR(b.mrp)}</td>
                      <td className="px-4 py-2.5 text-right font-semibold">{formatINR(b.sellingPrice)}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-slate-900">{b.availableQty}</td>
                      <td className="px-4 py-2.5 text-right">
                        {currentPermissions.adjustInventory && (
                          <button
                            onClick={() => {
                              setAdjustModal({ medName: m.name, batch: b });
                              setQtyChange(0);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <SlidersHorizontal className="h-3 w-3" /> Adjust
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'alerts' && alerts && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-rose-700">
              Expired Batches ({alerts.expired.length})
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              {alerts.expired.map((b: any) => (
                <div key={b.id} className="flex justify-between rounded-xl bg-rose-50 px-3 py-2">
                  <span className="font-semibold text-slate-900">
                    {b.medicine_name} ({b.batch_number})
                  </span>
                  <span className="font-bold text-rose-700">
                    Qty: {b.available_qty} • Exp: {b.expiry_date}
                  </span>
                </div>
              ))}
              {alerts.expired.length === 0 && <div className="text-slate-400">No expired stock.</div>}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-amber-800">
              Near Expiry (≤ 60 Days: {alerts.exp30.length + alerts.exp60.length})
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              {[...alerts.exp30, ...alerts.exp60].map((b: any) => (
                <div key={b.id} className="flex justify-between rounded-xl bg-amber-50 px-3 py-2">
                  <span className="font-semibold text-slate-900">
                    {b.medicine_name} ({b.batch_number})
                  </span>
                  <span className="font-bold text-amber-800">
                    Qty: {b.available_qty} • Exp: {b.expiry_date}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Out of Stock ({alerts.outOfStock.length})
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              {alerts.outOfStock.map((m: any) => (
                <div key={m.id} className="flex justify-between rounded-xl bg-slate-50 px-3 py-2">
                  <span className="font-semibold text-slate-900">{m.name}</span>
                  <span className="font-bold text-rose-600">0 units</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Low Stock ({alerts.lowStock.length})
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              {alerts.lowStock.map((m: any) => (
                <div key={m.id} className="flex justify-between rounded-xl bg-amber-50/50 px-3 py-2">
                  <span className="font-semibold text-slate-900">{m.name}</span>
                  <span className="font-bold text-amber-700">
                    {m.valid_qty} / min {m.min_stock_alert}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'movements' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Medicine / Batch</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3 text-right">Change</th>
                <th className="px-4 py-3 text-right">Prev → New</th>
                <th className="px-4 py-3">By / Reason</th>
                <th className="px-4 py-3">Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {movements.map((mv) => (
                <tr key={mv.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 text-slate-500">{formatDateTime(mv.createdAt)}</td>
                  <td className="px-4 py-2.5">
                    <div className="font-semibold text-slate-900">{mv.medicineName}</div>
                    <div className="text-[10px] text-slate-400">Batch: {mv.batchNumber}</div>
                  </td>
                  <td className="px-4 py-2.5 font-bold text-slate-700">{mv.transactionType}</td>
                  <td
                    className={`px-4 py-2.5 text-right font-bold ${
                      mv.qtyChange >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {mv.qtyChange >= 0 ? `+${mv.qtyChange}` : mv.qtyChange}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600">
                    {mv.previousQty} → {mv.newQty}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">
                    {mv.performedBy} • {mv.reason}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">{mv.referenceDoc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {adjustModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={submitAdjustment} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                Adjust Stock: {adjustModal.medName}
              </h3>
              <button type="button" onClick={() => setAdjustModal(null)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
            <div className="text-xs text-slate-500">
              Batch {adjustModal.batch.batchNumber} • Current Qty: {adjustModal.batch.availableQty}
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Adjustment Type</label>
                <select
                  value={adjType}
                  onChange={(e) => setAdjType(e.target.value as any)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                >
                  <option value="ADJUSTMENT">Stock Verification Adjustment</option>
                  <option value="DAMAGED">Damaged Stock Removal</option>
                  <option value="EXPIRED_REMOVAL">Expired Stock Removal</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">Quantity Change (e.g., -5 or +10)</label>
                <input
                  type="number"
                  required
                  value={qtyChange}
                  onChange={(e) => setQtyChange(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Reason</label>
                <input
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAdjustModal(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white">
                Save &amp; Sync
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
