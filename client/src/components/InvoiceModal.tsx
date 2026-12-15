import React, { useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import type { PharmacyProfile, SaleInvoice } from '../../../shared/types';
import { formatDateTime, formatINR } from '../lib/format';
import { downloadInvoicePDF } from '../lib/export';

interface InvoiceModalProps {
  invoice: SaleInvoice;
  profile: PharmacyProfile;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ invoice, profile, onClose }) => {
  const [format, setFormat] = useState<'a4' | '80mm' | '58mm'>('a4');

  const containerWidth =
    format === 'a4' ? 'max-w-3xl' : format === '80mm' ? 'max-w-[340px]' : 'max-w-[260px]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-2xl">
        {/* Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-800">Invoice Preview</span>
            <div className="ml-2 flex rounded-lg bg-slate-100 p-1 text-xs font-medium">
              {(['a4', '80mm', '58mm'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  className={`rounded-md px-2.5 py-1 uppercase transition ${
                    format === f ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f === 'a4' ? 'A4 GST' : `${f} Thermal`}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => downloadInvoicePDF(invoice, profile)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              PDF
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Body */}
        <div className="overflow-y-auto bg-slate-100 p-6">
          <div
            className={`mx-auto rounded-lg bg-white p-6 shadow-xs ${containerWidth} ${
              format !== 'a4' ? 'font-mono text-[11px]' : 'text-xs'
            }`}
          >
            <div className="border-b border-dashed border-slate-300 pb-3 text-center">
              <div className="text-base font-bold text-slate-900">{profile.name}</div>
              <div className="text-slate-600">
                {profile.address}, {profile.city} - {profile.pincode}
              </div>
              <div className="text-slate-600">
                Ph: {profile.phone} | GSTIN: {profile.gstin}
              </div>
              <div className="text-[10px] text-slate-500">DL: {profile.drugLicenceNo}</div>
            </div>

            <div className="my-3 flex flex-wrap justify-between gap-2 border-b border-dashed border-slate-300 pb-2">
              <div>
                <div>
                  <span className="font-semibold">Bill No:</span> {invoice.invoiceNumber}
                </div>
                <div>
                  <span className="font-semibold">Patient:</span> {invoice.customerName}
                </div>
                {invoice.customerPhone && (
                  <div>
                    <span className="font-semibold">Phone:</span> {invoice.customerPhone}
                  </div>
                )}
              </div>
              <div className="text-right">
                <div>{formatDateTime(invoice.createdAt)}</div>
                <div>
                  <span className="font-semibold">Mode:</span> {invoice.paymentMethod}
                </div>
                <div>
                  <span className="font-semibold">Status:</span> {invoice.status}
                </div>
              </div>
            </div>

            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-300 text-left text-slate-600">
                  <th className="py-1.5">Item</th>
                  {format === 'a4' && <th className="py-1.5">Batch</th>}
                  {format === 'a4' && <th className="py-1.5">Exp</th>}
                  <th className="py-1.5 text-right">Qty</th>
                  <th className="py-1.5 text-right">Rate</th>
                  {format === 'a4' && <th className="py-1.5 text-right">GST</th>}
                  <th className="py-1.5 text-right">Amt</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-100">
                    <td className="py-1.5 pr-2 font-medium text-slate-800">
                      {item.medicineName}
                      {format !== 'a4' && (
                        <div className="text-[9px] text-slate-500">
                          B:{item.batchNumber} E:{item.expiryDate.slice(0, 7)}
                        </div>
                      )}
                    </td>
                    {format === 'a4' && <td className="py-1.5">{item.batchNumber}</td>}
                    {format === 'a4' && <td className="py-1.5">{item.expiryDate.slice(0, 7)}</td>}
                    <td className="py-1.5 text-right">{item.qty}</td>
                    <td className="py-1.5 text-right">{item.sellingPrice.toFixed(2)}</td>
                    {format === 'a4' && <td className="py-1.5 text-right">{item.gstRate}%</td>}
                    <td className="py-1.5 text-right font-semibold">{item.totalAmount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-3 space-y-1 border-t border-dashed border-slate-300 pt-2 text-right">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Amount</span>
                <span>{formatINR(invoice.taxableTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>CGST + SGST</span>
                <span>{formatINR(invoice.cgstTotal + invoice.sgstTotal)}</span>
              </div>
              {invoice.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-{formatINR(invoice.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Round Off</span>
                <span>{invoice.roundOff.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-300 pt-1.5 text-sm font-bold text-slate-900">
                <span>NET PAYABLE</span>
                <span>{formatINR(invoice.netAmount)}</span>
              </div>
            </div>

            <div className="mt-4 border-t border-dashed border-slate-300 pt-2 text-center text-[10px] text-slate-500">
              <div>Pharmacist: {profile.pharmacistName} ({profile.pharmacistRegNo})</div>
              <div className="mt-0.5 font-semibold text-emerald-700">
                FICTIONAL DEMO INVOICE — HILLSBUZZ PHARMACY SUITE
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
