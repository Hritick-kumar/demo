import React, { useCallback, useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  Plus,
  Search,
  ShieldAlert,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import type {
  Customer,
  MedicineWithStock,
  PaymentMethod,
  SaleInvoice,
} from '../../../../shared/types';
import { useDemo } from '../../context/DemoContext';
import { apiFetch } from '../../lib/api';
import { formatINR } from '../../lib/format';
import { InvoiceModal } from '../../components/InvoiceModal';

interface CartRow {
  medicine: MedicineWithStock;
  batchId: string;
  qty: number;
  discountPct: number;
}

export const POSBilling: React.FC = () => {
  const { activeProfile, staffRole, currentPermissions, refreshProfile } = useDemo();
  const [medicines, setMedicines] = useState<MedicineWithStock[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [heldBills, setHeldBills] = useState<SaleInvoice[]>([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartRow[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [paymentDetails, setPaymentDetails] = useState('');
  const [pharmacistAuth, setPharmacistAuth] = useState(
    staffRole === 'Owner' || staffRole === 'Pharmacist'
  );
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [generatedInvoice, setGeneratedInvoice] = useState<SaleInvoice | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const loadData = useCallback(async () => {
    if (!activeProfile) return;
    const [meds, custs, held] = await Promise.all([
      apiFetch<MedicineWithStock[]>('/inventory/medicines'),
      apiFetch<Customer[]>('/customers'),
      apiFetch<SaleInvoice[]>('/pos/invoices?status=HELD'),
    ]);
    setMedicines(meds);
    setCustomers(custs);
    setHeldBills(held);
  }, [activeProfile]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    setPharmacistAuth(staffRole === 'Owner' || staffRole === 'Pharmacist');
  }, [staffRole]);

  const today = new Date().toISOString().slice(0, 10);

  const getEligibleBatches = (m: MedicineWithStock) =>
    m.batches.filter((b) => b.expiryDate > today && b.availableQty > 0);

  const addToCart = (med: MedicineWithStock) => {
    setError('');
    if (!med.isActive) {
      setError(`'${med.name}' is inactive and cannot be billed.`);
      return;
    }
    const eligible = getEligibleBatches(med);
    if (eligible.length === 0) {
      setError(`No non-expired stock available for '${med.name}'.`);
      return;
    }
    const firstBatch = eligible[0]; // Earliest Expiry First (FEFO)

    setCart((prev) => {
      const idx = prev.findIndex((r) => r.medicine.id === med.id && r.batchId === firstBatch.id);
      if (idx >= 0) {
        const next = [...prev];
        if (next[idx].qty + 1 > firstBatch.availableQty) {
          setError(`Max available stock (${firstBatch.availableQty}) reached for batch ${firstBatch.batchNumber}`);
          return prev;
        }
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { medicine: med, batchId: firstBatch.id, qty: 1, discountPct: 0 }];
    });
    setSearch('');
  };

  const filteredMeds = search.trim()
    ? medicines.filter((m) => {
        const q = search.toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          m.genericName.toLowerCase().includes(q) ||
          m.brand.toLowerCase().includes(q) ||
          m.barcode.includes(q)
        );
      })
    : medicines.slice(0, 8);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && filteredMeds.length > 0) {
      e.preventDefault();
      addToCart(filteredMeds[0]);
    }
  };

  // Calculations
  let subtotal = 0;
  let discountTotal = 0;
  let taxableTotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;

  const computedRows = cart.map((row) => {
    const batch = row.medicine.batches.find((b) => b.id === row.batchId) || row.medicine.batches[0];
    const gross = batch.sellingPrice * row.qty;
    const disc = +(gross * (row.discountPct / 100)).toFixed(2);
    const lineTotal = +(gross - disc).toFixed(2);
    const taxable = +(lineTotal / (1 + row.medicine.gstRate / 100)).toFixed(2);
    const gst = +(lineTotal - taxable).toFixed(2);
    const cgst = +(gst / 2).toFixed(2);
    const sgst = +(gst - cgst).toFixed(2);

    subtotal += gross;
    discountTotal += disc;
    taxableTotal += taxable;
    cgstTotal += cgst;
    sgstTotal += sgst;

    return { row, batch, lineTotal };
  });

  const netExact = +(subtotal - discountTotal).toFixed(2);
  const netRounded = Math.round(netExact);
  const roundOff = +(netRounded - netExact).toFixed(2);
  const hasRestricted = cart.some(
    (c) => c.medicine.scheduleClass === 'Schedule H1' || c.medicine.scheduleClass === 'Schedule X'
  );

  const submitBill = async (status: 'COMPLETED' | 'HELD') => {
    if (!currentPermissions.posBilling) {
      setError(`Role '${staffRole}' cannot create POS bills. Switch to Owner, Pharmacist, or Billing Operator.`);
      return;
    }
    if (cart.length === 0) {
      setError('Cart is empty. Search and add medicines first.');
      return;
    }
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const inv = await apiFetch<SaleInvoice>('/pos/invoices', {
        method: 'POST',
        body: JSON.stringify({
          customerId: selectedCustomerId || null,
          customerName,
          customerPhone,
          paymentMethod,
          paymentDetails,
          pharmacistAuthBy: pharmacistAuth ? staffRole : null,
          status,
          items: cart.map((c) => ({
            medicineId: c.medicine.id,
            batchId: c.batchId,
            qty: c.qty,
            discountPct: c.discountPct,
          })),
        }),
      });
      setCart([]);
      await Promise.all([loadData(), refreshProfile()]);
      if (status === 'HELD') {
        setSuccessMsg(`Bill ${inv.invoiceNumber} placed on hold.`);
      } else {
        setGeneratedInvoice(inv);
        setSuccessMsg(`Bill ${inv.invoiceNumber} completed & Public Website stock synced!`);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const resumeHeld = async (inv: SaleInvoice) => {
    setSubmitting(true);
    setError('');
    try {
      const completed = await apiFetch<SaleInvoice>(`/pos/invoices/${inv.id}/resume`, {
        method: 'POST',
        body: JSON.stringify({
          paymentMethod,
          pharmacistAuthBy: pharmacistAuth ? staffRole : null,
        }),
      });
      await Promise.all([loadData(), refreshProfile()]);
      setGeneratedInvoice(completed);
      setSuccessMsg(`Held bill ${completed.invoiceNumber} completed & synced!`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const upiUri = activeProfile
    ? `upi://pay?pa=${activeProfile.upiVpa}&pn=${encodeURIComponent(activeProfile.name)}&am=${netRounded}&cu=INR`
    : '';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Point of Sale (POS)</h1>
          <p className="text-xs text-slate-500">
            Split-view billing desk with FEFO batch selection, real-time CGST/SGST &amp; automatic website stock sync
          </p>
        </div>
        {heldBills.length > 0 && (
          <div className="flex items-center gap-2">
            {heldBills.map((hb) => (
              <button
                key={hb.id}
                onClick={() => resumeHeld(hb)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
              >
                <PlayCircle className="h-3.5 w-3.5" />
                Resume {hb.invoiceNumber} ({formatINR(hb.netAmount)})
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Split View */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Search & Cart (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search medicine name, generic salt, or scan barcode (Press Enter to add first match)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Quick Medicine Picker */}
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {filteredMeds.slice(0, 8).map((m) => {
                const eligible = getEligibleBatches(m);
                const disabled = !m.isActive || eligible.length === 0;
                return (
                  <button
                    key={m.id}
                    disabled={disabled}
                    onClick={() => addToCart(m)}
                    className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                      disabled
                        ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-50'
                        : 'border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/40'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="truncate text-xs font-bold text-slate-900">{m.name}</span>
                      <Plus className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      Stock: <span className="font-semibold text-slate-800">{m.totalAvailableQty}</span> •{' '}
                      {m.lowestSellingPrice ? formatINR(m.lowestSellingPrice) : '—'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Customer Bar */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3">
            <select
              value={selectedCustomerId}
              onChange={(e) => {
                const cid = e.target.value;
                setSelectedCustomerId(cid);
                const c = customers.find((x) => x.id === cid);
                if (c) {
                  setCustomerName(c.name);
                  setCustomerPhone(c.phone);
                } else {
                  setCustomerName('Walk-in Customer');
                  setCustomerPhone('');
                }
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800"
            >
              <option value="">Walk-in Customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Patient / Customer Name"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Mobile Number"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          {/* Cart Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3 py-3">Medicine</th>
                  <th className="px-3 py-3">Batch (FEFO)</th>
                  <th className="px-3 py-3">Exp</th>
                  <th className="px-3 py-3 text-right">Qty</th>
                  <th className="px-3 py-3 text-right">Rate</th>
                  <th className="px-3 py-3 text-right">Disc%</th>
                  <th className="px-3 py-3 text-right">GST%</th>
                  <th className="px-3 py-3 text-right">Total</th>
                  <th className="px-3 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {computedRows.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400">
                      <ShoppingCart className="mx-auto mb-2 h-7 w-7 text-slate-300" />
                      Search and add medicines above to start billing.
                    </td>
                  </tr>
                ) : (
                  computedRows.map(({ row, batch, lineTotal }, idx) => {
                    const eligible = getEligibleBatches(row.medicine);
                    return (
                      <tr key={`${row.medicine.id}-${idx}`} className="hover:bg-slate-50/70">
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-slate-900">{row.medicine.name}</div>
                          <div className="text-[10px] text-slate-500">
                            {row.medicine.scheduleClass} • Avl: {batch.availableQty}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <select
                            value={row.batchId}
                            onChange={(e) => {
                              const next = [...cart];
                              next[idx] = { ...next[idx], batchId: e.target.value, qty: 1 };
                              setCart(next);
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium"
                          >
                            {eligible.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.batchNumber} (Qty: {b.availableQty})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">{batch.expiryDate.slice(0, 7)}</td>
                        <td className="px-3 py-2.5 text-right">
                          <input
                            type="number"
                            min={1}
                            max={batch.availableQty}
                            value={row.qty}
                            onChange={(e) => {
                              const val = Math.max(1, Math.min(batch.availableQty, Number(e.target.value) || 1));
                              const next = [...cart];
                              next[idx] = { ...next[idx], qty: val };
                              setCart(next);
                            }}
                            className="w-14 rounded-lg border border-slate-200 px-2 py-1 text-right font-semibold"
                          />
                        </td>
                        <td className="px-3 py-2.5 text-right">{batch.sellingPrice.toFixed(2)}</td>
                        <td className="px-3 py-2.5 text-right">
                          <input
                            type="number"
                            min={0}
                            max={currentPermissions.applyHighDiscount ? 50 : 10}
                            value={row.discountPct}
                            onChange={(e) => {
                              const maxD = currentPermissions.applyHighDiscount ? 50 : 10;
                              const val = Math.max(0, Math.min(maxD, Number(e.target.value) || 0));
                              const next = [...cart];
                              next[idx] = { ...next[idx], discountPct: val };
                              setCart(next);
                            }}
                            className="w-12 rounded-lg border border-slate-200 px-1.5 py-1 text-right"
                          />
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-600">{row.medicine.gstRate}%</td>
                        <td className="px-3 py-2.5 text-right font-bold text-slate-900">
                          {lineTotal.toFixed(2)}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            onClick={() => setCart(cart.filter((_, i) => i !== idx))}
                            className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Summary & Payment (4 cols) */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-display text-base font-bold text-slate-900">Summary</span>
              <span className="text-[11px] font-medium text-slate-500">GST split (CGST+SGST)</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Subtotal</span>
                <span className="font-semibold text-slate-900">{formatINR(taxableTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>CGST</span>
                <span>{formatINR(cgstTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>SGST</span>
                <span>{formatINR(sgstTotal)}</span>
              </div>
              {discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-{formatINR(discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Round Off</span>
                <span>{roundOff.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900">
                <span>Net Payable</span>
                <span className="text-emerald-700">{formatINR(netRounded)}</span>
              </div>
            </div>

            {hasRestricted && (
              <label className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <input
                  type="checkbox"
                  checked={pharmacistAuth}
                  onChange={(e) => setPharmacistAuth(e.target.checked)}
                  className="mt-0.5 rounded border-amber-400 text-emerald-600"
                />
                <span>
                  <strong className="flex items-center gap-1">
                    <ShieldAlert className="h-3.5 w-3.5" /> Schedule H1/X Authorization
                  </strong>
                  Pharmacist verified prescription for restricted medicine.
                </span>
              </label>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Split">Split Payment</option>
                <option value="Credit">Customer Credit Ledger</option>
              </select>
            </div>

            {paymentMethod === 'Split' && (
              <input
                type="text"
                value={paymentDetails}
                onChange={(e) => setPaymentDetails(e.target.value)}
                placeholder="e.g., Cash ₹200 + UPI ₹150"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            )}

            {paymentMethod === 'UPI' && activeProfile && netRounded > 0 && (
              <div className="flex flex-col items-center rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-center">
                <div className="text-[11px] font-bold text-emerald-800 mb-2">
                  Scan UPI QR • {formatINR(netRounded)}
                </div>
                <div className="rounded-lg bg-white p-2 shadow-xs">
                  <QRCodeSVG value={upiUri} size={110} />
                </div>
                <div className="mt-1.5 text-[10px] text-slate-500">VPA: {activeProfile.upiVpa}</div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 pt-2">
              <button
                onClick={() => submitBill('HELD')}
                disabled={submitting || cart.length === 0}
                className="col-span-1 inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <PauseCircle className="h-3.5 w-3.5" />
                Hold
              </button>
              <button
                onClick={() => submitBill('COMPLETED')}
                disabled={submitting || cart.length === 0}
                className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
              >
                {submitting ? 'Processing...' : 'Generate Bill & Sync Stock'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {generatedInvoice && activeProfile && (
        <InvoiceModal
          invoice={generatedInvoice}
          profile={activeProfile}
          onClose={() => setGeneratedInvoice(null)}
        />
      )}
    </div>
  );
};
