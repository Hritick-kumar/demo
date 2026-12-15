import { Router } from 'express';
import crypto from 'node:crypto';
import { getDb } from '../db/schema.js';
import { DemoContextRequest, pid, requirePermission, resolveProfileContext } from '../middleware/auth.js';
import { createPurchaseTransaction } from '../services/inventoryService.js';

const router = Router();
router.use(resolveProfileContext);

router.get('/suppliers', (req: DemoContextRequest, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM suppliers WHERE profile_id = ? ORDER BY name ASC').all(pid(req));
  res.json(
    rows.map((r: any) => ({
      id: r.id,
      profileId: r.profile_id,
      name: r.name,
      contactPerson: r.contact_person,
      phone: r.phone,
      email: r.email,
      address: r.address,
      gstin: r.gstin,
      drugLicenceNo: r.drug_licence_no,
      paymentTerms: r.payment_terms,
      outstandingBalance: r.outstanding_balance,
    }))
  );
});

router.post('/suppliers', requirePermission('manageSuppliers'), (req: DemoContextRequest, res) => {
  const db = getDb();
  const b = req.body;
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO suppliers (
      id, profile_id, name, contact_person, phone, email, address, gstin, drug_licence_no, payment_terms, outstanding_balance
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
  `).run(
    id,
    req.profileId ? pid(req) : '',
    b.name,
    b.contactPerson || '',
    b.phone || '',
    b.email || '',
    b.address || '',
    b.gstin || '',
    b.drugLicenceNo || '',
    b.paymentTerms || '30 Days Credit'
  );
  const row = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(id) as any;
  res.status(201).json({
    id: row.id,
    profileId: row.profile_id,
    name: row.name,
    contactPerson: row.contact_person,
    phone: row.phone,
    email: row.email,
    address: row.address,
    gstin: row.gstin,
    drugLicenceNo: row.drug_licence_no,
    paymentTerms: row.payment_terms,
    outstandingBalance: row.outstanding_balance,
  });
});

router.get('/invoices', (req: DemoContextRequest, res) => {
  const db = getDb();
  const purchases = db
    .prepare('SELECT * FROM purchase_invoices WHERE profile_id = ? ORDER BY created_at DESC LIMIT 100')
    .all(pid(req)) as any[];
  const items = db.prepare('SELECT * FROM purchase_items WHERE profile_id = ?').all(pid(req)) as any[];
  const byPur = new Map<string, any[]>();
  for (const item of items) {
    const arr = byPur.get(item.purchase_id) || [];
    arr.push(item);
    byPur.set(item.purchase_id, arr);
  }
  res.json(
    purchases.map((p) => ({
      id: p.id,
      profileId: p.profile_id,
      invoiceNumber: p.invoice_number,
      supplierId: p.supplier_id,
      supplierName: p.supplier_name,
      invoiceDate: p.invoice_date,
      subtotal: p.subtotal,
      gstTotal: p.gst_total,
      totalAmount: p.total_amount,
      paidAmount: p.paid_amount,
      status: p.status,
      createdBy: p.created_by,
      createdAt: p.created_at,
      items: (byPur.get(p.id) || []).map((i) => ({
        id: i.id,
        medicineId: i.medicine_id,
        medicineName: i.medicine_name,
        batchNumber: i.batch_number,
        mfgDate: i.mfg_date,
        expiryDate: i.expiry_date,
        qty: i.qty,
        purchasePrice: i.purchase_price,
        mrp: i.mrp,
        sellingPrice: i.selling_price,
        gstRate: i.gst_rate,
        taxableAmount: i.taxable_amount,
        gstAmount: i.gst_amount,
        totalAmount: i.total_amount,
      })),
    }))
  );
});

router.post('/invoices', requirePermission('managePurchases'), (req: DemoContextRequest, res) => {
  const db = getDb();
  try {
    const result = createPurchaseTransaction(db, {
      profileId: req.profileId!,
      supplierId: req.body.supplierId,
      invoiceNumber: req.body.invoiceNumber || `PINV-${Date.now().toString().slice(-6)}`,
      invoiceDate: req.body.invoiceDate || new Date().toISOString().slice(0, 10),
      paidAmount: Number(req.body.paidAmount ?? 0),
      createdBy: req.staffRole || 'Owner',
      items: req.body.items,
    });
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
