import React from 'react';
import { Check, X } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';

const PERM_LABELS: { key: keyof ReturnType<typeof useDemo>['currentPermissions']; label: string }[] = [
  { key: 'posBilling', label: 'POS Billing' },
  { key: 'applyHighDiscount', label: 'High Discounts (>10%)' },
  { key: 'authorizeRestrictedDrugs', label: 'Schedule H1/X Auth' },
  { key: 'cancelOrReturnBill', label: 'Sales Return' },
  { key: 'manageMedicines', label: 'Add/Edit Medicines' },
  { key: 'adjustInventory', label: 'Adjust Stock' },
  { key: 'managePurchases', label: 'Record Purchases' },
  { key: 'viewFinancialReports', label: 'Financial & Margin Reports' },
  { key: 'configureWebsite', label: 'Website Builder' },
  { key: 'configureGstAndSettings', label: 'GST & UPI Settings' },
];

export const StaffRoles: React.FC = () => {
  const { roles, staffRole, selectRole } = useDemo();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Role-Based Access Control (RBAC)</h1>
        <p className="text-xs text-slate-500">
          Switch the active staff role below (or in the topbar) to demonstrate server-enforced permissions
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Permission</th>
              {roles.map((r) => (
                <th key={r.role} className="px-3 py-3 text-center">
                  <button
                    onClick={() => selectRole(r.role)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      staffRole === r.role
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {r.role}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {PERM_LABELS.map((p) => (
              <tr key={p.key} className="hover:bg-slate-50/70">
                <td className="px-4 py-2.5 font-semibold text-slate-800">{p.label}</td>
                {roles.map((r) => (
                  <td key={r.role} className="px-3 py-2.5 text-center">
                    {r.permissions[p.key] ? (
                      <Check className="mx-auto h-4 w-4 text-emerald-600" />
                    ) : (
                      <X className="mx-auto h-4 w-4 text-slate-300" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
