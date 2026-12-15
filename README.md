# HillsBuzz Pharmacy Suite – Client Presentation & Showcase

A complete, locally runnable pharmacy management and connected public website demonstration built for **HillsBuzz Private Limited**.

## Key Capabilities Demonstrated
1. **Four Isolated Fictional Demo Pharmacy Profiles**:
   - **Nizamgarh Care Pharmacy** (`nizamgarh-care`) — Emerald Care theme
   - **MetroPlus Chemists & Druggists** (`metroplus-chemists`) — Ocean Teal theme
   - **Aarogya Wellness Pharmacy** (`aarogya-wellness`) — Warm Wellness theme
   - **GreenCross MediMart** (`greencross-medimart`) — 24/7 Clinical & Surgical Pharmacy
2. **Automatic 3-Way Synchronization**:
   - Centralized atomic inventory service (`SQLite` transactions) connects **POS Billing ↔ Inventory & Batches ↔ Public Pharmacy Website**.
   - Selling a medicine, processing a return, adjusting stock, or recording a supplier purchase automatically updates batch quantities, stock movement ledger, analytics, and public medicine availability.
3. **POS Billing Desk**:
   - Fast search & barcode Enter-to-add, FEFO batch selection, expired/zero-stock blocking, Schedule H1/X pharmacist authorization, real-time CGST/SGST split, UPI QR code, Hold/Resume bills, Sales Returns, A4 & 80mm/58mm thermal printing, and PDF download.
4. **Inventory, Purchases, Suppliers, Customers & Reports**:
   - Batch-wise tracking, 30/60/90-day expiry & low-stock alerts, auditable stock movement ledger, GST summary with Excel export, and role-based access control switcher.
5. **Public Pharmacy Website & QR Disclosure**:
   - Live medicine availability search, category/brand filtering, pharmacist profile, drug licence disclosure, and printable counter QR poster.

## Running Locally

```bash
# Install dependencies (from d:\saas)
npm install

# Run both backend API (port 4000) and frontend Vite app (port 5173)
npm run dev
```

Open `http://localhost:5173` in your browser.

## Running Tests & Build

```bash
# Run API & synchronization test suite
npm test

# Production build (server + client)
npm run build
```
