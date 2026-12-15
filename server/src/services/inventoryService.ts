import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import type { PaymentMethod, StaffRole } from '../../../shared/types.js';

export interface SaleLineInput {
  medicineId: string;
  batchId: string;
  qty: number;
  discountPct?: number;
}

export interface CreateSaleInput {
  profileId: string;
  customerId?: string | null;
  customerName: string;
  customerPhone?: string;
  paymentMethod: PaymentMethod;
  paymentDetails?: string;
  pharmacistAuthBy?: string | null;
  status?: 'COMPLETED' | 'HELD';
  createdBy: StaffRole | string;
  items: SaleLineInput[];
}

export function createSaleTransaction(db: DatabaseSync, input: CreateSaleInput) {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  if (!input.items || input.items.length === 0) {
    throw new Error('Cannot create invoice with empty cart');
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    const isHeld = input.status === 'HELD';
    let subtotal = 0;
    let discountTotal = 0;
    let taxableTotal = 0;
    let cgstTotal = 0;
    let sgstTotal = 0;

    const preparedItems: any[] = [];

    for (const item of input.items) {
      if (item.qty <= 0 || !Number.isInteger(item.qty)) {
        throw new Error('Quantity must be a positive integer');
      }

      const med = db
        .prepare('SELECT * FROM medicines WHERE id = ? AND profile_id = ?')
        .get(item.medicineId, input.profileId) as any;
      if (!med) {
        throw new Error(`Medicine ${item.medicineId} not found in this pharmacy profile`);
      }
      if (!med.is_active) {
        throw new Error(`Medicine '${med.name}' is inactive and cannot be billed`);
      }

      if ((med.schedule_class === 'Schedule H1' || med.schedule_class === 'Schedule X') && !isHeld) {
        if (!input.pharmacistAuthBy) {
          throw new Error(
            `Pharmacist authorization is required to dispense ${med.schedule_class} medicine '${med.name}'`
          );
        }
      }

      const batch = db
        .prepare('SELECT * FROM batches WHERE id = ? AND medicine_id = ? AND profile_id = ?')
        .get(item.batchId, item.medicineId, input.profileId) as any;
      if (!batch) {
        throw new Error(`Batch ${item.batchId} not found for '${med.name}'`);
      }
      if (batch.expiry_date <= today) {
        throw new Error(`Batch ${batch.batch_number} of '${med.name}' is expired (${batch.expiry_date})`);
      }
      if (!isHeld && batch.available_qty < item.qty) {
        throw new Error(
          `Insufficient stock for '${med.name}' (Batch ${batch.batch_number}): available ${batch.available_qty}, requested ${item.qty}`
        );
      }

      const discPct = Math.max(0, Math.min(item.discountPct ?? 0, 50));
      const grossLine = batch.selling_price * item.qty;
      const discAmt = +(grossLine * (discPct / 100)).toFixed(2);
      const lineTotal = +(grossLine - discAmt).toFixed(2);
      const taxable = +(lineTotal / (1 + med.gst_rate / 100)).toFixed(2);
      const gstAmt = +(lineTotal - taxable).toFixed(2);
      const cgst = +(gstAmt / 2).toFixed(2);
      const sgst = +(gstAmt - cgst).toFixed(2);

      subtotal += grossLine;
      discountTotal += discAmt;
      taxableTotal += taxable;
      cgstTotal += cgst;
      sgstTotal += sgst;

      preparedItems.push({
        id: crypto.randomUUID(),
        med,
        batch,
        qty: item.qty,
        discPct,
        taxable,
        cgst,
        sgst,
        lineTotal,
      });
    }

    const totalAfterDisc = +(subtotal - discountTotal).toFixed(2);
    const netAmount = Math.round(totalAfterDisc);
    const roundOff = +(netAmount - totalAfterDisc).toFixed(2);

    const countRow = db
      .prepare('SELECT COUNT(*) as cnt FROM sale_invoices WHERE profile_id = ?')
      .get(input.profileId) as { cnt: number };
    const profileRow = db
      .prepare('SELECT logo_text FROM profiles WHERE id = ?')
      .get(input.profileId) as { logo_text: string };

    const invId = crypto.randomUUID();
    const invoiceNumber = `INV-${profileRow.logo_text}-${String(1001 + countRow.cnt)}`;

    db.prepare(`
      INSERT INTO sale_invoices (
        id, profile_id, invoice_number, customer_id, customer_name, customer_phone,
        payment_method, payment_details, subtotal, discount_total, taxable_total,
        cgst_total, sgst_total, round_off, net_amount, status, pharmacist_auth_by,
        created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      invId,
      input.profileId,
      invoiceNumber,
      input.customerId ?? null,
      input.customerName || 'Walk-in Customer',
      input.customerPhone || '',
      input.paymentMethod,
      input.paymentDetails || '',
      +subtotal.toFixed(2),
      +discountTotal.toFixed(2),
      +taxableTotal.toFixed(2),
      +cgstTotal.toFixed(2),
      +sgstTotal.toFixed(2),
      roundOff,
      netAmount,
      isHeld ? 'HELD' : 'COMPLETED',
      input.pharmacistAuthBy ?? null,
      input.createdBy,
      now
    );

    const insertItem = db.prepare(`
      INSERT INTO sale_items (
        id, profile_id, invoice_id, medicine_id, medicine_name, batch_id,
        batch_number, expiry_date, hsn_code, qty, mrp, selling_price,
        discount_pct, gst_rate, taxable_amount, cgst_amount, sgst_amount, total_amount
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const deductBatch = db.prepare(`
      UPDATE batches SET available_qty = available_qty - ? WHERE id = ? AND profile_id = ? AND available_qty >= ?
    `);

    const insertMovement = db.prepare(`
      INSERT INTO stock_movements (
        id, profile_id, medicine_id, batch_id, transaction_type, qty_change,
        previous_qty, new_qty, performed_by, reason, reference_doc, created_at
      ) VALUES (?, ?, ?, ?, 'SALE', ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const pi of preparedItems) {
      insertItem.run(
        pi.id,
        input.profileId,
        invId,
        pi.med.id,
        pi.med.name,
        pi.batch.id,
        pi.batch.batch_number,
        pi.batch.expiry_date,
        pi.med.hsn_code,
        pi.qty,
        pi.batch.mrp,
        pi.batch.selling_price,
        pi.discPct,
        pi.med.gst_rate,
        pi.taxable,
        pi.cgst,
        pi.sgst,
        pi.lineTotal
      );

      if (!isHeld) {
        const res = deductBatch.run(pi.qty, pi.batch.id, input.profileId, pi.qty);
        if (res.changes === 0) {
          throw new Error(`Atomic stock deduction failed for ${pi.med.name}`);
        }
        const newQty = pi.batch.available_qty - pi.qty;
        insertMovement.run(
          crypto.randomUUID(),
          input.profileId,
          pi.med.id,
          pi.batch.id,
          -pi.qty,
          pi.batch.available_qty,
          newQty,
          input.createdBy,
          `POS Sale ${invoiceNumber}`,
          invoiceNumber,
          now
        );
        db.prepare('UPDATE medicines SET updated_at = ? WHERE id = ?').run(now, pi.med.id);
      }
    }

    if (!isHeld && input.customerId) {
      const creditAdd = input.paymentMethod === 'Credit' ? netAmount : 0;
      db.prepare(`
        UPDATE customers
        SET total_purchases = total_purchases + ?,
            outstanding_balance = outstanding_balance + ?,
            last_visit_at = ?
        WHERE id = ? AND profile_id = ?
      `).run(netAmount, creditAdd, now, input.customerId, input.profileId);
    }

    if (!isHeld) {
      db.prepare('UPDATE profiles SET last_synced_at = ? WHERE id = ?').run(now, input.profileId);
      db.prepare(`
        INSERT INTO sync_logs (id, profile_id, event_type, summary, status, created_at)
        VALUES (?, ?, 'POS_SALE_SYNC', ?, 'SUCCESS', ?)
      `).run(
        crypto.randomUUID(),
        input.profileId,
        `Invoice ${invoiceNumber}: deducted ${preparedItems.reduce((s, i) => s + i.qty, 0)} unit(s) & synced public website`,
        now
      );
    }

    db.exec('COMMIT');

    const invoice = db.prepare('SELECT * FROM sale_invoices WHERE id = ?').get(invId) as any;
    const items = db.prepare('SELECT * FROM sale_items WHERE invoice_id = ?').all(invId);
    return { ...invoice, items };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function processSaleReturn(
  db: DatabaseSync,
  profileId: string,
  invoiceId: string,
  performedBy: string,
  reason = 'Customer return'
) {
  const now = new Date().toISOString();
  db.exec('BEGIN IMMEDIATE');
  try {
    const invoice = db
      .prepare('SELECT * FROM sale_invoices WHERE id = ? AND profile_id = ?')
      .get(invoiceId, profileId) as any;
    if (!invoice) throw new Error('Invoice not found in this pharmacy profile');
    if (invoice.status === 'RETURNED' || invoice.status === 'CANCELLED') {
      throw new Error(`Invoice ${invoice.invoice_number} is already ${invoice.status}`);
    }

    const items = db
      .prepare('SELECT * FROM sale_items WHERE invoice_id = ? AND profile_id = ?')
      .all(invoiceId, profileId) as any[];

    for (const item of items) {
      const batch = db
        .prepare('SELECT available_qty FROM batches WHERE id = ? AND profile_id = ?')
        .get(item.batch_id, profileId) as { available_qty: number } | undefined;
      if (batch) {
        const prev = batch.available_qty;
        const next = prev + item.qty;
        db.prepare('UPDATE batches SET available_qty = ? WHERE id = ?').run(next, item.batch_id);
        db.prepare(`
          INSERT INTO stock_movements (
            id, profile_id, medicine_id, batch_id, transaction_type, qty_change,
            previous_qty, new_qty, performed_by, reason, reference_doc, created_at
          ) VALUES (?, ?, ?, ?, 'SALE_RETURN', ?, ?, ?, ?, ?, ?, ?)
        `).run(
          crypto.randomUUID(),
          profileId,
          item.medicine_id,
          item.batch_id,
          item.qty,
          prev,
          next,
          performedBy,
          reason,
          invoice.invoice_number,
          now
        );
        db.prepare('UPDATE medicines SET updated_at = ? WHERE id = ?').run(now, item.medicine_id);
      }
    }

    db.prepare(`UPDATE sale_invoices SET status = 'RETURNED' WHERE id = ?`).run(invoiceId);
    db.prepare('UPDATE profiles SET last_synced_at = ? WHERE id = ?').run(now, profileId);
    db.prepare(`
      INSERT INTO sync_logs (id, profile_id, event_type, summary, status, created_at)
      VALUES (?, ?, 'SALE_RETURN_SYNC', ?, 'SUCCESS', ?)
    `).run(
      crypto.randomUUID(),
      profileId,
      `Return processed for ${invoice.invoice_number}: stock restored & synced to public website`,
      now
    );

    db.exec('COMMIT');
    return { success: true, invoiceNumber: invoice.invoice_number };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export interface CreatePurchaseInput {
  profileId: string;
  supplierId: string;
  invoiceNumber: string;
  invoiceDate: string;
  paidAmount: number;
  createdBy: string;
  items: {
    medicineId: string;
    batchNumber: string;
    mfgDate: string;
    expiryDate: string;
    qty: number;
    purchasePrice: number;
    mrp: number;
    sellingPrice: number;
    gstRate: number;
  }[];
}

export function createPurchaseTransaction(db: DatabaseSync, input: CreatePurchaseInput) {
  const now = new Date().toISOString();
  if (!input.items || input.items.length === 0) {
    throw new Error('Purchase invoice must contain at least one item');
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    const supplier = db
      .prepare('SELECT * FROM suppliers WHERE id = ? AND profile_id = ?')
      .get(input.supplierId, input.profileId) as any;
    if (!supplier) throw new Error('Supplier not found in this pharmacy profile');

    let subtotal = 0;
    let gstTotal = 0;
    const preparedItems: any[] = [];

    for (const item of input.items) {
      const med = db
        .prepare('SELECT * FROM medicines WHERE id = ? AND profile_id = ?')
        .get(item.medicineId, input.profileId) as any;
      if (!med) throw new Error(`Medicine ${item.medicineId} not found in this profile`);
      if (item.qty <= 0) throw new Error('Purchase quantity must be positive');

      const taxable = +(item.purchasePrice * item.qty).toFixed(2);
      const gstAmt = +(taxable * (item.gstRate / 100)).toFixed(2);
      const total = +(taxable + gstAmt).toFixed(2);

      subtotal += taxable;
      gstTotal += gstAmt;
      preparedItems.push({ ...item, med, taxable, gstAmt, total });
    }

    const totalAmount = +(subtotal + gstTotal).toFixed(2);
    const purId = crypto.randomUUID();

    db.prepare(`
      INSERT INTO purchase_invoices (
        id, profile_id, invoice_number, supplier_id, supplier_name, invoice_date,
        subtotal, gst_total, total_amount, paid_amount, status, created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'RECEIVED', ?, ?)
    `).run(
      purId,
      input.profileId,
      input.invoiceNumber,
      supplier.id,
      supplier.name,
      input.invoiceDate,
      +subtotal.toFixed(2),
      +gstTotal.toFixed(2),
      totalAmount,
      input.paidAmount,
      input.createdBy,
      now
    );

    for (const pi of preparedItems) {
      db.prepare(`
        INSERT INTO purchase_items (
          id, profile_id, purchase_id, medicine_id, medicine_name, batch_number,
          mfg_date, expiry_date, qty, purchase_price, mrp, selling_price,
          gst_rate, taxable_amount, gst_amount, total_amount
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        crypto.randomUUID(),
        input.profileId,
        purId,
        pi.med.id,
        pi.med.name,
        pi.batchNumber,
        pi.mfgDate,
        pi.expiryDate,
        pi.qty,
        pi.purchasePrice,
        pi.mrp,
        pi.sellingPrice,
        pi.gstRate,
        pi.taxable,
        pi.gstAmt,
        pi.total
      );

      // Check if batch already exists for this medicine + batch_number
      const existingBatch = db
        .prepare('SELECT * FROM batches WHERE profile_id = ? AND medicine_id = ? AND batch_number = ?')
        .get(input.profileId, pi.med.id, pi.batchNumber) as any;

      let batchId: string;
      let prevQty = 0;
      let newQty = pi.qty;

      if (existingBatch) {
        batchId = existingBatch.id;
        prevQty = existingBatch.available_qty;
        newQty = prevQty + pi.qty;
        db.prepare(`
          UPDATE batches
          SET available_qty = ?, purchase_price = ?, mrp = ?, selling_price = ?, expiry_date = ?
          WHERE id = ?
        `).run(newQty, pi.purchasePrice, pi.mrp, pi.sellingPrice, pi.expiryDate, batchId);
      } else {
        batchId = crypto.randomUUID();
        db.prepare(`
          INSERT INTO batches (
            id, profile_id, medicine_id, batch_number, mfg_date, expiry_date,
            purchase_price, mrp, selling_price, initial_qty, available_qty,
            supplier_id, purchase_invoice_ref, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          batchId,
          input.profileId,
          pi.med.id,
          pi.batchNumber,
          pi.mfgDate,
          pi.expiryDate,
          pi.purchasePrice,
          pi.mrp,
          pi.sellingPrice,
          pi.qty,
          pi.qty,
          supplier.id,
          input.invoiceNumber,
          now
        );
      }

      db.prepare(`
        INSERT INTO stock_movements (
          id, profile_id, medicine_id, batch_id, transaction_type, qty_change,
          previous_qty, new_qty, performed_by, reason, reference_doc, created_at
        ) VALUES (?, ?, ?, ?, 'PURCHASE', ?, ?, ?, ?, ?, ?, ?)
      `).run(
        crypto.randomUUID(),
        input.profileId,
        pi.med.id,
        batchId,
        pi.qty,
        prevQty,
        newQty,
        input.createdBy,
        `Purchase from ${supplier.name}`,
        input.invoiceNumber,
        now
      );

      db.prepare('UPDATE medicines SET updated_at = ? WHERE id = ?').run(now, pi.med.id);
    }

    const unpaid = Math.max(0, totalAmount - input.paidAmount);
    if (unpaid > 0) {
      db.prepare('UPDATE suppliers SET outstanding_balance = outstanding_balance + ? WHERE id = ?').run(
        unpaid,
        supplier.id
      );
    }

    db.prepare('UPDATE profiles SET last_synced_at = ? WHERE id = ?').run(now, input.profileId);
    db.prepare(`
      INSERT INTO sync_logs (id, profile_id, event_type, summary, status, created_at)
      VALUES (?, ?, 'PURCHASE_SYNC', ?, 'SUCCESS', ?)
    `).run(
      crypto.randomUUID(),
      input.profileId,
      `Purchase ${input.invoiceNumber}: added ${preparedItems.reduce((s, i) => s + i.qty, 0)} unit(s) & synced public website`,
      now
    );

    db.exec('COMMIT');
    return db.prepare('SELECT * FROM purchase_invoices WHERE id = ?').get(purId);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function adjustBatchStock(
  db: DatabaseSync,
  params: {
    profileId: string;
    batchId: string;
    qtyChange: number;
    transactionType: 'ADJUSTMENT' | 'DAMAGED' | 'EXPIRED_REMOVAL';
    reason: string;
    performedBy: string;
  }
) {
  const now = new Date().toISOString();
  db.exec('BEGIN IMMEDIATE');
  try {
    const batch = db
      .prepare('SELECT * FROM batches WHERE id = ? AND profile_id = ?')
      .get(params.batchId, params.profileId) as any;
    if (!batch) throw new Error('Batch not found in this pharmacy profile');

    const prevQty = batch.available_qty;
    const newQty = prevQty + params.qtyChange;
    if (newQty < 0) {
      throw new Error(`Cannot reduce stock below 0 (current: ${prevQty}, change: ${params.qtyChange})`);
    }

    db.prepare('UPDATE batches SET available_qty = ? WHERE id = ?').run(newQty, batch.id);
    db.prepare(`
      INSERT INTO stock_movements (
        id, profile_id, medicine_id, batch_id, transaction_type, qty_change,
        previous_qty, new_qty, performed_by, reason, reference_doc, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      params.profileId,
      batch.medicine_id,
      batch.id,
      params.transactionType,
      params.qtyChange,
      prevQty,
      newQty,
      params.performedBy,
      params.reason,
      `ADJ-${now.slice(0, 10)}`,
      now
    );

    db.prepare('UPDATE medicines SET updated_at = ? WHERE id = ?').run(now, batch.medicine_id);
    db.prepare('UPDATE profiles SET last_synced_at = ? WHERE id = ?').run(now, params.profileId);
    db.prepare(`
      INSERT INTO sync_logs (id, profile_id, event_type, summary, status, created_at)
      VALUES (?, ?, 'STOCK_ADJUST_SYNC', ?, 'SUCCESS', ?)
    `).run(
      crypto.randomUUID(),
      params.profileId,
      `Stock ${params.transactionType} on batch ${batch.batch_number} (${params.qtyChange >= 0 ? '+' : ''}${params.qtyChange}) synced`,
      now
    );

    db.exec('COMMIT');
    return { batchId: batch.id, previousQty: prevQty, newQty };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
