import { Router } from 'express';
import { getDb } from '../db/schema.js';
import { DemoContextRequest, pid, requirePermission, resolveProfileContext } from '../middleware/auth.js';
import { createSaleTransaction, processSaleReturn } from '../services/inventoryService.js';

const router = Router();
router.use(resolveProfileContext);

function mapInvoice(inv: any, items: any[]) {
  return {
    id: inv.id,
    profileId: inv.profile_id,
    invoiceNumber: inv.invoice_number,
    customerId: inv.customer_id,
    customerName: inv.customer_name,
    customerPhone: inv.customer_phone,
    paymentMethod: inv.payment_method,
    paymentDetails: inv.payment_details,
    subtotal: inv.subtotal,
    discountTotal: inv.discount_total,
    taxableTotal: inv.taxable_total,
    cgstTotal: inv.cgst_total,
    sgstTotal: inv.sgst_total,
    roundOff: inv.round_off,
    netAmount: inv.net_amount,
    status: inv.status,
    pharmacistAuthBy: inv.pharmacist_auth_by,
    createdBy: inv.created_by,
    createdAt: inv.created_at,
    items: items.map((i) => ({
      id: i.id,
      medicineId: i.medicine_id,
      medicineName: i.medicine_name,
      batchId: i.batch_id,
      batchNumber: i.batch_number,
      expiryDate: i.expiry_date,
      hsnCode: i.hsn_code,
      qty: i.qty,
      mrp: i.mrp,
      sellingPrice: i.selling_price,
      discountPct: i.discount_pct,
      gstRate: i.gst_rate,
      taxableAmount: i.taxable_amount,
      cgstAmount: i.cgst_amount,
      sgstAmount: i.sgst_amount,
      totalAmount: i.total_amount,
    })),
  };
}

router.get('/invoices', (req: DemoContextRequest, res) => {
  const db = getDb();
  const status = String(req.query.status || '').trim();
  const search = String(req.query.search || '').trim().toLowerCase();

  let sql = 'SELECT * FROM sale_invoices WHERE profile_id = ?';
  const params: any[] = [pid(req)];
  if (status && status !== 'ALL') {
    sql += ' AND status = ?';
    params.push(status);
  }
  if (search) {
    sql += ' AND (LOWER(invoice_number) LIKE ? OR LOWER(customer_name) LIKE ? OR customer_phone LIKE ?)';
    const pat = `%${search}%`;
    params.push(pat, pat, pat);
  }
  sql += ' ORDER BY created_at DESC LIMIT 100';

  const invoices = db.prepare(sql).all(...params) as any[];
  const items = db
    .prepare('SELECT * FROM sale_items WHERE profile_id = ?')
    .all(pid(req)) as any[];

  const byInv = new Map<string, any[]>();
  for (const item of items) {
    const arr = byInv.get(item.invoice_id) || [];
    arr.push(item);
    byInv.set(item.invoice_id, arr);
  }

  res.json(invoices.map((inv) => mapInvoice(inv, byInv.get(inv.id) || [])));
});

router.post('/invoices', requirePermission('posBilling'), (req: DemoContextRequest, res) => {
  const db = getDb();
  try {
    const result = createSaleTransaction(db, {
      profileId: req.profileId!,
      customerId: req.body.customerId,
      customerName: req.body.customerName || 'Walk-in Customer',
      customerPhone: req.body.customerPhone || '',
      paymentMethod: req.body.paymentMethod || 'Cash',
      paymentDetails: req.body.paymentDetails || '',
      pharmacistAuthBy: req.body.pharmacistAuthBy || (req.staffRole === 'Pharmacist' || req.staffRole === 'Owner' ? req.staffRole : null),
      status: req.body.status === 'HELD' ? 'HELD' : 'COMPLETED',
      createdBy: req.staffRole || 'Owner',
      items: req.body.items,
    });
    const items = db.prepare('SELECT * FROM sale_items WHERE invoice_id = ?').all(result.id) as any[];
    res.status(201).json(mapInvoice(result, items));
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/invoices/:id/resume', requirePermission('posBilling'), (req: DemoContextRequest, res) => {
  const db = getDb();
  const held = db
    .prepare("SELECT * FROM sale_invoices WHERE id = ? AND profile_id = ? AND status = 'HELD'")
    .get(String(req.params.id), pid(req)) as any;
  if (!held) {
    res.status(404).json({ error: 'Held bill not found' });
    return;
  }
  const items = db.prepare('SELECT * FROM sale_items WHERE invoice_id = ?').all(held.id) as any[];

  try {
    // Delete held draft and create completed atomic sale
    db.prepare('DELETE FROM sale_invoices WHERE id = ?').run(held.id);
    const completed = createSaleTransaction(db, {
      profileId: req.profileId!,
      customerId: held.customer_id,
      customerName: held.customer_name,
      customerPhone: held.customer_phone,
      paymentMethod: req.body.paymentMethod || held.payment_method,
      paymentDetails: req.body.paymentDetails || held.payment_details,
      pharmacistAuthBy: req.body.pharmacistAuthBy || (req.staffRole === 'Pharmacist' || req.staffRole === 'Owner' ? req.staffRole : null),
      status: 'COMPLETED',
      createdBy: req.staffRole || 'Owner',
      items: items.map((i) => ({
        medicineId: i.medicine_id,
        batchId: i.batch_id,
        qty: i.qty,
        discountPct: i.discount_pct,
      })),
    });
    const finalItems = db.prepare('SELECT * FROM sale_items WHERE invoice_id = ?').all(completed.id) as any[];
    res.json(mapInvoice(completed, finalItems));
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/invoices/:id/return', requirePermission('cancelOrReturnBill'), (req: DemoContextRequest, res) => {
  const db = getDb();
  try {
    const result = processSaleReturn(
      db,
      pid(req),
      String(req.params.id),
      req.staffRole || 'Owner',
      req.body.reason || 'Customer sales return'
    );
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
