import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

let dbInstance: DatabaseSync | null = null;

export function getDb(dbPath?: string): DatabaseSync {
  if (dbInstance) return dbInstance;

  const targetPath = dbPath ?? process.env.DB_PATH ?? path.join(process.cwd(), 'data', 'pharmacy_demo.db');
  if (targetPath !== ':memory:') {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  dbInstance = new DatabaseSync(targetPath);
  dbInstance.exec('PRAGMA foreign_keys = ON;');
  if (targetPath !== ':memory:') {
    dbInstance.exec('PRAGMA journal_mode = WAL;');
  }
  initSchema(dbInstance);
  return dbInstance;
}

export function resetDbInstance(newDb?: DatabaseSync): void {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore close errors
    }
  }
  dbInstance = newDb ?? null;
}

export function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      about TEXT NOT NULL,
      theme TEXT NOT NULL DEFAULT 'emerald-care',
      accent_color TEXT NOT NULL DEFAULT '#059669',
      logo_text TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      phone TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      email TEXT NOT NULL,
      business_hours TEXT NOT NULL,
      gstin TEXT NOT NULL,
      drug_licence_no TEXT NOT NULL,
      drug_licence_type TEXT NOT NULL,
      licence_holder_name TEXT NOT NULL,
      pharmacist_name TEXT NOT NULL,
      pharmacist_reg_no TEXT NOT NULL,
      pharmacist_qualification TEXT NOT NULL,
      pharmacist_bio TEXT NOT NULL,
      upi_vpa TEXT NOT NULL,
      map_embed_query TEXT NOT NULL,
      show_exact_stock_public INTEGER NOT NULL DEFAULT 0,
      hide_restricted_public INTEGER NOT NULL DEFAULT 1,
      alert_low_stock_threshold INTEGER NOT NULL DEFAULT 15,
      alert_expiry_days INTEGER NOT NULL DEFAULT 60,
      last_synced_at TEXT NOT NULL,
      demo_badge_text TEXT NOT NULL DEFAULT 'FICTIONAL DEMO DATA'
    );

    CREATE TABLE IF NOT EXISTS medicines (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      generic_name TEXT NOT NULL,
      manufacturer TEXT NOT NULL,
      composition TEXT NOT NULL,
      category TEXT NOT NULL,
      dosage_form TEXT NOT NULL,
      strength TEXT NOT NULL,
      hsn_code TEXT NOT NULL,
      gst_rate REAL NOT NULL DEFAULT 12,
      barcode TEXT NOT NULL,
      prescription_required INTEGER NOT NULL DEFAULT 0,
      schedule_class TEXT NOT NULL DEFAULT 'OTC',
      is_active INTEGER NOT NULL DEFAULT 1,
      is_public INTEGER NOT NULL DEFAULT 1,
      min_stock_alert INTEGER NOT NULL DEFAULT 15,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_medicines_profile ON medicines(profile_id);
    CREATE INDEX IF NOT EXISTS idx_medicines_barcode ON medicines(profile_id, barcode);

    CREATE TABLE IF NOT EXISTS suppliers (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      contact_person TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT NOT NULL,
      gstin TEXT NOT NULL,
      drug_licence_no TEXT NOT NULL,
      payment_terms TEXT NOT NULL,
      outstanding_balance REAL NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_suppliers_profile ON suppliers(profile_id);

    CREATE TABLE IF NOT EXISTS batches (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      medicine_id TEXT NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
      batch_number TEXT NOT NULL,
      mfg_date TEXT NOT NULL,
      expiry_date TEXT NOT NULL,
      purchase_price REAL NOT NULL,
      mrp REAL NOT NULL,
      selling_price REAL NOT NULL,
      initial_qty INTEGER NOT NULL,
      available_qty INTEGER NOT NULL,
      supplier_id TEXT REFERENCES suppliers(id) ON DELETE SET NULL,
      purchase_invoice_ref TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_batches_profile_med ON batches(profile_id, medicine_id);
    CREATE INDEX IF NOT EXISTS idx_batches_expiry ON batches(profile_id, expiry_date);

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL DEFAULT '',
      total_purchases REAL NOT NULL DEFAULT 0,
      outstanding_balance REAL NOT NULL DEFAULT 0,
      last_visit_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_customers_profile ON customers(profile_id);

    CREATE TABLE IF NOT EXISTS sale_invoices (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      invoice_number TEXT NOT NULL,
      customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL DEFAULT '',
      payment_method TEXT NOT NULL,
      payment_details TEXT NOT NULL DEFAULT '',
      subtotal REAL NOT NULL,
      discount_total REAL NOT NULL DEFAULT 0,
      taxable_total REAL NOT NULL,
      cgst_total REAL NOT NULL,
      sgst_total REAL NOT NULL,
      round_off REAL NOT NULL DEFAULT 0,
      net_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'COMPLETED',
      pharmacist_auth_by TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sales_profile_date ON sale_invoices(profile_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS sale_items (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      invoice_id TEXT NOT NULL REFERENCES sale_invoices(id) ON DELETE CASCADE,
      medicine_id TEXT NOT NULL REFERENCES medicines(id),
      medicine_name TEXT NOT NULL,
      batch_id TEXT NOT NULL REFERENCES batches(id),
      batch_number TEXT NOT NULL,
      expiry_date TEXT NOT NULL,
      hsn_code TEXT NOT NULL,
      qty INTEGER NOT NULL,
      mrp REAL NOT NULL,
      selling_price REAL NOT NULL,
      discount_pct REAL NOT NULL DEFAULT 0,
      gst_rate REAL NOT NULL,
      taxable_amount REAL NOT NULL,
      cgst_amount REAL NOT NULL,
      sgst_amount REAL NOT NULL,
      total_amount REAL NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sale_items_invoice ON sale_items(invoice_id);

    CREATE TABLE IF NOT EXISTS purchase_invoices (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      invoice_number TEXT NOT NULL,
      supplier_id TEXT NOT NULL REFERENCES suppliers(id),
      supplier_name TEXT NOT NULL,
      invoice_date TEXT NOT NULL,
      subtotal REAL NOT NULL,
      gst_total REAL NOT NULL,
      total_amount REAL NOT NULL,
      paid_amount REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'RECEIVED',
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_purchases_profile ON purchase_invoices(profile_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS purchase_items (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      purchase_id TEXT NOT NULL REFERENCES purchase_invoices(id) ON DELETE CASCADE,
      medicine_id TEXT NOT NULL REFERENCES medicines(id),
      medicine_name TEXT NOT NULL,
      batch_number TEXT NOT NULL,
      mfg_date TEXT NOT NULL,
      expiry_date TEXT NOT NULL,
      qty INTEGER NOT NULL,
      purchase_price REAL NOT NULL,
      mrp REAL NOT NULL,
      selling_price REAL NOT NULL,
      gst_rate REAL NOT NULL,
      taxable_amount REAL NOT NULL,
      gst_amount REAL NOT NULL,
      total_amount REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stock_movements (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      medicine_id TEXT NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
      batch_id TEXT NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
      transaction_type TEXT NOT NULL,
      qty_change INTEGER NOT NULL,
      previous_qty INTEGER NOT NULL,
      new_qty INTEGER NOT NULL,
      performed_by TEXT NOT NULL,
      reason TEXT NOT NULL,
      reference_doc TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_movements_profile ON stock_movements(profile_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS sync_logs (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      event_type TEXT NOT NULL,
      summary TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'SUCCESS',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sync_logs_profile ON sync_logs(profile_id, created_at DESC);
  `);
}
