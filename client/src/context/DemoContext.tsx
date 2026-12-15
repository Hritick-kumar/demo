import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PharmacyProfile, RolePermissionMatrix, StaffRole } from '../../../shared/types';
import { apiFetch, setApiContext } from '../lib/api';

interface DemoContextValue {
  profiles: PharmacyProfile[];
  activeProfile: PharmacyProfile | null;
  staffRole: StaffRole;
  roles: RolePermissionMatrix[];
  currentPermissions: RolePermissionMatrix['permissions'];
  loading: boolean;
  selectProfile: (profileId: string) => void;
  selectRole: (role: StaffRole) => void;
  refreshProfile: () => Promise<void>;
  resetAllDemoData: () => Promise<void>;
}

const DEFAULT_PERMS: RolePermissionMatrix['permissions'] = {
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
};

const DemoContext = createContext<DemoContextValue>({
  profiles: [],
  activeProfile: null,
  staffRole: 'Owner',
  roles: [],
  currentPermissions: DEFAULT_PERMS,
  loading: true,
  selectProfile: () => {},
  selectRole: () => {},
  refreshProfile: async () => {},
  resetAllDemoData: async () => {},
});

export const DemoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profiles, setProfiles] = useState<PharmacyProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>(
    () => localStorage.getItem('hb_demo_profile') || 'prof_standard'
  );
  const [staffRole, setStaffRole] = useState<StaffRole>(
    () => (localStorage.getItem('hb_demo_role') as StaffRole) || 'Owner'
  );
  const [roles, setRoles] = useState<RolePermissionMatrix[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setApiContext(activeProfileId, staffRole);
  }, [activeProfileId, staffRole]);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    try {
      const [profs, roleList] = await Promise.all([
        apiFetch<PharmacyProfile[]>('/profiles'),
        apiFetch<RolePermissionMatrix[]>('/profiles/roles'),
      ]);
      const safeProfs = Array.isArray(profs) ? profs : [];
      const safeRoles = Array.isArray(roleList) ? roleList : [];
      setProfiles(safeProfs);
      setRoles(safeRoles);
      if (safeProfs.length > 0 && !safeProfs.some((p) => p.id === activeProfileId)) {
        setActiveProfileId(safeProfs[0].id);
        setApiContext(safeProfs[0].id, staffRole);
      }
    } finally {
      setLoading(false);
    }
  }, [activeProfileId, staffRole]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const selectProfile = useCallback(
    (profileId: string) => {
      localStorage.setItem('hb_demo_profile', profileId);
      setActiveProfileId(profileId);
      setApiContext(profileId, staffRole);
    },
    [staffRole]
  );

  const selectRole = useCallback(
    (role: StaffRole) => {
      localStorage.setItem('hb_demo_role', role);
      setStaffRole(role);
      setApiContext(activeProfileId, role);
    },
    [activeProfileId]
  );

  const refreshProfile = useCallback(async () => {
    const profs = await apiFetch<PharmacyProfile[]>('/profiles');
    setProfiles(profs);
  }, []);

  const resetAllDemoData = useCallback(async () => {
    const res = await apiFetch<{ profiles: PharmacyProfile[] }>('/profiles/reset-demo', { method: 'POST' });
    setProfiles(res.profiles);
  }, []);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0] || null;
  const currentPermissions =
    roles.find((r) => r.role === staffRole)?.permissions || DEFAULT_PERMS;

  return (
    <DemoContext.Provider
      value={{
        profiles,
        activeProfile,
        staffRole,
        roles,
        currentPermissions,
        loading,
        selectProfile,
        selectRole,
        refreshProfile,
        resetAllDemoData,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
};

export const useDemo = () => useContext(DemoContext);
