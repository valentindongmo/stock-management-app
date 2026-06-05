import { createContext, useContext, useState, type ReactNode } from 'react';
import type { AuthUser } from './types';

interface AuthCtx { user: AuthUser | null; login: (u: AuthUser) => void; logout: () => void; updateUser: (patch: Partial<AuthUser>) => void; }

const Ctx = createContext<AuthCtx>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try { return JSON.parse(localStorage.getItem('xav_user') ?? 'null'); }
    catch { return null; }
  });

  const login = (u: AuthUser) => {
    localStorage.setItem('xav_user', JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem('xav_user');
    setUser(null);
  };

  const updateUser = (patch: Partial<AuthUser>) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      localStorage.setItem('xav_user', JSON.stringify(updated));
      return updated;
    });
  };

  return <Ctx.Provider value={{ user, login, logout, updateUser }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
