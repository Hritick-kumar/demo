import express from 'express';
import cors from 'cors';
import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import profilesRouter from './routes/profiles.js';
import publicRouter from './routes/public.js';
import inventoryRouter from './routes/inventory.js';
import posRouter from './routes/pos.js';
import purchasesRouter from './routes/purchases.js';
import customersRouter from './routes/customers.js';
import reportsRouter from './routes/reports.js';

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  const db = getDb();
  seedDatabase(db, false);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'HillsBuzz Pharmacy Showcase API' });
  });

  app.use('/api/profiles', profilesRouter);
  app.use('/api/public', publicRouter);
  app.use('/api/inventory', inventoryRouter);
  app.use('/api/pos', posRouter);
  app.use('/api/purchases', purchasesRouter);
  app.use('/api/customers', customersRouter);
  app.use('/api/reports', reportsRouter);

  return app;
}

const isMain = process.argv[1]?.endsWith('index.ts') || process.argv[1]?.endsWith('index.js');
if (isMain) {
  const PORT = Number(process.env.PORT || 4000);
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`HillsBuzz Pharmacy Showcase API running on http://localhost:${PORT}`);
  });
}
