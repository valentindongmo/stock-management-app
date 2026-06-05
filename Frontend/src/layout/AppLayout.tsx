import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Box } from '@mui/material';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '../lib/AuthContext';
import { usePermission } from '../lib/PermissionContext';

// page key extraite du pathname (ex: /factures → factures)
const pageKeyFromPath = (pathname: string) => pathname.replace('/', '').split('/')[0] || 'dashboard';

interface Props { children: ReactNode; title: string; }

export default function AppLayout({ children, title }: Props) {
  const { user }          = useAuth();
  const { canView, isAdmin } = usePermission();
  const { pathname }      = useLocation();

  if (!user) return <Navigate to="/login" replace />;

  // Non-admin : vérifier la permission de voir la page
  const pageKey = pageKeyFromPath(pathname);
  const adminOnly = ['utilisateurs', 'permissions'];
  if (!isAdmin() && adminOnly.includes(pageKey)) return <Navigate to="/dashboard" replace />;
  if (!isAdmin() && pageKey !== 'dashboard' && pageKey !== 'parametres' && !canView(pageKey)) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: 'background.default' }}>
      {/* Sidebar fixe à gauche */}
      <Sidebar />

      {/* Zone droite : Header + contenu */}
      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
        <Header title={title} />

        {/* Contenu principal — remplit toute la largeur disponible */}
        <Box
          component="main"
          sx={{
            flex: 1,
            mt: '60px',           // hauteur du header
            p: 3,
            width: '100%',        // utilise toute la largeur disponible
            minHeight: 'calc(100vh - 60px)',
            backgroundColor: 'background.default',
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
