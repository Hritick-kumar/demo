export type WebsiteTheme = 'emerald-care' | 'ocean-teal' | 'warm-wellness';

export type StaffRole =
  | 'Owner'
  | 'Store Manager'
  | 'Pharmacist'
  | 'Billing Operator'
  | 'Inventory Manager'
  | 'Accountant'
  | 'Read-only Staff';

export type ScheduleClass = 'OTC' | 'Schedule H' | 'Schedule H1' | 'Schedule X';

export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Bank Transfer' | 'Split' | 'Credit';

export interface PharmacyProfile {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  about: string;
  theme: WebsiteTheme;
  accentColor: string;
  logoText: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  whatsapp: string;
  email: string;
  businessHours: string;
  gstin: string;
  drugLicenceNo: string;
  drugLicenceType: string;
  licenceHolderName: string;
  pharmacistName: string;
  pharmacistRegNo: string;
  pharmacistQualification: string;
  pharmacistBio: string;
  upiVpa: string;
  mapEmbedQuery: string;
  showExactStockPublic: boolean;
  hideRestrictedPublic: boolean;
  alertLowStockThreshold: number;
  alertExpiryDays: number;
  lastSyncedAt: string;
  demoBadgeText: string;
}

export interface Medicine {
  id: string;
  profileId: string;
  name: string;
  brand: string;
  genericName: string;
  manufacturer: string;
  composition: string;
  category: string;
  dosageForm: string;
  strength: string;
  hsnCode: string;
  gstRate: number;
  barcode: string;
  prescriptionRequired: boolean;
  scheduleClass: ScheduleClass;
  isActive: boolean;
  isPublic: boolean;
  minStockAlert: number;
  updatedAt: string;
}

export interface Batch {
  id: string;
  profileId: string;
  medicineId: string;
  batchNumber: string;
  mfgDate: string;
  expiryDate: string;
  purchasePrice: number;
  mrp: number;
  sellingPrice: number;
  initialQty: number;
  availableQty: number;
  supplierId: string | null;
  purchaseInvoiceRef: string | null;
  createdAt: string;
}

export interface MedicineWithStock extends Medicine {
  totalAvailableQty: number;
  batches: Batch[];
  nearestExpiry: string | null;
  lowestSellingPrice: number | null;
  highestMrp: number | null;
}

export interface PublicMedicineItem {
  id: string;
  name: string;
  brand: string;
  genericName: string;
  manufacturer: string;
  composition: string;
  category: string;
  dosageForm: string;
  strength: string;
  prescriptionRequired: boolean;
  scheduleClass: ScheduleClass;
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  availableQty?: number;
  mrp: number | null;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  profileId: string;
  medicineId: string;
  medicineName?: string;
  batchId: string;
  batchNumber?: string;
  transactionType:
    | 'SALE'
    | 'SALE_RETURN'
    | 'PURCHASE'
    | 'PURCHASE_RETURN'
    | 'ADJUSTMENT'
    | 'DAMAGED'
    | 'EXPIRED_REMOVAL'
    | 'OPENING';
  qtyChange: number;
  previousQty: number;
  newQty: number;
  performedBy: string;
  reason: string;
  referenceDoc: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  profileId: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  gstin: string;
  drugLicenceNo: string;
  paymentTerms: string;
  outstandingBalance: number;
}

export interface Customer {
  id: string;
  profileId: string;
  name: string;
  phone: string;
  address: string;
  totalPurchases: number;
  outstandingBalance: number;
  lastVisitAt: string | null;
}

export interface SaleInvoiceItem {
  id?: string;
  medicineId: string;
  medicineName: string;
  batchId: string;
  batchNumber: string;
  expiryDate: string;
  hsnCode: string;
  qty: number;
  mrp: number;
  sellingPrice: number;
  discountPct: number;
  gstRate: number;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  totalAmount: number;
}

export interface SaleInvoice {
  id: string;
  profileId: string;
  invoiceNumber: string;
  customerId: string | null;
  customerName: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  paymentDetails: string;
  subtotal: number;
  discountTotal: number;
  taxableTotal: number;
  cgstTotal: number;
  sgstTotal: number;
  roundOff: number;
  netAmount: number;
  status: 'COMPLETED' | 'HELD' | 'CANCELLED' | 'RETURNED' | 'PARTIAL_RETURN';
  pharmacistAuthBy: string | null;
  createdBy: string;
  createdAt: string;
  items: SaleInvoiceItem[];
}

export interface PurchaseInvoiceItem {
  id?: string;
  medicineId: string;
  medicineName: string;
  batchNumber: string;
  mfgDate: string;
  expiryDate: string;
  qty: number;
  purchasePrice: number;
  mrp: number;
  sellingPrice: number;
  gstRate: number;
  taxableAmount: number;
  gstAmount: number;
  totalAmount: number;
}

export interface PurchaseInvoice {
  id: string;
  profileId: string;
  invoiceNumber: string;
  supplierId: string;
  supplierName: string;
  invoiceDate: string;
  subtotal: number;
  gstTotal: number;
  totalAmount: number;
  paidAmount: number;
  status: 'RECEIVED' | 'RETURNED';
  createdBy: string;
  createdAt: string;
  items: PurchaseInvoiceItem[];
}

export interface SyncLog {
  id: string;
  profileId: string;
  eventType: string;
  summary: string;
  status: 'SUCCESS' | 'FAILED';
  createdAt: string;
}

export interface RolePermissionMatrix {
  role: StaffRole;
  description: string;
  permissions: {
    posBilling: boolean;
    applyHighDiscount: boolean;
    authorizeRestrictedDrugs: boolean;
    cancelOrReturnBill: boolean;
    manageMedicines: boolean;
    adjustInventory: boolean;
    managePurchases: boolean;
    manageSuppliers: boolean;
    viewFinancialReports: boolean;
    configureWebsite: boolean;
    configureGstAndSettings: boolean;
  };
}
