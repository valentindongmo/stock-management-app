import { createContext, useContext, useState, type ReactNode } from 'react';
import type { AuthUser } from './types';
import { clearStoredAuthUser, getStoredAuthUser, setStoredAuthUser } from './authStorage';

interface AuthCtx { user: AuthUser | null; login: (u: AuthUser) => void; logout: () => void; updateUser: (patch: Partial<AuthUser>) => void; }

const Ctx = createContext<AuthCtx>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredAuthUser());

  const login = (u: AuthUser) => {
    setStoredAuthUser(u);
    setUser(u);
  };

  const logout = () => {
    clearStoredAuthUser();
    setUser(null);
  };

  const updateUser = (patch: Partial<AuthUser>) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      setStoredAuthUser(updated);
      return updated;
    });
  };

  return <Ctx.Provider value={{ user, login, logout, updateUser }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
