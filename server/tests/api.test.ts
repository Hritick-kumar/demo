import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { initSchema, resetDbInstance } from '../src/db/schema.ts';
import { seedDatabase } from '../src/db/seed.ts';
import { createApp } from '../src/index.ts';

let server: http.Server;
let baseUrl: string;

async function req(path: string, options: RequestInit = {}) {
  const res = await fetch(`${baseUrl}${path}`, options);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe('HillsBuzz Pharmacy Showcase API & Sync Tests', () => {
  before(async () => {
    const memDb = new DatabaseSync(':memory:');
    memDb.exec('PRAGMA foreign_keys = ON;');
    initSchema(memDb);
    seedDatabase(memDb, true);
    resetDbInstance(memDb);

    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address() as any;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(() => {
    server.close();
  });

  it('lists 5 isolated fictional demo pharmacy profiles (1 standard generic + 4 stores)', async () => {
    const { status, data } = await req('/api/profiles');
    assert.equal(status, 200);
    assert.equal(data.length, 5);
    assert.ok(data.some((p: any) => p.slug === 'standard-pharmacy'));
    assert.ok(data.some((p: any) => p.slug === 'nizamgarh-care'));
    assert.ok(data.some((p: any) => p.slug === 'metroplus-chemists'));
  });

  it('enforces strict profile isolation between demo pharmacies', async () => {
    // Get a medicine from metroplus
    const metroMeds = await req('/api/inventory/medicines', {
      headers: { 'x-profile-id': 'prof_metroplus' },
    });
    const metroMed = metroMeds.data[0];

    // Try to bill metroplus medicine under nizamgarh profile
    const saleAttempt = await req('/api/pos/invoices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-profile-id': 'prof_nizamgarh',
        'x-staff-role': 'Owner',
      },
      body: JSON.stringify({
        customerName: 'Test',
        paymentMethod: 'Cash',
        items: [{ medicineId: metroMed.id, batchId: metroMed.batches[0].id, qty: 1 }],
      }),
    });
    assert.equal(saleAttempt.status, 400);
    assert.match(saleAttempt.data.error, /not found in this pharmacy profile/i);
  });

  it('atomically deducts stock on POS sale and syncs public website', async () => {
    const beforePub = await req('/api/public/metroplus-chemists/medicines?search=Calpol');
    const initialQty = beforePub.data.items[0].availableQty;

    const meds = await req('/api/inventory/medicines?search=Calpol', {
      headers: { 'x-profile-id': 'prof_metroplus' },
    });
    const calpol = meds.data[0];
    const batch = calpol.batches[0];

    const saleRes = await req('/api/pos/invoices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-profile-id': 'prof_metroplus',
        'x-staff-role': 'Owner',
      },
      body: JSON.stringify({
        customerName: 'Sync Verification Customer',
        paymentMethod: 'UPI',
        items: [{ medicineId: calpol.id, batchId: batch.id, qty: 5 }],
      }),
    });

    assert.equal(saleRes.status, 201);
    assert.ok(saleRes.data.invoiceNumber.startsWith('INV-MP-'));

    const afterPub = await req('/api/public/metroplus-chemists/medicines?search=Calpol');
    assert.equal(afterPub.data.items[0].availableQty, initialQty - 5);

    // Process return and verify stock is restored
    const retRes = await req(`/api/pos/invoices/${saleRes.data.id}/return`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-profile-id': 'prof_metroplus',
        'x-staff-role': 'Owner',
      },
      body: JSON.stringify({ reason: 'Test return' }),
    });
    assert.equal(retRes.status, 200);

    const restoredPub = await req('/api/public/metroplus-chemists/medicines?search=Calpol');
    assert.equal(restoredPub.data.items[0].availableQty, initialQty);
  });

  it('blocks expired batch sale and unauthorized Schedule H1 dispensing', async () => {
    const meds = await req('/api/inventory/medicines', {
      headers: { 'x-profile-id': 'prof_nizamgarh' },
    });
    const becosules = meds.data.find((m: any) => m.name.includes('Becosules'));
    const expBatch = becosules.batches[0];

    const expAttempt = await req('/api/pos/invoices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-profile-id': 'prof_nizamgarh',
        'x-staff-role': 'Owner',
      },
      body: JSON.stringify({
        customerName: 'Walk-in',
        paymentMethod: 'Cash',
        items: [{ medicineId: becosules.id, batchId: expBatch.id, qty: 1 }],
      }),
    });
    assert.equal(expAttempt.status, 400);
    assert.match(expAttempt.data.error, /expired/i);

    // Schedule H1 without pharmacist auth
    const augmentin = meds.data.find((m: any) => m.scheduleClass === 'Schedule H1');
    const h1Attempt = await req('/api/pos/invoices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-profile-id': 'prof_nizamgarh',
        'x-staff-role': 'Billing Operator',
      },
      body: JSON.stringify({
        customerName: 'Walk-in',
        paymentMethod: 'Cash',
        items: [{ medicineId: augmentin.id, batchId: augmentin.batches[0].id, qty: 1 }],
      }),
    });
    assert.equal(h1Attempt.status, 400);
    assert.match(h1Attempt.data.error, /Pharmacist authorization/i);
  });

  it('enforces role-based permissions on settings & medicines', async () => {
    const res = await req('/api/profiles/current', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-profile-id': 'prof_nizamgarh',
        'x-staff-role': 'Billing Operator',
      },
      body: JSON.stringify({ gstin: 'HACKED' }),
    });
    assert.equal(res.status, 403);
  });

  it('adds stock via purchase invoice and syncs to public website', async () => {
    const sups = await req('/api/purchases/suppliers', {
      headers: { 'x-profile-id': 'prof_metroplus' },
    });
    const meds = await req('/api/inventory/medicines?search=Calpol', {
      headers: { 'x-profile-id': 'prof_metroplus' },
    });
    const calpol = meds.data[0];
    const beforeQty = calpol.totalAvailableQty;

    const purRes = await req('/api/purchases/invoices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-profile-id': 'prof_metroplus',
        'x-staff-role': 'Owner',
      },
      body: JSON.stringify({
        supplierId: sups.data[0].id,
        invoiceNumber: 'PINV-TEST-99',
        invoiceDate: '2026-12-15',
        paidAmount: 1000,
        items: [
          {
            medicineId: calpol.id,
            batchNumber: 'TEST-BATCH-99',
            mfgDate: '2026-01-01',
            expiryDate: '2028-12-31',
            qty: 25,
            purchasePrice: 12,
            mrp: 19,
            sellingPrice: 18,
            gstRate: 12,
          },
        ],
      }),
    });
    assert.equal(purRes.status, 201);

    const afterPub = await req('/api/public/metroplus-chemists/medicines?search=Calpol');
    assert.equal(afterPub.data.items[0].availableQty, beforeQty + 25);
  });
});
