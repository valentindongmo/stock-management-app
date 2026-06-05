import { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';
import type { Permission } from './types';

interface PermCtx {
  isAdmin: () => boolean;
  canView:    (page: string) => boolean;
  canCreate:  (page: string) => boolean;
  canEdit:    (page: string) => boolean;
  canDelete:  (page: string) => boolean;
  getPerms:   (page: string) => Permission | undefined;
}

const Ctx = createContext<PermCtx>(null!);

function usePermCtx(): PermCtx {
  const { user } = useAuth();

  const isAdmin = () => user?.role === 'ADMIN';

  const getPerms = (page: string): Permission | undefined => {
    if (!user) return undefined;
    return user.permissions?.find(p => p.page === page);
  };

  const canView    = (page: string) => isAdmin() || (getPerms(page)?.peutVoir    ?? false);
  const canCreate  = (page: string) => isAdmin() || (getPerms(page)?.peutCreer   ?? false);
  const canEdit    = (page: string) => isAdmin() || (getPerms(page)?.peutModifier ?? false);
  const canDelete  = (page: string) => isAdmin() || (getPerms(page)?.peutSupprimer ?? false);

  return { isAdmin, canView, canCreate, canEdit, canDelete, getPerms };
}

export function PermissionProvider({ children }: { children: React.ReactNode }) {
  const ctx = usePermCtx();
  return <Ctx.Provider value={ctx}>{children}</Ctx.Provider>;
}

export const usePermission = () => useContext(Ctx);
