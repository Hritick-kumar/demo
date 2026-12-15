import type {
  Customer,
  MedicineWithStock,
  PharmacyProfile,
  PurchaseInvoice,
  RolePermissionMatrix,
  SaleInvoice,
  StaffRole,
  StockMovement,
  Supplier,
  SyncLog,
} from '../../../shared/types';

const STORAGE_KEY = 'hillsbuzz_pharmacy_demo_v1';

const ROLES_DATA: RolePermissionMatrix[] = [
  {
    role: 'Owner',
    description: 'Full access to billing, inventory, purchases, reports, website builder, and settings.',
    permissions: {
      posBilling: true, applyHighDiscount: true, authorizeRestrictedDrugs: true, cancelOrReturnBill: true,
      manageMedicines: true, adjustInventory: true, managePurchases: true, manageSuppliers: true,
      viewFinancialReports: true, configureWebsite: true, configureGstAndSettings: true,
    },
  },
  {
    role: 'Store Manager',
    description: 'Manages daily store operations, billing, inventory, purchases, and reports.',
    permissions: {
      posBilling: true, applyHighDiscount: true, authorizeRestrictedDrugs: false, cancelOrReturnBill: true,
      manageMedicines: true, adjustInventory: true, managePurchases: true, manageSuppliers: true,
      viewFinancialReports: true, configureWebsite: true, configureGstAndSettings: false,
    },
  },
  {
    role: 'Pharmacist',
    description: 'Dispenses medicines, authorizes Schedule H/H1 prescriptions, and manages stock.',
    permissions: {
      posBilling: true, applyHighDiscount: false, authorizeRestrictedDrugs: true, cancelOrReturnBill: true,
      manageMedicines: true, adjustInventory: true, managePurchases: false, manageSuppliers: false,
      viewFinancialReports: false, configureWebsite: false, configureGstAndSettings: false,
    },
  },
  {
    role: 'Billing Operator',
    description: 'Fast POS billing and invoice printing; restricted from GST settings, deletes, and margin reports.',
    permissions: {
      posBilling: true, applyHighDiscount: false, authorizeRestrictedDrugs: false, cancelOrReturnBill: false,
      manageMedicines: false, adjustInventory: false, managePurchases: false, manageSuppliers: false,
      viewFinancialReports: false, configureWebsite: false, configureGstAndSettings: false,
    },
  },
  {
    role: 'Inventory Manager',
    description: 'Manages medicine master, batches, stock adjustments, suppliers, and purchases.',
    permissions: {
      posBilling: false, applyHighDiscount: false, authorizeRestrictedDrugs: false, cancelOrReturnBill: false,
      manageMedicines: true, adjustInventory: true, managePurchases: true, manageSuppliers: true,
      viewFinancialReports: false, configureWebsite: false, configureGstAndSettings: false,
    },
  },
  {
    role: 'Accountant',
    description: 'Accesses GST summaries, sales/purchase reports, customer & supplier ledgers.',
    permissions: {
      posBilling: false, applyHighDiscount: false, authorizeRestrictedDrugs: false, cancelOrReturnBill: false,
      manageMedicines: false, adjustInventory: false, managePurchases: false, manageSuppliers: false,
      viewFinancialReports: true, configureWebsite: false, configureGstAndSettings: false,
    },
  },
  {
    role: 'Read-only Staff',
    description: 'View-only access for trainees or auditors.',
    permissions: {
      posBilling: false, applyHighDiscount: false, authorizeRestrictedDrugs: false, cancelOrReturnBill: false,
      manageMedicines: false, adjustInventory: false, managePurchases: false, manageSuppliers: false,
      viewFinancialReports: false, configureWebsite: false, configureGstAndSettings: false,
    },
  },
];

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

interface LocalStore {
  profiles: PharmacyProfile[];
  medicines: MedicineWithStock[];
  suppliers: Supplier[];
  customers: Customer[];
  sales: SaleInvoice[];
  purchases: PurchaseInvoice[];
  movements: StockMovement[];
  syncLogs: SyncLog[];
}

function createInitialStore(): LocalStore {
  const now = new Date().toISOString();
  const profiles: PharmacyProfile[] = [
    {
      id: 'prof_standard', slug: 'standard-pharmacy', name: 'Your Trusted Pharmacy',
      tagline: 'Genuine Medicines, Wellness Care & Expert Pharmacist Guidance',
      about: 'Your neighborhood healthcare partner committed to 100% genuine batch-verified medicines, temperature-controlled storage, fast prescription fulfillment, and compassionate pharmacist care for your family.',
      theme: 'emerald-care', accentColor: '#059669', logoText: 'RX',
      address: 'Shop 12, Central Health Plaza, Main Market Road', city: 'New Delhi', state: 'Delhi', pincode: '110001',
      phone: '+91 98110 24680', whatsapp: '919811024680', email: 'care@trustedpharmacy.in',
      businessHours: 'Mon - Sun: 8:00 AM - 10:30 PM', gstin: '07AAACT1234A1Z5',
      drugLicenceNo: 'DL-ND-20B-2024-10412 / 21B-10413', drugLicenceType: 'Retail & Restricted Retail (Form 20 & Form 21)',
      licenceHolderName: 'Registered Store Proprietor', pharmacistName: 'Dr. Priya Nair (B.Pharm)',
      pharmacistRegNo: 'DPC-REG-41820', pharmacistQualification: 'B.Pharm, Registered Pharmacist',
      pharmacistBio: '10+ years of clinical dispensing experience ensuring safe dosage counseling, drug interaction checks, and strict Schedule H/H1 verification.',
      upiVpa: 'trustedpharmacy@upi', mapEmbedQuery: 'New+Delhi', showExactStockPublic: true, hideRestrictedPublic: true,
      alertLowStockThreshold: 15, alertExpiryDays: 60, lastSyncedAt: now, demoBadgeText: '00 STANDARD GENERIC TEMPLATE',
    },
    {
      id: 'prof_nizamgarh', slug: 'nizamgarh-care', name: 'Nizamgarh Care Pharmacy',
      tagline: 'Your Trusted Neighborhood Medical Store & Healthcare Partner',
      about: 'Serving Nizamgarh and surrounding areas with genuine medicines, cold-chain storage, and digital GST billing.',
      theme: 'emerald-care', accentColor: '#059669', logoText: 'NC',
      address: 'Shop No. 14, Main Market Road, Near Tehsil Crossing', city: 'Nizamgarh', state: 'Uttar Pradesh', pincode: '276206',
      phone: '+91 98390 11223', whatsapp: '919839011223', email: 'care@nizamgarhpharmacy.demo',
      businessHours: 'Mon - Sun: 8:00 AM - 10:30 PM', gstin: '09AABCN1234F1Z5',
      drugLicenceNo: 'UP-AZM-20B-2024-00418 / 21B-00419', drugLicenceType: 'Retail & Restricted Retail (Form 20 & Form 21)',
      licenceHolderName: 'Rajeshwar Prasad Mishra', pharmacistName: 'Dr. Ananya Verma (B.Pharm)',
      pharmacistRegNo: 'UPPC-REG-48291', pharmacistQualification: 'B.Pharm, Registered Pharmacist',
      pharmacistBio: '11+ years of clinical dispensing experience ensuring safe dosage counseling and strict Schedule H/H1 verification.',
      upiVpa: 'nizamgarhcare@upi', mapEmbedQuery: 'Nizamgarh', showExactStockPublic: false, hideRestrictedPublic: true,
      alertLowStockThreshold: 15, alertExpiryDays: 60, lastSyncedAt: now, demoBadgeText: 'FICTIONAL DEMO PROFILE 1',
    },
    {
      id: 'prof_metroplus', slug: 'metroplus-chemists', name: 'MetroPlus Chemists & Druggists',
      tagline: 'Fast, Verified & Digitally Connected Urban Pharmacy',
      about: 'High-speed prescription counter, chronic care refills, and real-time medicine availability check.',
      theme: 'ocean-teal', accentColor: '#0d9488', logoText: 'MP',
      address: 'G-12, Vibhuti Khand Arcade, Gomti Nagar', city: 'Lucknow', state: 'Uttar Pradesh', pincode: '226010',
      phone: '+91 99180 44556', whatsapp: '919918044556', email: 'desk@metropluschemists.demo',
      businessHours: 'Mon - Sat: 7:30 AM - 11:00 PM', gstin: '09AABCM7788K1Z2',
      drugLicenceNo: 'UP-LKO-20-2023-09122 / 21-09123', drugLicenceType: 'Retail Chemist & Druggist',
      licenceHolderName: 'Vikramaditya Singh', pharmacistName: 'Mohd. Faizan Khan (M.Pharm)',
      pharmacistRegNo: 'UPPC-REG-51904', pharmacistQualification: 'M.Pharm, Registered Pharmacist',
      pharmacistBio: 'Specialist in chronic care medication therapy management and insulin cold-chain storage.',
      upiVpa: 'metropluslko@okicici', mapEmbedQuery: 'Lucknow', showExactStockPublic: true, hideRestrictedPublic: true,
      alertLowStockThreshold: 20, alertExpiryDays: 60, lastSyncedAt: now, demoBadgeText: 'FICTIONAL DEMO PROFILE 2',
    },
    {
      id: 'prof_aarogya', slug: 'aarogya-wellness', name: 'Aarogya Wellness Pharmacy',
      tagline: 'Holistic Family Care, Supplements & Genuine Medicines',
      about: 'Your neighborhood wellness store combining modern pharmaceuticals, pediatric care, and nutrition.',
      theme: 'warm-wellness', accentColor: '#047857', logoText: 'AW',
      address: 'Plot 28, Malviya Nagar Central Market', city: 'Jaipur', state: 'Rajasthan', pincode: '302017',
      phone: '+91 98290 77889', whatsapp: '919829077889', email: 'hello@aarogyawellness.demo',
      businessHours: 'Mon - Sun: 8:30 AM - 10:00 PM', gstin: '08AABCA4455D1Z9',
      drugLicenceNo: 'RJ-JPR-20-2024-03314 / 21-03315', drugLicenceType: 'Retail Pharmacy',
      licenceHolderName: 'Meenakshi Sharma', pharmacistName: 'Priya Rathore (B.Pharm)',
      pharmacistRegNo: 'RPC-REG-31045', pharmacistQualification: 'B.Pharm, Registered Pharmacist',
      pharmacistBio: 'Dedicated to maternal & pediatric medication safety and nutritional counseling.',
      upiVpa: 'aarogyajaipur@ybl', mapEmbedQuery: 'Jaipur', showExactStockPublic: false, hideRestrictedPublic: true,
      alertLowStockThreshold: 12, alertExpiryDays: 90, lastSyncedAt: now, demoBadgeText: 'FICTIONAL DEMO PROFILE 3',
    },
    {
      id: 'prof_greencross', slug: 'greencross-medimart', name: 'GreenCross MediMart',
      tagline: '24/7 Clinical Pharmacy & Surgical Essentials',
      about: 'Round-the-clock pharmacy offering emergency medicines and surgical disposables.',
      theme: 'emerald-care', accentColor: '#10b981', logoText: 'GC',
      address: 'Ground Floor, Apex Medical Plaza, Kothrud', city: 'Pune', state: 'Maharashtra', pincode: '411038',
      phone: '+91 97650 33441', whatsapp: '919765033441', email: 'support@greencrossmedimart.demo',
      businessHours: 'Open 24 Hours (All 7 Days)', gstin: '27AABCG9981M1Z1',
      drugLicenceNo: 'MH-PUN-20-2024-11890 / 21-11891', drugLicenceType: '24x7 Retail & Surgical Pharmacy',
      licenceHolderName: 'Sandeep Kulkarni', pharmacistName: 'Rohan Deshmukh (B.Pharm)',
      pharmacistRegNo: 'MSPC-REG-77412', pharmacistQualification: 'B.Pharm, Registered Pharmacist',
      pharmacistBio: 'Experienced in critical care dispensing, surgical kits, and rapid prescription fulfillment.',
      upiVpa: 'greencrosspune@oksbi', mapEmbedQuery: 'Pune', showExactStockPublic: true, hideRestrictedPublic: false,
      alertLowStockThreshold: 25, alertExpiryDays: 60, lastSyncedAt: now, demoBadgeText: 'FICTIONAL DEMO PROFILE 4',
    },
  ];

  const baseMeds = [
    { name: 'Dolo 650', brand: 'Micro Labs', generic: 'Paracetamol', comp: 'Paracetamol IP 650mg', cat: 'Fever & Pain', form: 'Tablet (15s)', str: '650mg', gst: 12, mrp: 34, sp: 32, pp: 22, qty: 120, expDays: 420, rx: false, sch: 'OTC' as const },
    { name: 'Pan-D Capsule', brand: 'Alkem', generic: 'Pantoprazole + Domperidone', comp: 'Pantoprazole 40mg + Domperidone 30mg', cat: 'Gastric & Digestive', form: 'Capsule (15s)', str: '40mg', gst: 12, mrp: 210, sp: 195, pp: 140, qty: 80, expDays: 365, rx: true, sch: 'Schedule H' as const },
    { name: 'Shelcal 500', brand: 'Torrent', generic: 'Calcium + Vitamin D3', comp: 'Calcium 500mg + Vit D3 250IU', cat: 'Vitamins & Supplements', form: 'Tablet (15s)', str: '500mg', gst: 12, mrp: 144, sp: 135, pp: 96, qty: 95, expDays: 500, rx: false, sch: 'OTC' as const },
    { name: 'Cetrizine 10mg', brand: 'Cipla', generic: 'Cetirizine', comp: 'Cetirizine HCl IP 10mg', cat: 'Allergy & Cold', form: 'Tablet (10s)', str: '10mg', gst: 12, mrp: 24, sp: 22, pp: 14, qty: 160, expDays: 540, rx: false, sch: 'OTC' as const },
    { name: 'Telma 40', brand: 'Glenmark', generic: 'Telmisartan', comp: 'Telmisartan IP 40mg', cat: 'Cardiac & BP', form: 'Tablet (15s)', str: '40mg', gst: 12, mrp: 185, sp: 175, pp: 128, qty: 50, expDays: 45, rx: true, sch: 'Schedule H' as const },
    { name: 'Glycomet-GP 2', brand: 'USV', generic: 'Glimepiride + Metformin', comp: 'Glimepiride 2mg + Metformin 500mg', cat: 'Diabetes Care', form: 'Tablet (15s)', str: '2mg', gst: 12, mrp: 162, sp: 154, pp: 112, qty: 12, expDays: 240, rx: true, sch: 'Schedule H' as const },
    { name: 'Augmentin 625 Duo', brand: 'GSK', generic: 'Amoxicillin + Clavulanate', comp: 'Amoxicillin 500mg + Clavulanic Acid 125mg', cat: 'Antibiotics', form: 'Tablet (10s)', str: '625mg', gst: 12, mrp: 223, sp: 210, pp: 158, qty: 45, expDays: 290, rx: true, sch: 'Schedule H1' as const },
    { name: 'Electral ORS Sachet', brand: 'FDC', generic: 'Oral Rehydration Salts', comp: 'WHO Formula ORS 21.8g', cat: 'Gastric & Digestive', form: 'Powder (21.8g)', str: '21.8g', gst: 5, mrp: 22, sp: 21, pp: 15, qty: 110, expDays: 400, rx: false, sch: 'OTC' as const },
    { name: 'Volini Pain Relief Gel', brand: 'Sun Pharma', generic: 'Diclofenac', comp: 'Diclofenac 1.16% + Menthol', cat: 'Fever & Pain', form: 'Gel (30g)', str: '30g', gst: 12, mrp: 145, sp: 138, pp: 98, qty: 0, expDays: 300, rx: false, sch: 'OTC' as const },
    { name: 'Becosules Capsules', brand: 'Pfizer', generic: 'B-Complex + Vitamin C', comp: 'Vitamin B-Complex + Ascorbic Acid', cat: 'Vitamins & Supplements', form: 'Capsule (20s)', str: '20s', gst: 12, mrp: 56, sp: 54, pp: 39, qty: 65, expDays: -10, rx: false, sch: 'OTC' as const },
  ];

  const medicines: MedicineWithStock[] = [];
  const suppliers: Supplier[] = [];
  const customers: Customer[] = [];
  const sales: SaleInvoice[] = [];
  const purchases: PurchaseInvoice[] = [];
  const movements: StockMovement[] = [];
  const syncLogs: SyncLog[] = [];

  for (const p of profiles) {
    const supId = `sup_${p.id}_1`;
    suppliers.push({
      id: supId, profileId: p.id, name: `${p.logoText} Pharma Distributors Pvt Ltd`,
      contactPerson: 'Suresh Agrawal', phone: '+91 94150 22110', email: `orders@${p.slug}.demo`,
      address: 'Wholesale Drug Market, Sector 4', gstin: '09AAACP1122G1Z3',
      drugLicenceNo: 'WHL-20B-8812', paymentTerms: '30 Days Credit', outstandingBalance: 12400,
    });

    const custId = `cust_${p.id}_1`;
    customers.push(
      { id: custId, profileId: p.id, name: 'Ramesh Kumar Verma', phone: '9839123456', address: '12 Civil Lines', totalPurchases: 1450, outstandingBalance: 0, lastVisitAt: now },
      { id: `cust_${p.id}_2`, profileId: p.id, name: 'Sunita Devi', phone: '9839654321', address: '45 Gandhi Nagar', totalPurchases: 680, outstandingBalance: 180, lastVisitAt: now }
    );

    baseMeds.forEach((m, idx) => {
      const medId = `med_${p.id}_${idx + 1}`;
      const batchId = `bat_${p.id}_${idx + 1}`;
      const exp = daysFromNow(m.expDays);
      const validQty = m.expDays > 0 ? m.qty : 0;
      medicines.push({
        id: medId, profileId: p.id, name: m.name, brand: m.brand, genericName: m.generic,
        manufacturer: m.brand, composition: m.comp, category: m.cat, dosageForm: m.form,
        strength: m.str, hsnCode: '30049099', gstRate: m.gst, barcode: `890${idx}${p.logoText}`,
        prescriptionRequired: m.rx, scheduleClass: m.sch, isActive: true, isPublic: true,
        minStockAlert: 15, updatedAt: now, totalAvailableQty: validQty,
        nearestExpiry: m.expDays > 0 && m.qty > 0 ? exp : null,
        lowestSellingPrice: m.sp, highestMrp: m.mrp,
        batches: [{
          id: batchId, profileId: p.id, medicineId: medId, batchNumber: `${p.logoText}24${10 + idx}A`,
          mfgDate: daysFromNow(-120), expiryDate: exp, purchasePrice: m.pp, mrp: m.mrp,
          sellingPrice: m.sp, initialQty: m.qty + 10, availableQty: m.qty,
          supplierId: supId, purchaseInvoiceRef: `PINV-${p.logoText}-001`, createdAt: now,
        }],
      });
      movements.push({
        id: `mov_${p.id}_${idx}`, profileId: p.id, medicineId: medId, medicineName: m.name,
        batchId, batchNumber: `${p.logoText}24${10 + idx}A`, transactionType: 'OPENING',
        qtyChange: m.qty, previousQty: 0, newQty: m.qty, performedBy: 'Owner',
        reason: 'Initial demo stock', referenceDoc: 'OPENING-SEED', createdAt: now,
      });
    });

    sales.push({
      id: `inv_${p.id}_1`, profileId: p.id, invoiceNumber: `INV-${p.logoText}-1001`,
      customerId: custId, customerName: 'Ramesh Kumar Verma', customerPhone: '9839123456',
      paymentMethod: 'UPI', paymentDetails: 'Verified UPI', subtotal: 454, discountTotal: 0,
      taxableTotal: 405.36, cgstTotal: 24.32, sgstTotal: 24.32, roundOff: 0, netAmount: 454,
      status: 'COMPLETED', pharmacistAuthBy: 'Owner', createdBy: 'Owner', createdAt: now,
      items: [
        { medicineId: `med_${p.id}_1`, medicineName: 'Dolo 650', batchId: `bat_${p.id}_1`, batchNumber: `${p.logoText}2410A`, expiryDate: daysFromNow(420), hsnCode: '30049099', qty: 2, mrp: 34, sellingPrice: 32, discountPct: 0, gstRate: 12, taxableAmount: 57.14, cgstAmount: 3.43, sgstAmount: 3.43, totalAmount: 64 },
        { medicineId: `med_${p.id}_2`, medicineName: 'Pan-D Capsule', batchId: `bat_${p.id}_2`, batchNumber: `${p.logoText}2411A`, expiryDate: daysFromNow(365), hsnCode: '30049099', qty: 2, mrp: 210, sellingPrice: 195, discountPct: 0, gstRate: 12, taxableAmount: 348.22, cgstAmount: 20.89, sgstAmount: 20.89, totalAmount: 390 },
      ],
    });

    purchases.push({
      id: `pur_${p.id}_1`, profileId: p.id, invoiceNumber: `PINV-${p.logoText}-001`,
      supplierId: supId, supplierName: `${p.logoText} Pharma Distributors Pvt Ltd`,
      invoiceDate: daysFromNow(-5), subtotal: 12500, gstTotal: 1500, totalAmount: 14000,
      paidAmount: 14000, status: 'RECEIVED', createdBy: 'Owner', createdAt: now, items: [],
    });

    syncLogs.push({
      id: `sync_${p.id}_1`, profileId: p.id, eventType: 'INITIAL_SYNC',
      summary: 'Catalog, batch stock, and public website availability synchronized',
      status: 'SUCCESS', createdAt: now,
    });
  }

  return { profiles, medicines, suppliers, customers, sales, purchases, movements, syncLogs };
}

function getStore(): LocalStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  const fresh = createInitialStore();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

function saveStore(store: LocalStore) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export async function handleLocalDemoApi<T>(path: string, options: RequestInit, profileId: string, staffRole: StaffRole): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(String(options.body)) : {};
  const store = getStore();
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  if (path === '/profiles' && method === 'GET') return store.profiles as T;
  if (path === '/profiles/roles' && method === 'GET') return ROLES_DATA as T;
  if (path === '/profiles/reset-demo' && method === 'POST') {
    const fresh = createInitialStore();
    saveStore(fresh);
    return { profiles: fresh.profiles } as T;
  }
  if (path === '/profiles/current' && method === 'GET') {
    return (store.profiles.find((p) => p.id === profileId) || store.profiles[0]) as T;
  }
  if (path === '/profiles/current' && method === 'PATCH') {
    const idx = store.profiles.findIndex((p) => p.id === profileId);
    if (idx >= 0) {
      store.profiles[idx] = { ...store.profiles[idx], ...body, lastSyncedAt: now };
      saveStore(store);
      return store.profiles[idx] as T;
    }
  }

  // Public routes
  if (path.startsWith('/public/')) {
    const [cleanPath, queryStr] = path.split('?');
    const parts = cleanPath.split('/').filter(Boolean); // ['public', slug, 'medicines'?]
    const slug = parts[1];
    const prof = store.profiles.find((p) => p.slug === slug) || store.profiles[0];
    const profMeds = store.medicines.filter((m) => m.profileId === prof.id && m.isActive && m.isPublic);

    if (parts.length === 2) {
      const catMap = new Map<string, number>();
      profMeds.forEach((m) => catMap.set(m.category, (catMap.get(m.category) || 0) + 1));
      const categories = Array.from(catMap.entries()).map(([category, count]) => ({ category, count }));
      const { upiVpa: _u, ...publicProfile } = prof;
      return { profile: publicProfile, categories } as T;
    }

    if (parts[2] === 'medicines') {
      const qp = new URLSearchParams(queryStr || '');
      const search = (qp.get('search') || '').toLowerCase();
      const cat = qp.get('category') || 'All';
      const brand = qp.get('brand') || 'All';
      const avail = qp.get('availability') || 'All';

      const items = profMeds
        .filter((m) => !(prof.hideRestrictedPublic && (m.scheduleClass === 'Schedule H1' || m.scheduleClass === 'Schedule X')))
        .filter((m) => !search || m.name.toLowerCase().includes(search) || m.genericName.toLowerCase().includes(search) || m.brand.toLowerCase().includes(search))
        .filter((m) => cat === 'All' || m.category === cat)
        .filter((m) => brand === 'All' || m.brand === brand)
        .map((m) => {
          const qty = m.totalAvailableQty;
          const stockStatus = qty <= 0 ? 'Out of Stock' : qty <= m.minStockAlert ? 'Low Stock' : 'In Stock';
          return {
            id: m.id, name: m.name, brand: m.brand, genericName: m.genericName,
            manufacturer: m.manufacturer, composition: m.composition, category: m.category,
            dosageForm: m.dosageForm, strength: m.strength, prescriptionRequired: m.prescriptionRequired,
            scheduleClass: m.scheduleClass, stockStatus,
            ...(prof.showExactStockPublic ? { availableQty: qty } : {}),
            mrp: m.highestMrp, updatedAt: m.updatedAt,
          };
        })
        .filter((i) => avail === 'All' || i.stockStatus === avail);

      return {
        items,
        brands: [...new Set(profMeds.map((m) => m.brand))].sort(),
        categories: [...new Set(profMeds.map((m) => m.category))].sort(),
        lastSyncedAt: prof.lastSyncedAt,
      } as T;
    }
  }

  // Inventory routes
  if (path.startsWith('/inventory/medicines')) {
    const [cleanPath, queryStr] = path.split('?');
    if (method === 'GET') {
      const qp = new URLSearchParams(queryStr || '');
      const search = (qp.get('search') || '').toLowerCase();
      return store.medicines
        .filter((m) => m.profileId === profileId)
        .filter((m) => !search || m.name.toLowerCase().includes(search) || m.genericName.toLowerCase().includes(search) || m.brand.toLowerCase().includes(search)) as T;
    }
    if (method === 'POST') {
      const id = `med_${Date.now()}`;
      const b = body.initialBatch;
      const newMed: MedicineWithStock = {
        id, profileId, name: body.name, brand: body.brand, genericName: body.genericName,
        manufacturer: body.manufacturer || body.brand, composition: body.composition || '',
        category: body.category || 'General', dosageForm: body.dosageForm || 'Tablet',
        strength: body.strength || '', hsnCode: body.hsnCode || '30049099', gstRate: Number(body.gstRate || 12),
        barcode: body.barcode || String(Date.now()), prescriptionRequired: Boolean(body.prescriptionRequired),
        scheduleClass: body.scheduleClass || 'OTC', isActive: true, isPublic: body.isPublic !== false,
        minStockAlert: 15, updatedAt: now, totalAvailableQty: Number(b?.qty || 0),
        nearestExpiry: b?.expiryDate || null, lowestSellingPrice: Number(b?.sellingPrice || 0),
        highestMrp: Number(b?.mrp || 0),
        batches: b ? [{
          id: `bat_${Date.now()}`, profileId, medicineId: id, batchNumber: b.batchNumber,
          mfgDate: now.slice(0, 10), expiryDate: b.expiryDate, purchasePrice: Number(b.purchasePrice),
          mrp: Number(b.mrp), sellingPrice: Number(b.sellingPrice), initialQty: Number(b.qty),
          availableQty: Number(b.qty), supplierId: null, purchaseInvoiceRef: 'OPENING', createdAt: now,
        }] : [],
      };
      store.medicines.push(newMed);
      saveStore(store);
      return newMed as T;
    }
    if (method === 'PATCH') {
      const medId = cleanPath.split('/').pop();
      const med = store.medicines.find((m) => m.id === medId && m.profileId === profileId);
      if (med) {
        Object.assign(med, body, { updatedAt: now });
        saveStore(store);
        return med as T;
      }
    }
  }

  if (path === '/inventory/alerts') {
    const meds = store.medicines.filter((m) => m.profileId === profileId);
    const batches = meds.flatMap((m) => m.batches.filter((b) => b.availableQty > 0).map((b) => ({ ...b, medicine_name: m.name, batch_number: b.batchNumber, available_qty: b.availableQty, expiry_date: b.expiryDate })));
    return {
      expired: batches.filter((b) => b.expiry_date <= today),
      exp30: batches.filter((b) => b.expiry_date > today && b.expiry_date <= daysFromNow(30)),
      exp60: batches.filter((b) => b.expiry_date > daysFromNow(30) && b.expiry_date <= daysFromNow(60)),
      exp90: batches.filter((b) => b.expiry_date > daysFromNow(60) && b.expiry_date <= daysFromNow(90)),
      outOfStock: meds.filter((m) => m.totalAvailableQty <= 0).map((m) => ({ id: m.id, name: m.name, valid_qty: 0, min_stock_alert: m.minStockAlert })),
      lowStock: meds.filter((m) => m.totalAvailableQty > 0 && m.totalAvailableQty <= m.minStockAlert).map((m) => ({ id: m.id, name: m.name, valid_qty: m.totalAvailableQty, min_stock_alert: m.minStockAlert })),
    } as T;
  }

  if (path === '/inventory/movements') return store.movements.filter((m) => m.profileId === profileId) as T;
  if (path === '/inventory/sync-logs') return store.syncLogs.filter((s) => s.profileId === profileId) as T;

  if (path.startsWith('/pos/invoices')) {
    if (method === 'GET') return store.sales.filter((s) => s.profileId === profileId) as T;
    if (method === 'POST' && path === '/pos/invoices') {
      const prof = store.profiles.find((p) => p.id === profileId)!;
      const invNo = `INV-${prof.logoText}-${1001 + store.sales.filter((s) => s.profileId === profileId).length}`;
      let subtotal = 0, taxableTotal = 0, cgstTotal = 0, sgstTotal = 0, discountTotal = 0;
      const items = (body.items || []).map((it: any) => {
        const med = store.medicines.find((m) => m.id === it.medicineId)!;
        const batch = med.batches.find((b) => b.id === it.batchId)!;
        if (body.status !== 'HELD') {
          batch.availableQty = Math.max(0, batch.availableQty - it.qty);
          med.totalAvailableQty = med.batches.filter((b) => b.expiryDate > today).reduce((s, b) => s + b.availableQty, 0);
        }
        const gross = batch.sellingPrice * it.qty;
        const disc = +(gross * ((it.discountPct || 0) / 100)).toFixed(2);
        const total = +(gross - disc).toFixed(2);
        const taxable = +(total / (1 + med.gstRate / 100)).toFixed(2);
        const gst = +(total - taxable).toFixed(2);
        subtotal += gross; discountTotal += disc; taxableTotal += taxable; cgstTotal += gst / 2; sgstTotal += gst / 2;
        return {
          medicineId: med.id, medicineName: med.name, batchId: batch.id, batchNumber: batch.batchNumber,
          expiryDate: batch.expiryDate, hsnCode: med.hsnCode, qty: it.qty, mrp: batch.mrp,
          sellingPrice: batch.sellingPrice, discountPct: it.discountPct || 0, gstRate: med.gstRate,
          taxableAmount: taxable, cgstAmount: +(gst / 2).toFixed(2), sgstAmount: +(gst / 2).toFixed(2), totalAmount: total,
        };
      });
      const netAmount = Math.round(subtotal - discountTotal);
      const inv: SaleInvoice = {
        id: `inv_${Date.now()}`, profileId, invoiceNumber: invNo, customerId: body.customerId || null,
        customerName: body.customerName || 'Walk-in Customer', customerPhone: body.customerPhone || '',
        paymentMethod: body.paymentMethod || 'UPI', paymentDetails: body.paymentDetails || '',
        subtotal: +subtotal.toFixed(2), discountTotal: +discountTotal.toFixed(2), taxableTotal: +taxableTotal.toFixed(2),
        cgstTotal: +cgstTotal.toFixed(2), sgstTotal: +sgstTotal.toFixed(2), roundOff: +(netAmount - (subtotal - discountTotal)).toFixed(2),
        netAmount, status: body.status === 'HELD' ? 'HELD' : 'COMPLETED', pharmacistAuthBy: body.pharmacistAuthBy || null,
        createdBy: staffRole, createdAt: now, items,
      };
      store.sales.unshift(inv);
      prof.lastSyncedAt = now;
      store.syncLogs.unshift({ id: `sync_${Date.now()}`, profileId, eventType: 'POS_SALE_SYNC', summary: `Invoice ${invNo} synced to public website`, status: 'SUCCESS', createdAt: now });
      saveStore(store);
      return inv as T;
    }
  }

  if (path === '/purchases/suppliers') {
    if (method === 'GET') return store.suppliers.filter((s) => s.profileId === profileId) as T;
    if (method === 'POST') {
      const sup: Supplier = { id: `sup_${Date.now()}`, profileId, ...body, outstandingBalance: 0 };
      store.suppliers.push(sup);
      saveStore(store);
      return sup as T;
    }
  }
  if (path === '/purchases/invoices') {
    if (method === 'GET') return store.purchases.filter((p) => p.profileId === profileId) as T;
  }
  if (path === '/customers') {
    if (method === 'GET') return store.customers.filter((c) => c.profileId === profileId) as T;
    if (method === 'POST') {
      const c: Customer = { id: `cust_${Date.now()}`, profileId, ...body, totalPurchases: 0, outstandingBalance: 0, lastVisitAt: null };
      store.customers.push(c);
      saveStore(store);
      return c as T;
    }
  }

  if (path === '/reports/dashboard') {
    const profSales = store.sales.filter((s) => s.profileId === profileId && s.status === 'COMPLETED');
    const totalRevenue = profSales.reduce((s, x) => s + x.netAmount, 0);
    const totalTaxable = profSales.reduce((s, x) => s + x.taxableTotal, 0);
    const totalGst = profSales.reduce((s, x) => s + x.cgstTotal + x.sgstTotal, 0);
    const meds = store.medicines.filter((m) => m.profileId === profileId);
    const totalUnits = meds.reduce((s, m) => s + m.totalAvailableQty, 0);
    const costVal = meds.reduce((s, m) => s + m.batches.reduce((bs, b) => bs + (b.expiryDate > today ? b.availableQty * b.purchasePrice : 0), 0), 0);
    return {
      kpis: {
        todaySales: totalRevenue, monthlySales: totalRevenue, totalRevenue, totalTaxable, totalGst,
        totalDiscounts: 0, refundsTotal: 0, invoiceCount: profSales.length,
        avgBillValue: profSales.length ? +(totalRevenue / profSales.length).toFixed(2) : 0,
        purchaseTotal: 14000, estimatedGrossProfit: +(totalTaxable * 0.24).toFixed(2),
        customerOutstanding: 180, supplierOutstanding: 12400, totalProducts: meds.length,
        totalUnits, inventoryCostValuation: +costVal.toFixed(2), inventoryMrpValuation: +(costVal * 1.35).toFixed(2),
      },
      dailySales: [{ date: today.slice(5), sales: totalRevenue }],
      paymentMix: [{ method: 'UPI', amount: totalRevenue }],
      categorySales: [{ category: 'Fever & Pain', amount: totalRevenue * 0.4 }, { category: 'Gastric & Digestive', amount: totalRevenue * 0.6 }],
      topProducts: profSales.flatMap((s) => s.items).slice(0, 5).map((i) => ({ name: i.medicineName, qty: i.qty, revenue: i.totalAmount })),
    } as T;
  }

  if (path === '/reports/gst-summary') {
    return [{ gst_rate: 12, taxable: 405.36, cgst: 24.32, sgst: 24.32, total: 454 }] as T;
  }

  return [] as T;
}
