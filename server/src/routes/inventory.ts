import { Router } from 'express';
import crypto from 'node:crypto';
import { getDb } from '../db/schema.js';
import { DemoContextRequest, pid, requirePermission, resolveProfileContext } from '../middleware/auth.js';
import { adjustBatchStock } from '../services/inventoryService.js';

const router = Router();
router.use(resolveProfileContext);

function mapMedRow(m: any, batches: any[]) {
  const today = new Date().toISOString().slice(0, 10);
  const validBatches = batches.filter((b) => b.expiry_date > today && b.available_qty > 0);
  const totalAvailableQty = validBatches.reduce((sum, b) => sum + b.available_qty, 0);
  const sortedValid = [...validBatches].sort((a, b) => a.expiry_date.localeCompare(b.expiry_date));

  return {
    id: m.id,
    profileId: m.profile_id,
    name: m.name,
    brand: m.brand,
    genericName: m.generic_name,
    manufacturer: m.manufacturer,
    composition: m.composition,
    category: m.category,
    dosageForm: m.dosage_form,
    strength: m.strength,
    hsnCode: m.hsn_code,
    gstRate: m.gst_rate,
    barcode: m.barcode,
    prescriptionRequired: Boolean(m.prescription_required),
    scheduleClass: m.schedule_class,
    isActive: Boolean(m.is_active),
    isPublic: Boolean(m.is_public),
    minStockAlert: m.min_stock_alert,
    updatedAt: m.updated_at,
    totalAvailableQty,
    nearestExpiry: sortedValid[0]?.expiry_date ?? null,
    lowestSellingPrice: sortedValid[0]?.selling_price ?? batches[0]?.selling_price ?? null,
    highestMrp: batches.length ? Math.max(...batches.map((b) => b.mrp)) : null,
    batches: batches.map((b) => ({
      id: b.id,
      profileId: b.profile_id,
      medicineId: b.medicine_id,
      batchNumber: b.batch_number,
      mfgDate: b.mfg_date,
      expiryDate: b.expiry_date,
      purchasePrice: b.purchase_price,
      mrp: b.mrp,
      sellingPrice: b.selling_price,
      initialQty: b.initial_qty,
      availableQty: b.available_qty,
      supplierId: b.supplier_id,
      purchaseInvoiceRef: b.purchase_invoice_ref,
      createdAt: b.created_at,
    })),
  };
}

router.get('/medicines', (req: DemoContextRequest, res) => {
  const db = getDb();
  const search = String(req.query.search || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim();

  let sql = 'SELECT * FROM medicines WHERE profile_id = ?';
  const params: any[] = [pid(req)];

  if (search) {
    sql += ' AND (LOWER(name) LIKE ? OR LOWER(generic_name) LIKE ? OR LOWER(brand) LIKE ? OR barcode LIKE ?)';
    const pat = `%${search}%`;
    params.push(pat, pat, pat, pat);
  }
  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  sql += ' ORDER BY name ASC';

  const meds = db.prepare(sql).all(...params) as any[];
  const batches = db
    .prepare('SELECT * FROM batches WHERE profile_id = ? ORDER BY expiry_date ASC')
    .all(pid(req)) as any[];

  const batchByMed = new Map<string, any[]>();
  for (const b of batches) {
    const arr = batchByMed.get(b.medicine_id) || [];
    arr.push(b);
    batchByMed.set(b.medicine_id, arr);
  }

  res.json(meds.map((m) => mapMedRow(m, batchByMed.get(m.id) || [])));
});

router.post('/medicines', requirePermission('manageMedicines'), (req: DemoContextRequest, res) => {
  const db = getDb();
  const b = req.body;
  const now = new Date().toISOString();
  const medId = crypto.randomUUID();

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      INSERT INTO medicines (
        id, profile_id, name, brand, generic_name, manufacturer, composition,
        category, dosage_form, strength, hsn_code, gst_rate, barcode,
        prescription_required, schedule_class, is_active, is_public, min_stock_alert, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      medId,
      pid(req),
      b.name,
      b.brand || 'Generic',
      b.genericName || b.name,
      b.manufacturer || b.brand || 'Pharma Co',
      b.composition || '',
      b.category || 'General',
      b.dosageForm || 'Tablet',
      b.strength || '',
      b.hsnCode || '30049099',
      Number(b.gstRate ?? 12),
      b.barcode || String(Math.floor(8900000000 + Math.random() * 99999999)),
      b.prescriptionRequired ? 1 : 0,
      b.scheduleClass || 'OTC',
      b.isActive !== false ? 1 : 0,
      b.isPublic !== false ? 1 : 0,
      Number(b.minStockAlert ?? 15),
      now
    );

    if (b.initialBatch && Number(b.initialBatch.qty) > 0) {
      const batchId = crypto.randomUUID();
      const qty = Number(b.initialBatch.qty);
      db.prepare(`
        INSERT INTO batches (
          id, profile_id, medicine_id, batch_number, mfg_date, expiry_date,
          purchase_price, mrp, selling_price, initial_qty, available_qty,
          supplier_id, purchase_invoice_ref, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 'OPENING-ENTRY', ?)
      `).run(
        batchId,
        pid(req),
        medId,
        b.initialBatch.batchNumber || `B-${Date.now().toString().slice(-5)}`,
        b.initialBatch.mfgDate || now.slice(0, 10),
        b.initialBatch.expiryDate,
        Number(b.initialBatch.purchasePrice),
        Number(b.initialBatch.mrp),
        Number(b.initialBatch.sellingPrice),
        qty,
        qty,
        now
      );

      db.prepare(`
        INSERT INTO stock_movements (
          id, profile_id, medicine_id, batch_id, transaction_type, qty_change,
          previous_qty, new_qty, performed_by, reason, reference_doc, created_at
        ) VALUES (?, ?, ?, ?, 'OPENING', ?, 0, ?, ?, 'New medicine opening stock', 'OPENING-ENTRY', ?)
      `).run(crypto.randomUUID(), pid(req), medId, batchId, qty, qty, req.staffRole || 'Owner', now);
    }

    db.prepare('UPDATE profiles SET last_synced_at = ? WHERE id = ?').run(now, pid(req));
    db.prepare(`
      INSERT INTO sync_logs (id, profile_id, event_type, summary, status, created_at)
      VALUES (?, ?, 'MEDICINE_ADD_SYNC', ?, 'SUCCESS', ?)
    `).run(crypto.randomUUID(), pid(req), `Added medicine '${b.name}' & synced to public catalogue`, now);

    db.exec('COMMIT');

    const med = db.prepare('SELECT * FROM medicines WHERE id = ?').get(medId);
    const batches = db.prepare('SELECT * FROM batches WHERE medicine_id = ?').all(medId);
    res.status(201).json(mapMedRow(med, batches));
  } catch (err: any) {
    db.exec('ROLLBACK');
    res.status(400).json({ error: err.message });
  }
});

router.patch('/medicines/:id', requirePermission('manageMedicines'), (req: DemoContextRequest, res) => {
  const db = getDb();
  const medId = String(req.params.id);
  const med = db.prepare('SELECT * FROM medicines WHERE id = ? AND profile_id = ?').get(medId, pid(req)) as any;
  if (!med) {
    res.status(404).json({ error: 'Medicine not found in this pharmacy profile' });
    return;
  }
  const b = req.body;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE medicines SET
      name = ?, brand = ?, generic_name = ?, manufacturer = ?, composition = ?,
      category = ?, dosage_form = ?, strength = ?, hsn_code = ?, gst_rate = ?,
      barcode = ?, prescription_required = ?, schedule_class = ?,
      is_active = ?, is_public = ?, min_stock_alert = ?, updated_at = ?
    WHERE id = ? AND profile_id = ?
  `).run(
    b.name ?? med.name,
    b.brand ?? med.brand,
    b.genericName ?? med.generic_name,
    b.manufacturer ?? med.manufacturer,
    b.composition ?? med.composition,
    b.category ?? med.category,
    b.dosageForm ?? med.dosage_form,
    b.strength ?? med.strength,
    b.hsnCode ?? med.hsn_code,
    b.gstRate ?? med.gst_rate,
    b.barcode ?? med.barcode,
    b.prescriptionRequired !== undefined ? (b.prescriptionRequired ? 1 : 0) : med.prescription_required,
    b.scheduleClass ?? med.schedule_class,
    b.isActive !== undefined ? (b.isActive ? 1 : 0) : med.is_active,
    b.isPublic !== undefined ? (b.isPublic ? 1 : 0) : med.is_public,
    b.minStockAlert ?? med.min_stock_alert,
    now,
    medId,
    pid(req)
  );

  db.prepare('UPDATE profiles SET last_synced_at = ? WHERE id = ?').run(now, pid(req));
  const updated = db.prepare('SELECT * FROM medicines WHERE id = ?').get(medId);
  const batches = db.prepare('SELECT * FROM batches WHERE medicine_id = ?').all(medId);
  res.json(mapMedRow(updated, batches));
});

router.get('/alerts', (req: DemoContextRequest, res) => {
  const db = getDb();
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const d30 = new Date(today);
  d30.setDate(d30.getDate() + 30);
  const d60 = new Date(today);
  d60.setDate(d60.getDate() + 60);
  const d90 = new Date(today);
  d90.setDate(d90.getDate() + 90);

  const batches = db
    .prepare(`
      SELECT b.*, m.name as medicine_name, m.brand, m.category
      FROM batches b
      JOIN medicines m ON m.id = b.medicine_id
      WHERE b.profile_id = ? AND b.available_qty > 0
      ORDER BY b.expiry_date ASC
    `)
    .all(pid(req)) as any[];

  const expired = batches.filter((b) => b.expiry_date <= todayStr);
  const exp30 = batches.filter((b) => b.expiry_date > todayStr && b.expiry_date <= d30.toISOString().slice(0, 10));
  const exp60 = batches.filter((b) => b.expiry_date > d30.toISOString().slice(0, 10) && b.expiry_date <= d60.toISOString().slice(0, 10));
  const exp90 = batches.filter((b) => b.expiry_date > d60.toISOString().slice(0, 10) && b.expiry_date <= d90.toISOString().slice(0, 10));

  const medStock = db
    .prepare(`
      SELECT m.id, m.name, m.brand, m.category, m.min_stock_alert,
             COALESCE(SUM(CASE WHEN b.expiry_date > ? THEN b.available_qty ELSE 0 END), 0) as valid_qty
      FROM medicines m
      LEFT JOIN batches b ON b.medicine_id = m.id AND b.profile_id = m.profile_id
      WHERE m.profile_id = ? AND m.is_active = 1
      GROUP BY m.id
    `)
    .all(todayStr, pid(req)) as any[];

  const outOfStock = medStock.filter((m) => m.valid_qty <= 0);
  const lowStock = medStock.filter((m) => m.valid_qty > 0 && m.valid_qty <= m.min_stock_alert);

  res.json({ expired, exp30, exp60, exp90, outOfStock, lowStock });
});

router.post('/adjust', requirePermission('adjustInventory'), (req: DemoContextRequest, res) => {
  const db = getDb();
  try {
    const result = adjustBatchStock(db, {
      profileId: req.profileId!,
      batchId: req.body.batchId,
      qtyChange: Number(req.body.qtyChange),
      transactionType: req.body.transactionType || 'ADJUSTMENT',
      reason: req.body.reason || 'Manual stock verification',
      performedBy: req.staffRole || 'Owner',
    });
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/movements', (req: DemoContextRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT sm.*, m.name as medicine_name, b.batch_number
      FROM stock_movements sm
      JOIN medicines m ON m.id = sm.medicine_id
      JOIN batches b ON b.id = sm.batch_id
      WHERE sm.profile_id = ?
      ORDER BY sm.created_at DESC
      LIMIT 150
    `)
    .all(pid(req));
  res.json(
    rows.map((r: any) => ({
      id: r.id,
      profileId: r.profile_id,
      medicineId: r.medicine_id,
      medicineName: r.medicine_name,
      batchId: r.batch_id,
      batchNumber: r.batch_number,
      transactionType: r.transaction_type,
      qtyChange: r.qty_change,
      previousQty: r.previous_qty,
      newQty: r.new_qty,
      performedBy: r.performed_by,
      reason: r.reason,
      referenceDoc: r.reference_doc,
      createdAt: r.created_at,
    }))
  );
});

router.get('/sync-logs', (req: DemoContextRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM sync_logs WHERE profile_id = ? ORDER BY created_at DESC LIMIT 50')
    .all(pid(req));
  res.json(
    rows.map((r: any) => ({
      id: r.id,
      profileId: r.profile_id,
      eventType: r.event_type,
      summary: r.summary,
      status: r.status,
      createdAt: r.created_at,
    }))
  );
});

export default router;
