import { Router } from 'express';
import crypto from 'node:crypto';
import { getDb } from '../db/schema.js';
import { DemoContextRequest, pid, resolveProfileContext } from '../middleware/auth.js';

const router = Router();
router.use(resolveProfileContext);

router.get('/', (req: DemoContextRequest, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM customers WHERE profile_id = ? ORDER BY name ASC').all(pid(req));
  res.json(
    rows.map((r: any) => ({
      id: r.id,
      profileId: r.profile_id,
      name: r.name,
      phone: r.phone,
      address: r.address,
      totalPurchases: r.total_purchases,
      outstandingBalance: r.outstanding_balance,
      lastVisitAt: r.last_visit_at,
    }))
  );
});

router.post('/', (req: DemoContextRequest, res) => {
  const db = getDb();
  const b = req.body;
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO customers (id, profile_id, name, phone, address, total_purchases, outstanding_balance, last_visit_at)
    VALUES (?, ?, ?, ?, ?, 0, 0, NULL)
  `).run(id, pid(req), b.name, b.phone || '', b.address || '');
  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(id) as any;
  res.status(201).json({
    id: row.id,
    profileId: row.profile_id,
    name: row.name,
    phone: row.phone,
    address: row.address,
    totalPurchases: row.total_purchases,
    outstandingBalance: row.outstanding_balance,
    lastVisitAt: row.last_visit_at,
  });
});

router.post('/:id/settle', (req: DemoContextRequest, res) => {
  const db = getDb();
  const amount = Number(req.body.amount || 0);
  const cust = db
    .prepare('SELECT * FROM customers WHERE id = ? AND profile_id = ?')
    .get(String(req.params.id), pid(req)) as any;
  if (!cust) {
    res.status(404).json({ error: 'Customer not found in this pharmacy profile' });
    return;
  }
  const newBal = Math.max(0, +(cust.outstanding_balance - amount).toFixed(2));
  db.prepare('UPDATE customers SET outstanding_balance = ? WHERE id = ?').run(newBal, cust.id);
  res.json({ id: cust.id, outstandingBalance: newBal });
});

export default router;
