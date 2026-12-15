import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function isoDaysAgo(days: number, hourOffset = 11): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hourOffset, Math.floor(Math.random() * 50), 0, 0);
  return d.toISOString();
}

export function seedDatabase(db: DatabaseSync, forceReset = false): void {
  const existing = db.prepare('SELECT COUNT(*) as cnt FROM profiles').get() as { cnt: number };
  if (existing.cnt > 0 && !forceReset) {
    return;
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    if (forceReset) {
      db.exec(`
        DELETE FROM sync_logs;
        DELETE FROM stock_movements;
        DELETE FROM purchase_items;
        DELETE FROM purchase_invoices;
        DELETE FROM sale_items;
        DELETE FROM sale_invoices;
        DELETE FROM batches;
        DELETE FROM customers;
        DELETE FROM suppliers;
        DELETE FROM medicines;
        DELETE FROM profiles;
      `);
    }

    const now = new Date().toISOString();

    const profiles = [
      {
        id: 'prof_standard',
        slug: 'standard-pharmacy',
        name: 'Your Trusted Pharmacy',
        tagline: 'Genuine Medicines, Wellness Care & Expert Pharmacist Guidance',
        about:
          'Your neighborhood healthcare partner committed to 100% genuine batch-verified medicines, temperature-controlled storage, fast prescription fulfillment, and compassionate pharmacist care for your family.',
        theme: 'emerald-care',
        accent_color: '#059669',
        logo_text: 'RX',
        address: 'Shop 12, Central Health Plaza, Main Market Road',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110001',
        phone: '+91 98110 24680',
        whatsapp: '919811024680',
        email: 'care@trustedpharmacy.in',
        business_hours: 'Mon - Sun: 8:00 AM - 10:30 PM',
        gstin: '07AAACT1234A1Z5',
        drug_licence_no: 'DL-ND-20B-2024-10412 / 21B-10413',
        drug_licence_type: 'Retail & Restricted Retail (Form 20 & Form 21)',
        licence_holder_name: 'Registered Store Proprietor',
        pharmacist_name: 'Dr. Priya Nair (B.Pharm)',
        pharmacist_reg_no: 'DPC-REG-41820',
        pharmacist_qualification: 'B.Pharm, Registered Pharmacist',
        pharmacist_bio:
          '10+ years of clinical dispensing experience ensuring safe dosage counseling, drug interaction checks, and strict Schedule H/H1 verification.',
        upi_vpa: 'trustedpharmacy@upi',
        map_embed_query: 'Connaught+Place,New+Delhi',
        show_exact_stock_public: 1,
        hide_restricted_public: 1,
        alert_low_stock_threshold: 15,
        alert_expiry_days: 60,
        last_synced_at: now,
        demo_badge_text: '00 STANDARD GENERIC TEMPLATE',
      },
      {
        id: 'prof_nizamgarh',
        slug: 'nizamgarh-care',
        name: 'Nizamgarh Care Pharmacy',
        tagline: 'Your Trusted Neighborhood Medical Store & Healthcare Partner',
        about:
          'Serving Nizamgarh and surrounding areas with genuine medicines, cold-chain storage, digital GST billing, and live online stock verification powered by HillsBuzz Pharmacy Suite.',
        theme: 'emerald-care',
        accent_color: '#059669',
        logo_text: 'NC',
        address: 'Shop No. 14, Main Market Road, Near Tehsil Crossing',
        city: 'Nizamgarh',
        state: 'Uttar Pradesh',
        pincode: '276206',
        phone: '+91 98390 11223',
        whatsapp: '919839011223',
        email: 'care@nizamgarhpharmacy.demo',
        business_hours: 'Mon - Sun: 8:00 AM - 10:30 PM',
        gstin: '09AABCN1234F1Z5',
        drug_licence_no: 'UP-AZM-20B-2024-00418 / 21B-00419',
        drug_licence_type: 'Retail & Restricted Retail (Form 20 & Form 21)',
        licence_holder_name: 'Rajeshwar Prasad Mishra',
        pharmacist_name: 'Dr. Ananya Verma (B.Pharm)',
        pharmacist_reg_no: 'UPPC-REG-48291',
        pharmacist_qualification: 'B.Pharm, Registered Pharmacist (UP Pharmacy Council)',
        pharmacist_bio:
          '11+ years of clinical dispensing experience ensuring safe dosage counseling and strict Schedule H/H1 verification.',
        upi_vpa: 'nizamgarhcare@upi',
        map_embed_query: 'Nizamgarh,Azamgarh,Uttar+Pradesh',
        show_exact_stock_public: 0,
        hide_restricted_public: 1,
        alert_low_stock_threshold: 15,
        alert_expiry_days: 60,
        last_synced_at: now,
        demo_badge_text: 'FICTIONAL DEMO PROFILE 1',
      },
      {
        id: 'prof_metroplus',
        slug: 'metroplus-chemists',
        name: 'MetroPlus Chemists & Druggists',
        tagline: 'Fast, Verified & Digitally Connected Urban Pharmacy',
        about:
          'High-speed prescription counter, chronic care refills, and real-time medicine availability check for Gomti Nagar residents.',
        theme: 'ocean-teal',
        accent_color: '#0d9488',
        logo_text: 'MP',
        address: 'G-12, Vibhuti Khand Arcade, Gomti Nagar',
        city: 'Lucknow',
        state: 'Uttar Pradesh',
        pincode: '226010',
        phone: '+91 99180 44556',
        whatsapp: '919918044556',
        email: 'desk@metropluschemists.demo',
        business_hours: 'Mon - Sat: 7:30 AM - 11:00 PM | Sun: 9:00 AM - 9:00 PM',
        gstin: '09AABCM7788K1Z2',
        drug_licence_no: 'UP-LKO-20-2023-09122 / 21-09123',
        drug_licence_type: 'Retail Chemist & Druggist (Form 20 & Form 21)',
        licence_holder_name: 'Vikramaditya Singh',
        pharmacist_name: 'Mohd. Faizan Khan (M.Pharm)',
        pharmacist_reg_no: 'UPPC-REG-51904',
        pharmacist_qualification: 'M.Pharm (Pharmacology), Registered Pharmacist',
        pharmacist_bio:
          'Specialist in chronic care medication therapy management, insulin cold-chain storage, and drug interaction checks.',
        upi_vpa: 'metropluslko@okicici',
        map_embed_query: 'Gomti+Nagar,Lucknow,Uttar+Pradesh',
        show_exact_stock_public: 1,
        hide_restricted_public: 1,
        alert_low_stock_threshold: 20,
        alert_expiry_days: 60,
        last_synced_at: now,
        demo_badge_text: 'FICTIONAL DEMO PROFILE 2',
      },
      {
        id: 'prof_aarogya',
        slug: 'aarogya-wellness',
        name: 'Aarogya Wellness Pharmacy',
        tagline: 'Holistic Family Care, Supplements & Genuine Medicines',
        about:
          'Your neighborhood wellness store combining modern pharmaceuticals, pediatric care, nutrition, and instant online stock visibility.',
        theme: 'warm-wellness',
        accent_color: '#047857',
        logo_text: 'AW',
        address: 'Plot 28, Malviya Nagar Central Market',
        city: 'Jaipur',
        state: 'Rajasthan',
        pincode: '302017',
        phone: '+91 98290 77889',
        whatsapp: '919829077889',
        email: 'hello@aarogyawellness.demo',
        business_hours: 'Mon - Sun: 8:30 AM - 10:00 PM',
        gstin: '08AABCA4455D1Z9',
        drug_licence_no: 'RJ-JPR-20-2024-03314 / 21-03315',
        drug_licence_type: 'Retail Pharmacy (Form 20 & Form 21)',
        licence_holder_name: 'Meenakshi Sharma',
        pharmacist_name: 'Priya Rathore (B.Pharm)',
        pharmacist_reg_no: 'RPC-REG-31045',
        pharmacist_qualification: 'B.Pharm, Registered Pharmacist (Rajasthan)',
        pharmacist_bio:
          'Dedicated to maternal & pediatric medication safety, nutritional counseling, and transparent pharmacy care.',
        upi_vpa: 'aarogyajaipur@ybl',
        map_embed_query: 'Malviya+Nagar,Jaipur,Rajasthan',
        show_exact_stock_public: 0,
        hide_restricted_public: 1,
        alert_low_stock_threshold: 12,
        alert_expiry_days: 90,
        last_synced_at: now,
        demo_badge_text: 'FICTIONAL DEMO PROFILE 3',
      },
      {
        id: 'prof_greencross',
        slug: 'greencross-medimart',
        name: 'GreenCross MediMart',
        tagline: '24/7 Clinical Pharmacy & Surgical Essentials',
        about:
          'Round-the-clock hospital-adjacent pharmacy offering emergency medicines, surgical disposables, and live synchronized inventory.',
        theme: 'emerald-care',
        accent_color: '#10b981',
        logo_text: 'GC',
        address: 'Ground Floor, Apex Medical Plaza, Kothrud',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411038',
        phone: '+91 97650 33441',
        whatsapp: '919765033441',
        email: 'support@greencrossmedimart.demo',
        business_hours: 'Open 24 Hours (All 7 Days)',
        gstin: '27AABCG9981M1Z1',
        drug_licence_no: 'MH-PUN-20-2024-11890 / 21-11891',
        drug_licence_type: '24x7 Retail & Surgical Pharmacy (Form 20 & 21)',
        licence_holder_name: 'Sandeep Kulkarni',
        pharmacist_name: 'Rohan Deshmukh (B.Pharm)',
        pharmacist_reg_no: 'MSPC-REG-77412',
        pharmacist_qualification: 'B.Pharm, Registered Pharmacist (Maharashtra)',
        pharmacist_bio:
          'Experienced in critical care dispensing, surgical kits, and rapid prescription fulfillment.',
        upi_vpa: 'greencrosspune@oksbi',
        map_embed_query: 'Kothrud,Pune,Maharashtra',
        show_exact_stock_public: 1,
        hide_restricted_public: 0,
        alert_low_stock_threshold: 25,
        alert_expiry_days: 60,
        last_synced_at: now,
        demo_badge_text: 'FICTIONAL DEMO PROFILE 4',
      },
    ];

    const insertProfile = db.prepare(`
      INSERT INTO profiles (
        id, slug, name, tagline, about, theme, accent_color, logo_text,
        address, city, state, pincode, phone, whatsapp, email, business_hours,
        gstin, drug_licence_no, drug_licence_type, licence_holder_name,
        pharmacist_name, pharmacist_reg_no, pharmacist_qualification, pharmacist_bio,
        upi_vpa, map_embed_query, show_exact_stock_public, hide_restricted_public,
        alert_low_stock_threshold, alert_expiry_days, last_synced_at, demo_badge_text
      ) VALUES (
        @id, @slug, @name, @tagline, @about, @theme, @accent_color, @logo_text,
        @address, @city, @state, @pincode, @phone, @whatsapp, @email, @business_hours,
        @gstin, @drug_licence_no, @drug_licence_type, @licence_holder_name,
        @pharmacist_name, @pharmacist_reg_no, @pharmacist_qualification, @pharmacist_bio,
        @upi_vpa, @map_embed_query, @show_exact_stock_public, @hide_restricted_public,
        @alert_low_stock_threshold, @alert_expiry_days, @last_synced_at, @demo_badge_text
      )
    `);
    for (const p of profiles) insertProfile.run(p);

    // Seed each profile with its own isolated medicines, batches, suppliers, customers, sales, purchases
    seedProfileCatalog(db, 'prof_standard', 'RX', [
      { name: 'Dolo 650', brand: 'Micro Labs', generic: 'Paracetamol', mfr: 'Micro Labs Ltd', comp: 'Paracetamol IP 650mg', cat: 'Fever & Pain', form: 'Tablet (15s)', str: '650mg', hsn: '30049099', gst: 12, bc: '8900000001', rx: 0, sch: 'OTC', mrp: 34, sp: 32, pp: 22, qty: 120, expDays: 420 },
      { name: 'Pan-D Capsule', brand: 'Alkem', generic: 'Pantoprazole + Domperidone', mfr: 'Alkem Laboratories', comp: 'Pantoprazole 40mg + Domperidone 30mg SR', cat: 'Gastric & Digestive', form: 'Capsule (15s)', str: '40mg/30mg', hsn: '30049099', gst: 12, bc: '8900000002', rx: 1, sch: 'Schedule H', mrp: 210, sp: 195, pp: 140, qty: 80, expDays: 365 },
      { name: 'Shelcal 500', brand: 'Torrent', generic: 'Calcium + Vitamin D3', mfr: 'Torrent Pharma', comp: 'Elemental Calcium 500mg + Vit D3 250IU', cat: 'Vitamins & Supplements', form: 'Tablet (15s)', str: '500mg', hsn: '30045090', gst: 12, bc: '8900000003', rx: 0, sch: 'OTC', mrp: 144, sp: 135, pp: 96, qty: 95, expDays: 500 },
      { name: 'Cetrizine 10mg', brand: 'Cipla', generic: 'Cetirizine', mfr: 'Cipla Ltd', comp: 'Cetirizine Hydrochloride IP 10mg', cat: 'Allergy & Cold', form: 'Tablet (10s)', str: '10mg', hsn: '30049099', gst: 12, bc: '8900000004', rx: 0, sch: 'OTC', mrp: 24, sp: 22, pp: 14, qty: 160, expDays: 540 },
      { name: 'Telma 40', brand: 'Glenmark', generic: 'Telmisartan', mfr: 'Glenmark Pharma', comp: 'Telmisartan IP 40mg', cat: 'Cardiac & BP', form: 'Tablet (15s)', str: '40mg', hsn: '30049099', gst: 12, bc: '8900000005', rx: 1, sch: 'Schedule H', mrp: 185, sp: 175, pp: 128, qty: 50, expDays: 45 },
      { name: 'Glycomet-GP 2', brand: 'USV', generic: 'Glimepiride + Metformin', mfr: 'USV Pvt Ltd', comp: 'Glimepiride 2mg + Metformin 500mg SR', cat: 'Diabetes Care', form: 'Tablet (15s)', str: '2mg/500mg', hsn: '30049099', gst: 12, bc: '8900000006', rx: 1, sch: 'Schedule H', mrp: 162, sp: 154, pp: 112, qty: 12, expDays: 240 },
      { name: 'Augmentin 625 Duo', brand: 'GSK', generic: 'Amoxicillin + Clavulanic Acid', mfr: 'GlaxoSmithKline', comp: 'Amoxicillin 500mg + Clavulanic Acid 125mg', cat: 'Antibiotics', form: 'Tablet (10s)', str: '625mg', hsn: '30041090', gst: 12, bc: '8900000007', rx: 1, sch: 'Schedule H1', mrp: 223, sp: 210, pp: 158, qty: 45, expDays: 290 },
      { name: 'Electral ORS Sachet', brand: 'FDC', generic: 'Oral Rehydration Salts', mfr: 'FDC Limited', comp: 'WHO Formula ORS 21.8g', cat: 'Gastric & Digestive', form: 'Powder (21.8g)', str: '21.8g', hsn: '30049099', gst: 5, bc: '8900000008', rx: 0, sch: 'OTC', mrp: 22, sp: 21, pp: 15, qty: 110, expDays: 400 },
      { name: 'Volini Pain Relief Gel', brand: 'Sun Pharma', generic: 'Diclofenac Diethylamine', mfr: 'Sun Pharma', comp: 'Diclofenac 1.16% + Linseed Oil + Menthol', cat: 'Fever & Pain', form: 'Gel (30g)', str: '30g', hsn: '30049099', gst: 12, bc: '8900000009', rx: 0, sch: 'OTC', mrp: 145, sp: 138, pp: 98, qty: 0, expDays: 300 },
      { name: 'Becosules Capsules', brand: 'Pfizer', generic: 'B-Complex + Vitamin C', mfr: 'Pfizer Ltd', comp: 'Vitamin B-Complex + Ascorbic Acid', cat: 'Vitamins & Supplements', form: 'Capsule (20s)', str: '20s', hsn: '30045090', gst: 12, bc: '8900000010', rx: 0, sch: 'OTC', mrp: 56, sp: 54, pp: 39, qty: 65, expDays: -10 },
    ]);

    seedProfileCatalog(db, 'prof_nizamgarh', 'NC', [
      { name: 'Dolo 650', brand: 'Micro Labs', generic: 'Paracetamol', mfr: 'Micro Labs Ltd', comp: 'Paracetamol IP 650mg', cat: 'Fever & Pain', form: 'Tablet (15s)', str: '650mg', hsn: '30049099', gst: 12, bc: '8901110001', rx: 0, sch: 'OTC', mrp: 34, sp: 32, pp: 22, qty: 140, expDays: 420 },
      { name: 'Augmentin 625 Duo', brand: 'GSK', generic: 'Amoxicillin + Clavulanic Acid', mfr: 'GlaxoSmithKline', comp: 'Amoxicillin 500mg + Clavulanic Acid 125mg', cat: 'Antibiotics', form: 'Tablet (10s)', str: '625mg', hsn: '30041090', gst: 12, bc: '8901110002', rx: 1, sch: 'Schedule H1', mrp: 223, sp: 210, pp: 158, qty: 48, expDays: 290 },
      { name: 'Pan-D Capsule', brand: 'Alkem', generic: 'Pantoprazole + Domperidone', mfr: 'Alkem Laboratories', comp: 'Pantoprazole 40mg + Domperidone 30mg SR', cat: 'Gastric & Digestive', form: 'Capsule (15s)', str: '40mg/30mg', hsn: '30049099', gst: 12, bc: '8901110003', rx: 1, sch: 'Schedule H', mrp: 210, sp: 195, pp: 140, qty: 85, expDays: 365 },
      { name: 'Telma 40', brand: 'Glenmark', generic: 'Telmisartan', mfr: 'Glenmark Pharma', comp: 'Telmisartan IP 40mg', cat: 'Cardiac & BP', form: 'Tablet (15s)', str: '40mg', hsn: '30049099', gst: 12, bc: '8901110004', rx: 1, sch: 'Schedule H', mrp: 185, sp: 175, pp: 128, qty: 64, expDays: 45 }, // Near expiry!
      { name: 'Glycomet-GP 2', brand: 'USV', generic: 'Glimepiride + Metformin', mfr: 'USV Pvt Ltd', comp: 'Glimepiride 2mg + Metformin 500mg SR', cat: 'Diabetes Care', form: 'Tablet (15s)', str: '2mg/500mg', hsn: '30049099', gst: 12, bc: '8901110005', rx: 1, sch: 'Schedule H', mrp: 162, sp: 154, pp: 112, qty: 11, expDays: 240 }, // Low stock!
      { name: 'Azithral 500', brand: 'Alembic', generic: 'Azithromycin', mfr: 'Alembic Pharma', comp: 'Azithromycin IP 500mg', cat: 'Antibiotics', form: 'Tablet (5s)', str: '500mg', hsn: '30042019', gst: 12, bc: '8901110006', rx: 1, sch: 'Schedule H1', mrp: 132, sp: 125, pp: 89, qty: 70, expDays: 310 },
      { name: 'Shelcal 500', brand: 'Torrent', generic: 'Calcium + Vitamin D3', mfr: 'Torrent Pharma', comp: 'Elemental Calcium 500mg + Vit D3 250IU', cat: 'Vitamins & Supplements', form: 'Tablet (15s)', str: '500mg', hsn: '30045090', gst: 12, bc: '8901110007', rx: 0, sch: 'OTC', mrp: 144, sp: 135, pp: 96, qty: 92, expDays: 500 },
      { name: 'Ascoril LS Syrup', brand: 'Glenmark', generic: 'Levosalbutamol + Ambroxol', mfr: 'Glenmark Pharma', comp: 'Levosalbutamol 1mg + Ambroxol 30mg/5ml', cat: 'Cold & Cough', form: 'Syrup (100ml)', str: '100ml', hsn: '30049099', gst: 12, bc: '8901110008', rx: 1, sch: 'Schedule H', mrp: 128, sp: 120, pp: 84, qty: 35, expDays: 25 }, // Expiring < 30 days!
      { name: 'Cetrizine 10mg (Okacet)', brand: 'Cipla', generic: 'Cetirizine', mfr: 'Cipla Ltd', comp: 'Cetirizine Hydrochloride IP 10mg', cat: 'Allergy & Cold', form: 'Tablet (10s)', str: '10mg', hsn: '30049099', gst: 12, bc: '8901110009', rx: 0, sch: 'OTC', mrp: 24, sp: 22, pp: 14, qty: 180, expDays: 600 },
      { name: 'Volini Pain Relief Gel', brand: 'Sun Pharma', generic: 'Diclofenac Diethylamine', mfr: 'Sun Pharma', comp: 'Diclofenac 1.16% + Linseed Oil + Menthol', cat: 'Fever & Pain', form: 'Gel (30g)', str: '30g', hsn: '30049099', gst: 12, bc: '8901110010', rx: 0, sch: 'OTC', mrp: 145, sp: 138, pp: 98, qty: 0, expDays: 300 }, // Out of stock!
      { name: 'Electral ORS Sachet', brand: 'FDC', generic: 'Oral Rehydration Salts', mfr: 'FDC Limited', comp: 'WHO Formula ORS 21.8g', cat: 'Gastric & Digestive', form: 'Powder (21.8g)', str: '21.8g', hsn: '30049099', gst: 5, bc: '8901110011', rx: 0, sch: 'OTC', mrp: 22, sp: 21, pp: 15, qty: 110, expDays: 400 },
      { name: 'Becosules Capsules', brand: 'Pfizer', generic: 'B-Complex + Vitamin C', mfr: 'Pfizer Ltd', comp: 'Vitamin B-Complex + Ascorbic Acid', cat: 'Vitamins & Supplements', form: 'Capsule (20s)', str: '20s', hsn: '30045090', gst: 12, bc: '8901110012', rx: 0, sch: 'OTC', mrp: 56, sp: 54, pp: 39, qty: 95, expDays: -12 }, // Expired batch for alert demo!
    ]);

    seedProfileCatalog(db, 'prof_metroplus', 'MP', [
      { name: 'Calpol 500', brand: 'GSK', generic: 'Paracetamol', mfr: 'GlaxoSmithKline', comp: 'Paracetamol IP 500mg', cat: 'Fever & Pain', form: 'Tablet (15s)', str: '500mg', hsn: '30049099', gst: 12, bc: '8902220001', rx: 0, sch: 'OTC', mrp: 19, sp: 18, pp: 12, qty: 220, expDays: 510 },
      { name: 'Ecosprin 75', brand: 'USV', generic: 'Aspirin', mfr: 'USV Pvt Ltd', comp: 'Aspirin IP 75mg Gastro-resistant', cat: 'Cardiac & BP', form: 'Tablet (14s)', str: '75mg', hsn: '30049099', gst: 12, bc: '8902220002', rx: 1, sch: 'Schedule H', mrp: 14, sp: 13, pp: 8, qty: 160, expDays: 380 },
      { name: 'Atorva 20', brand: 'Zydus', generic: 'Atorvastatin', mfr: 'Zydus Lifesciences', comp: 'Atorvastatin IP 20mg', cat: 'Cardiac & BP', form: 'Tablet (15s)', str: '20mg', hsn: '30049099', gst: 12, bc: '8902220003', rx: 1, sch: 'Schedule H', mrp: 215, sp: 198, pp: 145, qty: 55, expDays: 290 },
      { name: 'Montair LC', brand: 'Cipla', generic: 'Montelukast + Levocetirizine', mfr: 'Cipla Ltd', comp: 'Montelukast 10mg + Levocetirizine 5mg', cat: 'Allergy & Cold', form: 'Tablet (15s)', str: '10mg/5mg', hsn: '30049099', gst: 12, bc: '8902220004', rx: 1, sch: 'Schedule H', mrp: 330, sp: 310, pp: 228, qty: 42, expDays: 40 },
      { name: 'Rantac 150', brand: 'JB Chemicals', generic: 'Ranitidine', mfr: 'JB Chemicals', comp: 'Ranitidine IP 150mg', cat: 'Gastric & Digestive', form: 'Tablet (30s)', str: '150mg', hsn: '30049099', gst: 12, bc: '8902220005', rx: 1, sch: 'Schedule H', mrp: 48, sp: 45, pp: 31, qty: 12, expDays: 270 },
      { name: 'Neurobion Forte', brand: 'P&G Health', generic: 'Vitamin B-Complex', mfr: 'Procter & Gamble', comp: 'Mecobalamin + B1 + B6 + Nicotinamide', cat: 'Vitamins & Supplements', form: 'Tablet (30s)', str: '30s', hsn: '30045090', gst: 12, bc: '8902220006', rx: 0, sch: 'OTC', mrp: 42, sp: 40, pp: 28, qty: 130, expDays: 440 },
      { name: 'Clavam 625', brand: 'Alkem', generic: 'Amoxicillin + Clavulanate', mfr: 'Alkem Laboratories', comp: 'Amoxicillin 500mg + Clavulanic Acid 125mg', cat: 'Antibiotics', form: 'Tablet (10s)', str: '625mg', hsn: '30041090', gst: 12, bc: '8902220007', rx: 1, sch: 'Schedule H1', mrp: 215, sp: 202, pp: 148, qty: 65, expDays: 330 },
      { name: 'Accu-Chek Active Strips', brand: 'Roche', generic: 'Blood Glucose Test Strips', mfr: 'Roche Diabetes Care', comp: '50 Test Strips', cat: 'Diabetes Care', form: 'Box (50s)', str: '50s', hsn: '38220090', gst: 12, bc: '8902220008', rx: 0, sch: 'OTC', mrp: 1099, sp: 990, pp: 790, qty: 18, expDays: 360 },
      { name: 'Digene Gel Mint', brand: 'Abbott', generic: 'Antacid + Simethicone', mfr: 'Abbott India', comp: 'Magnesium Hydroxide + Simethicone', cat: 'Gastric & Digestive', form: 'Syrup (200ml)', str: '200ml', hsn: '30049099', gst: 12, bc: '8902220009', rx: 0, sch: 'OTC', mrp: 168, sp: 158, pp: 112, qty: 30, expDays: 250 },
      { name: 'Betadine 10% Solution', brand: 'Win-Medicare', generic: 'Povidone-Iodine', mfr: 'Win-Medicare', comp: 'Povidone-Iodine IP 10% w/v', cat: 'First Aid & Surgical', form: 'Liquid (100ml)', str: '100ml', hsn: '30049099', gst: 12, bc: '8902220010', rx: 0, sch: 'OTC', mrp: 138, sp: 130, pp: 92, qty: 44, expDays: 550 },
    ]);

    seedProfileCatalog(db, 'prof_aarogya', 'AW', [
      { name: 'Supradyn Daily', brand: 'Bayer', generic: 'Multivitamin + Minerals', mfr: 'Bayer Pharmaceuticals', comp: '12 Vitamins + 5 Minerals + Trace Elements', cat: 'Vitamins & Supplements', form: 'Tablet (15s)', str: '15s', hsn: '30045090', gst: 18, bc: '8903330001', rx: 0, sch: 'OTC', mrp: 64, sp: 60, pp: 44, qty: 110, expDays: 420 },
      { name: 'Limcee Chewable 500mg', brand: 'Abbott', generic: 'Vitamin C', mfr: 'Abbott Healthcare', comp: 'Ascorbic Acid IP 500mg', cat: 'Vitamins & Supplements', form: 'Tablet (15s)', str: '500mg', hsn: '30045090', gst: 12, bc: '8903330002', rx: 0, sch: 'OTC', mrp: 25, sp: 24, pp: 17, qty: 145, expDays: 480 },
      { name: 'Crocin Advance 500', brand: 'Haleon', generic: 'Paracetamol', mfr: 'Haleon India', comp: 'Paracetamol IP 500mg Optizorb', cat: 'Fever & Pain', form: 'Tablet (20s)', str: '500mg', hsn: '30049099', gst: 12, bc: '8903330003', rx: 0, sch: 'OTC', mrp: 24, sp: 23, pp: 16, qty: 95, expDays: 390 },
      { name: 'Thyronorm 50mcg', brand: 'Abbott', generic: 'Levothyroxine', mfr: 'Abbott India', comp: 'Thyroxine Sodium IP 50mcg', cat: 'Hormonal & Thyroid', form: 'Bottle (120s)', str: '50mcg', hsn: '30043919', gst: 12, bc: '8903330004', rx: 1, sch: 'Schedule H', mrp: 198, sp: 188, pp: 140, qty: 32, expDays: 310 },
      { name: 'Allegra 120mg', brand: 'Sanofi', generic: 'Fexofenadine', mfr: 'Sanofi India', comp: 'Fexofenadine Hydrochloride IP 120mg', cat: 'Allergy & Cold', form: 'Tablet (10s)', str: '120mg', hsn: '30049099', gst: 12, bc: '8903330005', rx: 1, sch: 'Schedule H', mrp: 218, sp: 205, pp: 150, qty: 9, expDays: 210 },
      { name: 'Pudin Hara Pearls', brand: 'Dabur', generic: 'Peppermint Oil', mfr: 'Dabur India', comp: 'Mentha Piperita Oil 180mg', cat: 'Gastric & Digestive', form: 'Capsule (10s)', str: '10s', hsn: '30049011', gst: 12, bc: '8903330006', rx: 0, sch: 'OTC', mrp: 30, sp: 29, pp: 21, qty: 75, expDays: 600 },
      { name: 'Zincovit Tablets', brand: 'Apex', generic: 'Multivitamin + Zinc', mfr: 'Apex Laboratories', comp: 'Zinc Sulphate + Vitamins A, B, C, D3, E', cat: 'Vitamins & Supplements', form: 'Tablet (15s)', str: '15s', hsn: '30045090', gst: 12, bc: '8903330007', rx: 0, sch: 'OTC', mrp: 110, sp: 104, pp: 74, qty: 68, expDays: 50 },
      { name: 'Otrivin Oxy Nasal Spray', brand: 'Haleon', generic: 'Oxymetazoline', mfr: 'Haleon India', comp: 'Oxymetazoline Hydrochloride 0.05%', cat: 'Allergy & Cold', form: 'Spray (10ml)', str: '10ml', hsn: '30049099', gst: 12, bc: '8903330008', rx: 0, sch: 'OTC', mrp: 105, sp: 99, pp: 71, qty: 28, expDays: 340 },
    ]);

    seedProfileCatalog(db, 'prof_greencross', 'GC', [
      { name: 'Monocef 1g Injection', brand: 'Aristo', generic: 'Ceftriaxone', mfr: 'Aristo Pharma', comp: 'Ceftriaxone Sodium IP 1g', cat: 'Antibiotics', form: 'Vial (1g)', str: '1g', hsn: '30042019', gst: 12, bc: '8904440001', rx: 1, sch: 'Schedule H1', mrp: 68, sp: 64, pp: 42, qty: 80, expDays: 300 },
      { name: 'Pantocid IV 40mg', brand: 'Sun Pharma', generic: 'Pantoprazole', mfr: 'Sun Pharma', comp: 'Pantoprazole Sodium 40mg IV', cat: 'Gastric & Digestive', form: 'Vial (40mg)', str: '40mg', hsn: '30049099', gst: 12, bc: '8904440002', rx: 1, sch: 'Schedule H', mrp: 54, sp: 50, pp: 33, qty: 95, expDays: 370 },
      { name: 'Zerodol-SP', brand: 'Ipca', generic: 'Aceclofenac + Paracetamol + Serratiopeptidase', mfr: 'Ipca Laboratories', comp: 'Aceclofenac 100mg + PCM 325mg + Serra 15mg', cat: 'Fever & Pain', form: 'Tablet (10s)', str: '10s', hsn: '30049099', gst: 12, bc: '8904440003', rx: 1, sch: 'Schedule H', mrp: 118, sp: 112, pp: 78, qty: 120, expDays: 410 },
      { name: 'Dynapar AQ Injection', brand: 'Troikaa', generic: 'Diclofenac Sodium', mfr: 'Troikaa Pharma', comp: 'Diclofenac Sodium 75mg/1ml', cat: 'Fever & Pain', form: 'Ampoule (1ml)', str: '75mg', hsn: '30049099', gst: 12, bc: '8904440004', rx: 1, sch: 'Schedule H', mrp: 35, sp: 33, pp: 21, qty: 65, expDays: 280 },
      { name: 'Dispovan 5ml Syringe', brand: 'HMD', generic: 'Sterile Single-Use Syringe', mfr: 'Hindustan Syringes', comp: '5ml Luer Lock with 24G Needle', cat: 'First Aid & Surgical', form: 'Unit (1pc)', str: '5ml', hsn: '90183100', gst: 12, bc: '8904440005', rx: 0, sch: 'OTC', mrp: 15, sp: 12, pp: 6.5, qty: 320, expDays: 720 },
      { name: '3M Micropore Tape 1 inch', brand: '3M', generic: 'Surgical Paper Tape', mfr: '3M India', comp: 'Hypoallergenic Non-Woven Tape 9.1m', cat: 'First Aid & Surgical', form: 'Roll (1pc)', str: '1 inch', hsn: '30059040', gst: 12, bc: '8904440006', rx: 0, sch: 'OTC', mrp: 115, sp: 108, pp: 74, qty: 45, expDays: 900 },
      { name: 'Clexane 40mg Prefilled', brand: 'Sanofi', generic: 'Enoxaparin', mfr: 'Sanofi India', comp: 'Enoxaparin Sodium IP 40mg/0.4ml', cat: 'Cardiac & BP', form: 'PFS (0.4ml)', str: '40mg', hsn: '30049099', gst: 12, bc: '8904440007', rx: 1, sch: 'Schedule H', mrp: 495, sp: 470, pp: 365, qty: 14, expDays: 50 },
      { name: 'Taxim-O 200', brand: 'Alkem', generic: 'Cefixime', mfr: 'Alkem Laboratories', comp: 'Cefixime IP 200mg', cat: 'Antibiotics', form: 'Tablet (10s)', str: '200mg', hsn: '30042019', gst: 12, bc: '8904440008', rx: 1, sch: 'Schedule H1', mrp: 122, sp: 115, pp: 82, qty: 75, expDays: 340 },
    ]);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

interface MedSeed {
  name: string;
  brand: string;
  generic: string;
  mfr: string;
  comp: string;
  cat: string;
  form: string;
  str: string;
  hsn: string;
  gst: number;
  bc: string;
  rx: number;
  sch: string;
  mrp: number;
  sp: number;
  pp: number;
  qty: number;
  expDays: number;
}

function seedProfileCatalog(
  db: DatabaseSync,
  profileId: string,
  prefix: string,
  meds: MedSeed[]
): void {
  const now = new Date().toISOString();

  // Suppliers
  const sup1Id = `sup_${prefix}_1`;
  const sup2Id = `sup_${prefix}_2`;
  const insertSup = db.prepare(`
    INSERT INTO suppliers (id, profile_id, name, contact_person, phone, email, address, gstin, drug_licence_no, payment_terms, outstanding_balance)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertSup.run(
    sup1Id,
    profileId,
    `${prefix} Pharma Distributors Pvt Ltd`,
    'Suresh Agrawal',
    '+91 94150 22110',
    `orders@${prefix.toLowerCase()}dist.demo`,
    'Wholesale Drug Market, Sector 4',
    '09AAACP1122G1Z3',
    'UP-WHL-20B-8812',
    '30 Days Credit',
    18450
  );
  insertSup.run(
    sup2Id,
    profileId,
    'MedLink Healthcare Wholesale',
    'Kavita Tiwari',
    '+91 94150 88332',
    `billing@medlink${prefix.toLowerCase()}.demo`,
    'Plot 9, Pharma Logistics Hub',
    '09AAACM5544H1Z8',
    'UP-WHL-21B-9941',
    '15 Days Credit',
    6200
  );

  // Customers
  const cust1Id = `cust_${prefix}_1`;
  const cust2Id = `cust_${prefix}_2`;
  const cust3Id = `cust_${prefix}_3`;
  const insertCust = db.prepare(`
    INSERT INTO customers (id, profile_id, name, phone, address, total_purchases, outstanding_balance, last_visit_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertCust.run(cust1Id, profileId, 'Ramesh Kumar Verma', '9839123456', '12 Civil Lines', 2480, 0, isoDaysAgo(1));
  insertCust.run(cust2Id, profileId, 'Sunita Devi', '9839654321', '45 Gandhi Nagar', 1650, 320, isoDaysAgo(2));
  insertCust.run(cust3Id, profileId, 'Arvind Narayan', '9793112233', '8 Station Road', 940, 0, isoDaysAgo(4));

  const insertMed = db.prepare(`
    INSERT INTO medicines (
      id, profile_id, name, brand, generic_name, manufacturer, composition,
      category, dosage_form, strength, hsn_code, gst_rate, barcode,
      prescription_required, schedule_class, is_active, is_public, min_stock_alert, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 15, ?)
  `);

  const insertBatch = db.prepare(`
    INSERT INTO batches (
      id, profile_id, medicine_id, batch_number, mfg_date, expiry_date,
      purchase_price, mrp, selling_price, initial_qty, available_qty,
      supplier_id, purchase_invoice_ref, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMove = db.prepare(`
    INSERT INTO stock_movements (
      id, profile_id, medicine_id, batch_id, transaction_type, qty_change,
      previous_qty, new_qty, performed_by, reason, reference_doc, created_at
    ) VALUES (?, ?, ?, ?, 'OPENING', ?, 0, ?, 'Owner', 'Initial demo stock', 'OPENING-SEED', ?)
  `);

  const createdMeds: { id: string; batchId: string; batchNumber: string; exp: string; seed: MedSeed }[] = [];

  meds.forEach((m, idx) => {
    const medId = `med_${prefix}_${idx + 1}`;
    const batchId = `bat_${prefix}_${idx + 1}_a`;
    const batchNum = `${prefix}24${String(idx + 10).padStart(2, '0')}A`;
    const exp = daysFromNow(m.expDays);
    const mfg = daysFromNow(-180);

    insertMed.run(
      medId,
      profileId,
      m.name,
      m.brand,
      m.generic,
      m.mfr,
      m.comp,
      m.cat,
      m.form,
      m.str,
      m.hsn,
      m.gst,
      m.bc,
      m.rx,
      m.sch,
      now
    );

    insertBatch.run(
      batchId,
      profileId,
      medId,
      batchNum,
      mfg,
      exp,
      m.pp,
      m.mrp,
      m.sp,
      m.qty + 10,
      m.qty,
      idx % 2 === 0 ? sup1Id : sup2Id,
      `PINV-${prefix}-001`,
      isoDaysAgo(14)
    );

    insertMove.run(
      `mov_${prefix}_${idx + 1}`,
      profileId,
      medId,
      batchId,
      m.qty,
      m.qty,
      isoDaysAgo(14)
    );

    // Add a second batch for the first 2 medicines to showcase multi-batch FEFO!
    if (idx < 2) {
      const batch2Id = `bat_${prefix}_${idx + 1}_b`;
      const batch2Num = `${prefix}25${String(idx + 20).padStart(2, '0')}B`;
      insertBatch.run(
        batch2Id,
        profileId,
        medId,
        batch2Num,
        daysFromNow(-60),
        daysFromNow(m.expDays + 180),
        m.pp,
        m.mrp,
        m.sp,
        50,
        50,
        sup1Id,
        `PINV-${prefix}-002`,
        isoDaysAgo(5)
      );
      insertMove.run(
        `mov_${prefix}_${idx + 1}_b`,
        profileId,
        medId,
        batch2Id,
        50,
        50,
        isoDaysAgo(5)
      );
    }

    createdMeds.push({ id: medId, batchId, batchNumber: batchNum, exp, seed: m });
  });

  // Seed a Purchase Invoice
  const purId = `pur_${prefix}_1`;
  db.prepare(`
    INSERT INTO purchase_invoices (
      id, profile_id, invoice_number, supplier_id, supplier_name, invoice_date,
      subtotal, gst_total, total_amount, paid_amount, status, created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'RECEIVED', 'Owner', ?)
  `).run(
    purId,
    profileId,
    `PINV-${prefix}-002`,
    sup1Id,
    `${prefix} Pharma Distributors Pvt Ltd`,
    daysFromNow(-5),
    12500,
    1500,
    14000,
    14000,
    isoDaysAgo(5)
  );

  // Seed 6 realistic Sale Invoices across recent days so charts & reports are populated
  const sampleSales = [
    { daysAgo: 6, method: 'UPI', custId: cust1Id, custName: 'Ramesh Kumar Verma', custPhone: '9839123456', medIdx: [0, 2] },
    { daysAgo: 5, method: 'Cash', custId: null, custName: 'Walk-in Customer', custPhone: '', medIdx: [1, 6] },
    { daysAgo: 3, method: 'Card', custId: cust3Id, custName: 'Arvind Narayan', custPhone: '9793112233', medIdx: [0, 5, 7] },
    { daysAgo: 2, method: 'Credit', custId: cust2Id, custName: 'Sunita Devi', custPhone: '9839654321', medIdx: [3] },
    { daysAgo: 1, method: 'UPI', custId: cust1Id, custName: 'Ramesh Kumar Verma', custPhone: '9839123456', medIdx: [0, 1, 2] },
    { daysAgo: 0, method: 'Cash', custId: null, custName: 'Walk-in Customer', custPhone: '', medIdx: [0, 6] },
  ];

  const insertSale = db.prepare(`
    INSERT INTO sale_invoices (
      id, profile_id, invoice_number, customer_id, customer_name, customer_phone,
      payment_method, payment_details, subtotal, discount_total, taxable_total,
      cgst_total, sgst_total, round_off, net_amount, status, pharmacist_auth_by,
      created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, 'COMPLETED', 'Pharmacist', 'Billing Operator', ?)
  `);

  const insertSaleItem = db.prepare(`
    INSERT INTO sale_items (
      id, profile_id, invoice_id, medicine_id, medicine_name, batch_id,
      batch_number, expiry_date, hsn_code, qty, mrp, selling_price,
      discount_pct, gst_rate, taxable_amount, cgst_amount, sgst_amount, total_amount
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)
  `);

  sampleSales.forEach((s, sIdx) => {
    const invId = `inv_${prefix}_${sIdx + 1}`;
    const invNo = `INV-${prefix}-${String(1001 + sIdx)}`;
    const createdAt = isoDaysAgo(s.daysAgo, 10 + sIdx);

    let subtotal = 0;
    let taxableTotal = 0;
    let cgstTotal = 0;
    let sgstTotal = 0;

    const lineItems: any[] = [];
    for (const mi of s.medIdx) {
      const m = createdMeds[mi % createdMeds.length];
      const qty = 2;
      const lineTotal = m.seed.sp * qty;
      const taxable = +(lineTotal / (1 + m.seed.gst / 100)).toFixed(2);
      const gstAmt = +(lineTotal - taxable).toFixed(2);
      const cgst = +(gstAmt / 2).toFixed(2);
      const sgst = +(gstAmt - cgst).toFixed(2);

      subtotal += lineTotal;
      taxableTotal += taxable;
      cgstTotal += cgst;
      sgstTotal += sgst;

      lineItems.push({
        id: crypto.randomUUID(),
        medId: m.id,
        medName: m.seed.name,
        batchId: m.batchId,
        batchNumber: m.batchNumber,
        exp: m.exp,
        hsn: m.seed.hsn,
        qty,
        mrp: m.seed.mrp,
        sp: m.seed.sp,
        gst: m.seed.gst,
        taxable,
        cgst,
        sgst,
        total: lineTotal,
      });
    }

    const netRounded = Math.round(subtotal);
    const roundOff = +(netRounded - subtotal).toFixed(2);

    insertSale.run(
      invId,
      profileId,
      invNo,
      s.custId,
      s.custName,
      s.custPhone,
      s.method,
      s.method === 'UPI' ? 'Verified via UPI QR' : '',
      +subtotal.toFixed(2),
      +taxableTotal.toFixed(2),
      +cgstTotal.toFixed(2),
      +sgstTotal.toFixed(2),
      roundOff,
      netRounded,
      createdAt
    );

    for (const li of lineItems) {
      insertSaleItem.run(
        li.id,
        profileId,
        invId,
        li.medId,
        li.medName,
        li.batchId,
        li.batchNumber,
        li.exp,
        li.hsn,
        li.qty,
        li.mrp,
        li.sp,
        li.gst,
        li.taxable,
        li.cgst,
        li.sgst,
        li.total
      );
    }
  });

  db.prepare(`
    INSERT INTO sync_logs (id, profile_id, event_type, summary, status, created_at)
    VALUES (?, ?, 'INITIAL_SYNC', 'Catalog, batch stock, and public website availability synchronized', 'SUCCESS', ?)
  `).run(`sync_${prefix}_1`, profileId, now);
}
