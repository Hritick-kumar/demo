import type { StaffRole } from '../../../shared/types';
import { handleLocalDemoApi } from './localDemoApi';

export const API_BASE = (import.meta as any).env?.VITE_API_URL || '';

let activeProfileId = 'prof_standard';
let activeStaffRole: StaffRole = 'Owner';

export function setApiContext(profileId: string, role: StaffRole) {
  activeProfileId = profileId;
  activeStaffRole = role;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('x-profile-id', activeProfileId);
  headers.set('x-staff-role', activeStaffRole);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  try {
    const res = await fetch(`${API_BASE}/api${path}`, { ...options, headers });
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      // No backend server running at this origin (e.g., static Vercel deployment) -> use local demo engine
      return handleLocalDemoApi<T>(path, options, activeProfileId, activeStaffRole);
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data as T;
  } catch (err: any) {
    if (err instanceof TypeError || String(err?.message).includes('Failed to fetch')) {
      return handleLocalDemoApi<T>(path, options, activeProfileId, activeStaffRole);
    }
    throw err;
  }
}
