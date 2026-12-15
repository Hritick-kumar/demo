import { Router } from 'express';
import { getDb } from '../db/schema.js';
import { seedDatabase } from '../db/seed.js';
import { DemoContextRequest, pid, requirePermission, resolveProfileContext, ROLE_MATRIX } from '../middleware/auth.js';

export function mapProfileRow(row: any) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    about: row.about,
    theme: row.theme,
    accentColor: row.accent_color,
    logoText: row.logo_text,
    address: row.address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    businessHours: row.business_hours,
    gstin: row.gstin,
    drugLicenceNo: row.drug_licence_no,
    drugLicenceType: row.drug_licence_type,
    licenceHolderName: row.licence_holder_name,
    pharmacistName: row.pharmacist_name,
    pharmacistRegNo: row.pharmacist_reg_no,
    pharmacistQualification: row.pharmacist_qualification,
    pharmacistBio: row.pharmacist_bio,
    upiVpa: row.upi_vpa,
    mapEmbedQuery: row.map_embed_query,
    showExactStockPublic: Boolean(row.show_exact_stock_public),
    hideRestrictedPublic: Boolean(row.hide_restricted_public),
    alertLowStockThreshold: row.alert_low_stock_threshold,
    alertExpiryDays: row.alert_expiry_days,
    lastSyncedAt: row.last_synced_at,
    demoBadgeText: row.demo_badge_text,
  };
}

const router = Router();

router.get('/', (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM profiles ORDER BY demo_badge_text ASC').all();
  res.json(rows.map(mapProfileRow));
});

router.get('/roles', (_req, res) => {
  res.json(Object.values(ROLE_MATRIX));
});

router.post('/reset-demo', (_req, res) => {
  const db = getDb();
  seedDatabase(db, true);
  const rows = db.prepare('SELECT * FROM profiles ORDER BY demo_badge_text ASC').all();
  res.json({ message: 'All 4 fictional demo pharmacy profiles reset to clean state', profiles: rows.map(mapProfileRow) });
});

router.get('/current', resolveProfileContext, (req: DemoContextRequest, res) => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM profiles WHERE id = ?').get(pid(req));
  res.json(mapProfileRow(row));
});

router.patch('/current', resolveProfileContext, requirePermission('configureWebsite'), (req: DemoContextRequest, res) => {
  const db = getDb();
  const body = req.body;
  const now = new Date().toISOString();

  const current = db.prepare('SELECT * FROM profiles WHERE id = ?').get(pid(req)) as any;
  const isGstOrSettingsEdit =
    body.gstin !== undefined ||
    body.drugLicenceNo !== undefined ||
    body.upiVpa !== undefined ||
    body.alertLowStockThreshold !== undefined;

  if (isGstOrSettingsEdit && !ROLE_MATRIX[req.staffRole || 'Owner'].permissions.configureGstAndSettings) {
    res.status(403).json({ error: `Role '${req.staffRole}' cannot modify GST or regulatory settings` });
    return;
  }

  db.prepare(`
    UPDATE profiles SET
      name = ?, tagline = ?, about = ?, theme = ?, accent_color = ?, logo_text = ?,
      address = ?, city = ?, state = ?, pincode = ?, phone = ?, whatsapp = ?, email = ?,
      business_hours = ?, gstin = ?, drug_licence_no = ?, drug_licence_type = ?,
      licence_holder_name = ?, pharmacist_name = ?, pharmacist_reg_no = ?,
      pharmacist_qualification = ?, pharmacist_bio = ?, upi_vpa = ?,
      show_exact_stock_public = ?, hide_restricted_public = ?,
      alert_low_stock_threshold = ?, alert_expiry_days = ?, last_synced_at = ?
    WHERE id = ?
  `).run(
    body.name ?? current.name,
    body.tagline ?? current.tagline,
    body.about ?? current.about,
    body.theme ?? current.theme,
    body.accentColor ?? current.accent_color,
    body.logoText ?? current.logo_text,
    body.address ?? current.address,
    body.city ?? current.city,
    body.state ?? current.state,
    body.pincode ?? current.pincode,
    body.phone ?? current.phone,
    body.whatsapp ?? current.whatsapp,
    body.email ?? current.email,
    body.businessHours ?? current.business_hours,
    body.gstin ?? current.gstin,
    body.drugLicenceNo ?? current.drug_licence_no,
    body.drugLicenceType ?? current.drug_licence_type,
    body.licenceHolderName ?? current.licence_holder_name,
    body.pharmacistName ?? current.pharmacist_name,
    body.pharmacistRegNo ?? current.pharmacist_reg_no,
    body.pharmacistQualification ?? current.pharmacist_qualification,
    body.pharmacistBio ?? current.pharmacist_bio,
    body.upiVpa ?? current.upi_vpa,
    body.showExactStockPublic !== undefined ? (body.showExactStockPublic ? 1 : 0) : current.show_exact_stock_public,
    body.hideRestrictedPublic !== undefined ? (body.hideRestrictedPublic ? 1 : 0) : current.hide_restricted_public,
    body.alertLowStockThreshold ?? current.alert_low_stock_threshold,
    body.alertExpiryDays ?? current.alert_expiry_days,
    now,
    pid(req)
  );

  const updated = db.prepare('SELECT * FROM profiles WHERE id = ?').get(pid(req));
  res.json(mapProfileRow(updated));
});

export default router;
