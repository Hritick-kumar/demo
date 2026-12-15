import { Request, Response, NextFunction } from 'express';
import { getDb } from '../db/schema.js';
import type { RolePermissionMatrix, StaffRole } from '../../../shared/types.js';

export const ROLE_MATRIX: Record<StaffRole, RolePermissionMatrix> = {
  Owner: {
    role: 'Owner',
    description: 'Full access to billing, inventory, purchases, reports, website builder, and settings.',
    permissions: {
      posBilling: true,
      applyHighDiscount: true,
      authorizeRestrictedDrugs: true,
      cancelOrReturnBill: true,
      manageMedicines: true,
      adjustInventory: true,
      managePurchases: true,
      manageSuppliers: true,
      viewFinancialReports: true,
      configureWebsite: true,
      configureGstAndSettings: true,
    },
  },
  'Store Manager': {
    role: 'Store Manager',
    description: 'Manages daily store operations, billing, inventory, purchases, and reports.',
    permissions: {
      posBilling: true,
      applyHighDiscount: true,
      authorizeRestrictedDrugs: false,
      cancelOrReturnBill: true,
      manageMedicines: true,
      adjustInventory: true,
      managePurchases: true,
      manageSuppliers: true,
      viewFinancialReports: true,
      configureWebsite: true,
      configureGstAndSettings: false,
    },
  },
  Pharmacist: {
    role: 'Pharmacist',
    description: 'Dispenses medicines, authorizes Schedule H/H1 prescriptions, and manages stock.',
    permissions: {
      posBilling: true,
      applyHighDiscount: false,
      authorizeRestrictedDrugs: true,
      cancelOrReturnBill: true,
      manageMedicines: true,
      adjustInventory: true,
      managePurchases: false,
      manageSuppliers: false,
      viewFinancialReports: false,
      configureWebsite: false,
      configureGstAndSettings: false,
    },
  },
  'Billing Operator': {
    role: 'Billing Operator',
    description: 'Fast POS billing and invoice printing; restricted from GST settings, deletes, and margin reports.',
    permissions: {
      posBilling: true,
      applyHighDiscount: false,
      authorizeRestrictedDrugs: false,
      cancelOrReturnBill: false,
      manageMedicines: false,
      adjustInventory: false,
      managePurchases: false,
      manageSuppliers: false,
      viewFinancialReports: false,
      configureWebsite: false,
      configureGstAndSettings: false,
    },
  },
  'Inventory Manager': {
    role: 'Inventory Manager',
    description: 'Manages medicine master, batches, stock adjustments, suppliers, and purchases.',
    permissions: {
      posBilling: false,
      applyHighDiscount: false,
      authorizeRestrictedDrugs: false,
      cancelOrReturnBill: false,
      manageMedicines: true,
      adjustInventory: true,
      managePurchases: true,
      manageSuppliers: true,
      viewFinancialReports: false,
      configureWebsite: false,
      configureGstAndSettings: false,
    },
  },
  Accountant: {
    role: 'Accountant',
    description: 'Accesses GST summaries, sales/purchase reports, customer & supplier ledgers.',
    permissions: {
      posBilling: false,
      applyHighDiscount: false,
      authorizeRestrictedDrugs: false,
      cancelOrReturnBill: false,
      manageMedicines: false,
      adjustInventory: false,
      managePurchases: false,
      manageSuppliers: false,
      viewFinancialReports: true,
      configureWebsite: false,
      configureGstAndSettings: false,
    },
  },
  'Read-only Staff': {
    role: 'Read-only Staff',
    description: 'View-only access for trainees or auditors.',
    permissions: {
      posBilling: false,
      applyHighDiscount: false,
      authorizeRestrictedDrugs: false,
      cancelOrReturnBill: false,
      manageMedicines: false,
      adjustInventory: false,
      managePurchases: false,
      manageSuppliers: false,
      viewFinancialReports: false,
      configureWebsite: false,
      configureGstAndSettings: false,
    },
  },
};

export interface DemoContextRequest extends Request {
  profileId?: string;
  staffRole?: StaffRole;
}

export function pid(req: DemoContextRequest): string {
  if (!req.profileId) throw new Error('Profile context not resolved');
  return req.profileId;
}

export function resolveProfileContext(req: DemoContextRequest, res: Response, next: NextFunction): void {
  const profileId = (req.header('x-profile-id') || req.query.profileId || 'prof_standard') as string;
  const roleHeader = (req.header('x-staff-role') || 'Owner') as StaffRole;
  const staffRole: StaffRole = ROLE_MATRIX[roleHeader] ? roleHeader : 'Owner';

  const db = getDb();
  const profile = db.prepare('SELECT id FROM profiles WHERE id = ?').get(profileId) as { id: string } | undefined;
  if (!profile) {
    res.status(404).json({ error: `Demo profile '${profileId}' not found` });
    return;
  }

  req.profileId = profile.id;
  req.staffRole = staffRole;
  next();
}

export function requirePermission(perm: keyof RolePermissionMatrix['permissions']) {
  return (req: DemoContextRequest, res: Response, next: NextFunction): void => {
    const role = req.staffRole || 'Owner';
    const matrix = ROLE_MATRIX[role];
    if (!matrix || !matrix.permissions[perm]) {
      res.status(403).json({
        error: `Role '${role}' does not have permission '${perm}'. Switch role or ask Owner/Manager.`,
      });
      return;
    }
    next();
  };
}
