import type { AuthUser } from './types';

const STORAGE_KEY = 'xav_user';

function isTokenExpired(token: string): boolean {
  try {
    const encodedPayload = token.split('.')[1] ?? '';
    const base64Payload = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    const paddedPayload = base64Payload.padEnd(base64Payload.length + (4 - base64Payload.length % 4) % 4, '=');
    const payload = JSON.parse(atob(paddedPayload)) as { exp?: number };
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function getStoredAuthUser(): AuthUser | null {
  try {
    const user = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as AuthUser | null;
    if (!user?.token || isTokenExpired(user.token)) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return user;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function setStoredAuthUser(user: AuthUser) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearStoredAuthUser() {
  localStorage.removeItem(STORAGE_KEY);
}
