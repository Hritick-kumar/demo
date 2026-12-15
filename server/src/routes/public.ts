import { Router } from 'express';
import { getDb } from '../db/schema.js';
import { mapProfileRow } from './profiles.js';

const router = Router();

router.get('/:slug', (req, res) => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM profiles WHERE slug = ?').get(req.params.slug) as any;
  if (!row) {
    res.status(404).json({ error: 'Pharmacy website not found' });
    return;
  }

  const profile = mapProfileRow(row);
  // Strip sensitive internal fields like upiVpa from public response
  const { upiVpa: _upi, ...publicProfile } = profile;

  const categories = db
    .prepare(
      'SELECT category, COUNT(*) as count FROM medicines WHERE profile_id = ? AND is_active = 1 AND is_public = 1 GROUP BY category ORDER BY count DESC'
    )
    .all(row.id);

  res.json({ profile: publicProfile, categories });
});

router.get('/:slug/medicines', (req, res) => {
  const db = getDb();
  const profile = db.prepare('SELECT * FROM profiles WHERE slug = ?').get(req.params.slug) as any;
  if (!profile) {
    res.status(404).json({ error: 'Pharmacy website not found' });
    return;
  }

  const search = String(req.query.search || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim();
  const brand = String(req.query.brand || '').trim();
  const availability = String(req.query.availability || '').trim();
  const today = new Date().toISOString().slice(0, 10);

  let sql = `
    SELECT m.id, m.name, m.brand, m.generic_name, m.manufacturer, m.composition,
           m.category, m.dosage_form, m.strength, m.prescription_required,
           m.schedule_class, m.min_stock_alert, m.updated_at,
           COALESCE(SUM(CASE WHEN b.expiry_date > ? THEN b.available_qty ELSE 0 END), 0) as total_qty,
           MAX(CASE WHEN b.expiry_date > ? THEN b.mrp ELSE NULL END) as mrp
    FROM medicines m
    LEFT JOIN batches b ON b.medicine_id = m.id AND b.profile_id = m.profile_id
    WHERE m.profile_id = ? AND m.is_active = 1 AND m.is_public = 1
  `;
  const params: any[] = [today, today, profile.id];

  if (profile.hide_restricted_public) {
    sql += ` AND m.schedule_class NOT IN ('Schedule H1', 'Schedule X')`;
  }
  if (search) {
    sql += ` AND (LOWER(m.name) LIKE ? OR LOWER(m.generic_name) LIKE ? OR LOWER(m.brand) LIKE ? OR LOWER(m.composition) LIKE ?)`;
    const pat = `%${search}%`;
    params.push(pat, pat, pat, pat);
  }
  if (category && category !== 'All') {
    sql += ` AND m.category = ?`;
    params.push(category);
  }
  if (brand && brand !== 'All') {
    sql += ` AND m.brand = ?`;
    params.push(brand);
  }

  sql += ` GROUP BY m.id ORDER BY m.name ASC`;

  const rows = db.prepare(sql).all(...params) as any[];
  const items = rows
    .map((r) => {
      const qty = r.total_qty as number;
      const stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock' =
        qty <= 0 ? 'Out of Stock' : qty <= (r.min_stock_alert || profile.alert_low_stock_threshold) ? 'Low Stock' : 'In Stock';

      return {
        id: r.id,
        name: r.name,
        brand: r.brand,
        genericName: r.generic_name,
        manufacturer: r.manufacturer,
        composition: r.composition,
        category: r.category,
        dosageForm: r.dosage_form,
        strength: r.strength,
        prescriptionRequired: Boolean(r.prescription_required),
        scheduleClass: r.schedule_class,
        stockStatus,
        ...(profile.show_exact_stock_public ? { availableQty: qty } : {}),
        mrp: r.mrp,
        updatedAt: r.updated_at,
      };
    })
    .filter((item) => {
      if (availability === 'In Stock') return item.stockStatus === 'In Stock';
      if (availability === 'Low Stock') return item.stockStatus === 'Low Stock';
      if (availability === 'Available') return item.stockStatus !== 'Out of Stock';
      return true;
    });

  const brands = [...new Set(rows.map((r) => r.brand))].sort();
  const categories = [...new Set(rows.map((r) => r.category))].sort();

  res.json({
    items,
    brands,
    categories,
    lastSyncedAt: profile.last_synced_at,
  });
});

export default router;
