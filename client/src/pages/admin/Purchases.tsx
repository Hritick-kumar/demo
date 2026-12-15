import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Plus, X } from 'lucide-react';
import type { MedicineWithStock, PurchaseInvoice, Supplier } from '../../../../shared/types';
import { useDemo } from '../../context/DemoContext';
import { apiFetch } from '../../lib/api';
import { formatDate, formatINR } from '../../lib/format';

export const Purchases: React.FC = () => {
  const { activeProfile, currentPermissions, refreshProfile } = useDemo();
  const [purchases, setPurchases] = useState<PurchaseInvoice[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [medicines, setMedicines] = useState<MedicineWithStock[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [supplierId, setSupplierId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState(`PINV-${Date.now().toString().slice(-5)}`);
  const [medicineId, setMedicineId] = useState('');
  const [batchNumber, setBatchNumber] = useState('PUR25A');
  const [expiryDate, setExpiryDate] = useState('2028-03-31');
  const [qty, setQty] = useState(50);
  const [purchasePrice, setPurchasePrice] = useState(80);
  const [mrp, setMrp] = useState(120);
  const [sellingPrice, setSellingPrice] = useState(112);
  const [gstRate, setGstRate] = useState(12);
  const [paidAmount, setPaidAmount] = useState(0);

  const loadAll = useCallback(async () => {
    if (!activeProfile) return;
    const [p, s, m] = await Promise.all([
      apiFetch<PurchaseInvoice[]>('/purchases/invoices'),
      apiFetch<Supplier[]>('/purchases/suppliers'),
      apiFetch<MedicineWithStock[]>('/inventory/medicines'),
    ]);
    setPurchases(p);
    setSuppliers(s);
    setMedicines(m);
    if (s.length > 0 && !supplierId) setSupplierId(s[0].id);
    if (m.length > 0 && !medicineId) setMedicineId(m[0].id);
  }, [activeProfile, supplierId, medicineId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await apiFetch('/purchases/invoices', {
        method: 'POST',
        body: JSON.stringify({
          supplierId,
          invoiceNumber,
          invoiceDate: new Date().toISOString().slice(0, 10),
          paidAmount,
          items: [
            {
              medicineId,
              batchNumber,
              mfgDate: new Date().toISOString().slice(0, 10),
              expiryDate,
              qty,
              purchasePrice,
              mrp,
              sellingPrice,
              gstRate,
            },
          ],
        }),
      });
      setShowNew(false);
      setSuccess(`Purchase ${invoiceNumber} recorded! Batch stock added & Public Website synchronized.`);
      await Promise.all([loadAll(), refreshProfile()]);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Purchases &amp; Stock Inward</h1>
          <p className="text-xs text-slate-500">
            Recording a supplier invoice automatically creates/updates batches and syncs public website availability
          </p>
        </div>
        {currentPermissions.managePurchases && (
          <button
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" /> Record Supplier Purchase
          </button>
        )}
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" /> {success}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Purchase Inv No</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Supplier</th>
              <th className="px-4 py-3 text-right">Subtotal</th>
              <th className="px-4 py-3 text-right">GST</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Paid</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {purchases.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-bold text-slate-900">{p.invoiceNumber}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(p.invoiceDate)}</td>
                <td className="px-4 py-3 font-medium text-slate-800">{p.supplierName}</td>
                <td className="px-4 py-3 text-right">{formatINR(p.subtotal)}</td>
                <td className="px-4 py-3 text-right">{formatINR(p.gstTotal)}</td>
                <td className="px-4 py-3 text-right font-bold text-slate-900">{formatINR(p.totalAmount)}</td>
                <td className="px-4 py-3 text-right text-emerald-700">{formatINR(p.paidAmount)}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    {p.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleCreate} className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-bold text-slate-900">Record Purchase Invoice</h3>
              <button type="button" onClick={() => setShowNew(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Supplier</label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">Supplier Invoice No</label>
                <input
                  required
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-700">Medicine</label>
                <select
                  value={medicineId}
                  onChange={(e) => setMedicineId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                >
                  {medicines.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (Current Stock: {m.totalAvailableQty})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">Batch Number</label>
                <input
                  required
                  value={batchNumber}
                  onChange={(e) => setBatchNumber(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Expiry Date</label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Quantity</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Purchase Price (₹/unit)</label>
                <input
                  type="number"
                  required
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">MRP ₹</label>
                <input
                  type="number"
                  required
                  value={mrp}
                  onChange={(e) => setMrp(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Selling Price ₹</label>
                <input
                  type="number"
                  required
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">GST Rate %</label>
                <input
                  type="number"
                  required
                  value={gstRate}
                  onChange={(e) => setGstRate(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Amount Paid Now ₹</label>
                <input
                  type="number"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setShowNew(false)} className="rounded-xl border px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white">
                Confirm Purchase &amp; Sync Stock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
