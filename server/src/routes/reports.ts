import { Router } from 'express';
import { getDb } from '../db/schema.js';
import { DemoContextRequest, pid, resolveProfileContext } from '../middleware/auth.js';

const router = Router();
router.use(resolveProfileContext);

router.get('/dashboard', (req: DemoContextRequest, res) => {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  const monthPrefix = today.slice(0, 7);

  const completedSales = db
    .prepare("SELECT * FROM sale_invoices WHERE profile_id = ? AND status = 'COMPLETED'")
    .all(pid(req)) as any[];
  const returnedSales = db
    .prepare("SELECT * FROM sale_invoices WHERE profile_id = ? AND status = 'RETURNED'")
    .all(pid(req)) as any[];

  const todaySales = completedSales
    .filter((s) => s.created_at.slice(0, 10) === today)
    .reduce((sum, s) => sum + s.net_amount, 0);
  const monthlySales = completedSales
    .filter((s) => s.created_at.slice(0, 7) === monthPrefix)
    .reduce((sum, s) => sum + s.net_amount, 0);
  const totalRevenue = completedSales.reduce((sum, s) => sum + s.net_amount, 0);
  const totalTaxable = completedSales.reduce((sum, s) => sum + s.taxable_total, 0);
  const totalGst = completedSales.reduce((sum, s) => sum + s.cgst_total + s.sgst_total, 0);
  const totalDiscounts = completedSales.reduce((sum, s) => sum + s.discount_total, 0);
  const refundsTotal = returnedSales.reduce((sum, s) => sum + s.net_amount, 0);
  const avgBillValue = completedSales.length ? +(totalRevenue / completedSales.length).toFixed(2) : 0;

  // Payment breakdown
  const paymentMixMap = new Map<string, number>();
  for (const s of completedSales) {
    paymentMixMap.set(s.payment_method, (paymentMixMap.get(s.payment_method) || 0) + s.net_amount);
  }
  const paymentMix = Array.from(paymentMixMap.entries()).map(([method, amount]) => ({
    method,
    amount: +amount.toFixed(2),
  }));

  // Daily sales for last 7 days
  const dailyMap = new Map<string, number>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dailyMap.set(d.toISOString().slice(0, 10), 0);
  }
  for (const s of completedSales) {
    const day = s.created_at.slice(0, 10);
    if (dailyMap.has(day)) {
      dailyMap.set(day, (dailyMap.get(day) || 0) + s.net_amount);
    }
  }
  const dailySales = Array.from(dailyMap.entries()).map(([date, sales]) => ({
    date: date.slice(5),
    sales: +sales.toFixed(2),
  }));

  // Category & Top products + Estimated Gross Margin (strictly from real sale_items & batch purchase_price)
  const saleItems = db
    .prepare(`
      SELECT si.*, m.category, b.purchase_price
      FROM sale_items si
      JOIN sale_invoices inv ON inv.id = si.invoice_id
      JOIN medicines m ON m.id = si.medicine_id
      JOIN batches b ON b.id = si.batch_id
      WHERE si.profile_id = ? AND inv.status = 'COMPLETED'
    `)
    .all(pid(req)) as any[];

  const catMap = new Map<string, number>();
  const prodMap = new Map<string, { name: string; qty: number; revenue: number }>();
  let totalCostEstimate = 0;

  for (const si of saleItems) {
    catMap.set(si.category, (catMap.get(si.category) || 0) + si.total_amount);
    const existing = prodMap.get(si.medicine_id) || { name: si.medicine_name, qty: 0, revenue: 0 };
    existing.qty += si.qty;
    existing.revenue += si.total_amount;
    prodMap.set(si.medicine_id, existing);
    totalCostEstimate += si.purchase_price * si.qty;
  }

  const categorySales = Array.from(catMap.entries())
    .map(([category, amount]) => ({ category, amount: +amount.toFixed(2) }))
    .sort((a, b) => b.amount - a.amount);

  const topProducts = Array.from(prodMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  // Inventory valuation & counts
  const invStats = db
    .prepare(`
      SELECT COUNT(DISTINCT m.id) as total_products,
             COALESCE(SUM(CASE WHEN b.expiry_date > ? THEN b.available_qty ELSE 0 END), 0) as total_units,
             COALESCE(SUM(CASE WHEN b.expiry_date > ? THEN b.available_qty * b.purchase_price ELSE 0 END), 0) as cost_valuation,
             COALESCE(SUM(CASE WHEN b.expiry_date > ? THEN b.available_qty * b.mrp ELSE 0 END), 0) as mrp_valuation
      FROM medicines m
      LEFT JOIN batches b ON b.medicine_id = m.id AND b.profile_id = m.profile_id
      WHERE m.profile_id = ? AND m.is_active = 1
    `)
    .get(today, today, today, pid(req)) as any;

  const purchaseTotals = db
    .prepare('SELECT COALESCE(SUM(total_amount), 0) as total FROM purchase_invoices WHERE profile_id = ?')
    .get(pid(req)) as { total: number };
  const custOutstanding = db
    .prepare('SELECT COALESCE(SUM(outstanding_balance), 0) as total FROM customers WHERE profile_id = ?')
    .get(pid(req)) as { total: number };
  const supOutstanding = db
    .prepare('SELECT COALESCE(SUM(outstanding_balance), 0) as total FROM suppliers WHERE profile_id = ?')
    .get(pid(req)) as { total: number };

  const estimatedGrossProfit = +(totalTaxable - totalCostEstimate).toFixed(2);

  res.json({
    kpis: {
      todaySales: +todaySales.toFixed(2),
      monthlySales: +monthlySales.toFixed(2),
      totalRevenue: +totalRevenue.toFixed(2),
      totalTaxable: +totalTaxable.toFixed(2),
      totalGst: +totalGst.toFixed(2),
      totalDiscounts: +totalDiscounts.toFixed(2),
      refundsTotal: +refundsTotal.toFixed(2),
      invoiceCount: completedSales.length,
      avgBillValue,
      purchaseTotal: +purchaseTotals.total.toFixed(2),
      estimatedGrossProfit,
      customerOutstanding: +custOutstanding.total.toFixed(2),
      supplierOutstanding: +supOutstanding.total.toFixed(2),
      totalProducts: invStats.total_products,
      totalUnits: invStats.total_units,
      inventoryCostValuation: +invStats.cost_valuation.toFixed(2),
      inventoryMrpValuation: +invStats.mrp_valuation.toFixed(2),
    },
    dailySales,
    paymentMix,
    categorySales,
    topProducts,
  });
});

router.get('/gst-summary', (req: DemoContextRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT si.gst_rate,
             SUM(si.taxable_amount) as taxable,
             SUM(si.cgst_amount) as cgst,
             SUM(si.sgst_amount) as sgst,
             SUM(si.total_amount) as total
      FROM sale_items si
      JOIN sale_invoices inv ON inv.id = si.invoice_id
      WHERE si.profile_id = ? AND inv.status = 'COMPLETED'
      GROUP BY si.gst_rate
      ORDER BY si.gst_rate ASC
    `)
    .all(pid(req));
  res.json(rows);
});

export default router;
