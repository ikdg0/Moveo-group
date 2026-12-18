import * as storage from 'expo-secure-store';


const KEYS = {
  access: 'auth.accessToken',
  refresh: 'auth.refreshToken',
} as const;

export const tokenStore = {
  setTokens(access: string, refresh: string): void {
    storage.setItem(KEYS.access, access);
    storage.setItem(KEYS.refresh, refresh);
  },
  setAccess(access: string): void {
    storage.setItem(KEYS.access, access);
  },
  getAccess(): string | null {
    return storage.getItem(KEYS.access);
  },
  getRefresh(): string | null {
    return storage.getItem(KEYS.refresh);
  },
  clear(): void {
    storage.setItem(KEYS.access, '');
    storage.setItem(KEYS.refresh, '');
  },
};
