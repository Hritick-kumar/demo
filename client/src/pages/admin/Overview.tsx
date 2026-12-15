import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  IndianRupee,
  Receipt,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDemo } from '../../context/DemoContext';
import { apiFetch } from '../../lib/api';
import { formatDateTime, formatINR } from '../../lib/format';
import type { SyncLog } from '../../../../shared/types';

const COLORS = ['#059669', '#0d9488', '#14b8a6', '#f59e0b', '#6366f1'];

export const Overview: React.FC = () => {
  const { activeProfile } = useDemo();
  const [dashboard, setDashboard] = useState<any>(null);
  const [alerts, setAlerts] = useState<any>(null);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeProfile) return;
    setLoading(true);
    Promise.all([
      apiFetch('/reports/dashboard'),
      apiFetch('/inventory/alerts'),
      apiFetch<SyncLog[]>('/inventory/sync-logs'),
    ])
      .then(([d, a, s]) => {
        setDashboard(d);
        setAlerts(a);
        setSyncLogs(s);
      })
      .finally(() => setLoading(false));
  }, [activeProfile]);

  if (loading || !dashboard) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  const { kpis, dailySales, paymentMix, categorySales, topProducts } = dashboard;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {activeProfile?.name} — Overview
          </h1>
          <p className="text-xs text-slate-500">
            Real-time metrics calculated from {activeProfile?.name} transactions &amp; live inventory
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/pos"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            New POS Bill
          </Link>
          {activeProfile && (
            <Link
              to={`/store/${activeProfile.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Public Storefront
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Revenue ({kpis.invoiceCount} Bills)</span>
            <IndianRupee className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{formatINR(kpis.totalRevenue)}</div>
          <div className="mt-1 text-xs text-emerald-700">
            Today: {formatINR(kpis.todaySales)} • Avg Bill: {formatINR(kpis.avgBillValue)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Est. Gross Profit (Excl. GST)</span>
            <TrendingUp className="h-4 w-4 text-teal-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatINR(kpis.estimatedGrossProfit)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Taxable: {formatINR(kpis.totalTaxable)} • GST: {formatINR(kpis.totalGst)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Inventory Valuation (Cost)</span>
            <Boxes className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatINR(kpis.inventoryCostValuation)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {kpis.totalProducts} Products • {kpis.totalUnits} Valid Units
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Stock &amp; Expiry Alerts</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {(alerts?.expired?.length || 0) + (alerts?.exp30?.length || 0) + (alerts?.lowStock?.length || 0) + (alerts?.outOfStock?.length || 0)}
          </div>
          <div className="mt-1 text-xs text-amber-700">
            {alerts?.expired?.length || 0} Expired • {alerts?.exp30?.length || 0} Exp ≤30d •{' '}
            {alerts?.outOfStock?.length || 0} Out • {alerts?.lowStock?.length || 0} Low
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <h3 className="font-display text-sm font-bold text-slate-900">Daily Sales (Last 7 Days)</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val: any) => formatINR(Number(val))} />
                <Bar dataKey="sales" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-display text-sm font-bold text-slate-900">Sales by Payment Method</h3>
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={paymentMix} dataKey="amount" nameKey="method" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {paymentMix.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => formatINR(Number(val))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs">
            {paymentMix.map((pm: any, i: number) => (
              <div key={pm.method} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="font-medium text-slate-700">{pm.method}:</span>
                <span className="font-bold text-slate-900">{formatINR(pm.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Products + Live Sync Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900">Top Selling Medicines</h3>
            <Receipt className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-3 divide-y divide-slate-100">
            {topProducts.map((tp: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <div className="font-semibold text-slate-800">{tp.name}</div>
                  <div className="text-slate-500">{tp.qty} units sold</div>
                </div>
                <div className="font-bold text-emerald-700">{formatINR(tp.revenue)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display flex items-center gap-2 text-sm font-bold text-slate-900">
              <RefreshCw className="h-4 w-4 text-emerald-600" />
              Automatic Website Sync Log
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
              <Activity className="h-3 w-3" /> Real-time
            </span>
          </div>
          <div className="mt-3 max-h-60 space-y-2 overflow-y-auto">
            {syncLogs.slice(0, 8).map((log) => (
              <div key={log.id} className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-700">{log.eventType}</span>
                  <span className="text-[11px] text-slate-400">{formatDateTime(log.createdAt)}</span>
                </div>
                <div className="mt-0.5 text-slate-700">{log.summary}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
