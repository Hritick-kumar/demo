import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useDemo } from '../../context/DemoContext';
import { apiFetch } from '../../lib/api';
import { formatINR } from '../../lib/format';
import { exportToExcel } from '../../lib/export';

export const Reports: React.FC = () => {
  const { activeProfile, currentPermissions, staffRole } = useDemo();
  const [dashboard, setDashboard] = useState<any>(null);
  const [gstRows, setGstRows] = useState<any[]>([]);

  useEffect(() => {
    if (!activeProfile) return;
    Promise.all([apiFetch('/reports/dashboard'), apiFetch<any[]>('/reports/gst-summary')]).then(([d, g]) => {
      setDashboard(d);
      setGstRows(g);
    });
  }, [activeProfile]);

  if (!currentPermissions.viewFinancialReports) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm font-semibold text-amber-900">
        Role '{staffRole}' does not have access to Financial &amp; Margin Reports. Switch to Owner, Store Manager, or Accountant.
      </div>
    );
  }

  if (!dashboard) return <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />;

  const { kpis, categorySales } = dashboard;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Sales Reports &amp; GST Analytics</h1>
          <p className="text-xs text-slate-500">
            Clear separation of Gross Collections, Taxable Sales, GST Collected, Refunds &amp; Estimated Gross Profit
          </p>
        </div>
        <button
          onClick={() =>
            exportToExcel(
              `${activeProfile?.slug || 'pharmacy'}-gst-report`,
              'GST Summary',
              gstRows.map((r) => ({
                'GST Rate %': r.gst_rate,
                'Taxable Sales (INR)': Number(r.taxable).toFixed(2),
                'CGST (INR)': Number(r.cgst).toFixed(2),
                'SGST (INR)': Number(r.sgst).toFixed(2),
                'Total Invoice Value (INR)': Number(r.total).toFixed(2),
              }))
            )
          }
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Download className="h-3.5 w-3.5" /> Export GST Report (Excel)
        </button>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] text-slate-500">Total Collections</div>
          <div className="mt-1 text-lg font-extrabold text-slate-900">{formatINR(kpis.totalRevenue)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] text-slate-500">Taxable Sales</div>
          <div className="mt-1 text-lg font-extrabold text-slate-900">{formatINR(kpis.totalTaxable)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] text-slate-500">Total GST Collected</div>
          <div className="mt-1 text-lg font-extrabold text-teal-700">{formatINR(kpis.totalGst)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] text-slate-500">Est. Gross Profit</div>
          <div className="mt-1 text-lg font-extrabold text-emerald-700">{formatINR(kpis.estimatedGrossProfit)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] text-slate-500">Sales Returns / Refunds</div>
          <div className="mt-1 text-lg font-extrabold text-rose-600">{formatINR(kpis.refundsTotal)}</div>
        </div>
      </div>

      {/* GST Summary Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="font-display text-sm font-bold text-slate-900 mb-3">GST Slab Summary</h3>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-2.5">GST Rate</th>
              <th className="px-4 py-2.5 text-right">Taxable Value</th>
              <th className="px-4 py-2.5 text-right">CGST</th>
              <th className="px-4 py-2.5 text-right">SGST</th>
              <th className="px-4 py-2.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {gstRows.map((r) => (
              <tr key={r.gst_rate}>
                <td className="px-4 py-2.5 font-bold text-slate-900">{r.gst_rate}%</td>
                <td className="px-4 py-2.5 text-right">{formatINR(r.taxable)}</td>
                <td className="px-4 py-2.5 text-right">{formatINR(r.cgst)}</td>
                <td className="px-4 py-2.5 text-right">{formatINR(r.sgst)}</td>
                <td className="px-4 py-2.5 text-right font-bold text-slate-900">{formatINR(r.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Category-wise Sales Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="font-display text-sm font-bold text-slate-900 mb-4">Category-wise Revenue</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categorySales} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="category" width={140} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(val: any) => formatINR(Number(val))} />
              <Bar dataKey="amount" fill="#0d9488" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
