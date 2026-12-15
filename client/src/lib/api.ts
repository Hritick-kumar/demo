import type { StaffRole } from '../../../shared/types';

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

  const res = await fetch(`${API_BASE}/api${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}
