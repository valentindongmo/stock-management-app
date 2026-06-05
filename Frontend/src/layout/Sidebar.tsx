import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer, Box, List, ListItemButton, ListItemIcon, ListItemText,
  Typography, Avatar, Divider, Tooltip,
} from '@mui/material';
import {
  Dashboard, Equalizer, Inventory2, Label, SwapHoriz,
  Description, People, LocalShipping, Business, School,
  CheckBox, ManageAccounts, Logout, Layers, Settings, CorporateFare,
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useAuth } from '../lib/AuthContext';
import { usePermission } from '../lib/PermissionContext';
import { BRAND } from '../lib/theme';

export const DRAWER_W = 250;

// pageKey = clé de permission (undefined = toujours visible, 'ADMIN' = admin seulement)
const NAV = [
  { section: 'Principal' },
  { to: '/dashboard',        label: 'Dashboard',        icon: Dashboard,      pageKey: 'dashboard' },
  { to: '/inventaire',       label: 'Inventaire',       icon: Equalizer,      pageKey: 'inventaire' },
  { section: 'Stock' },
  { to: '/produits',         label: 'Produits',         icon: Inventory2,     pageKey: 'produits' },
  { to: '/categories',       label: 'Catégories',       icon: Label,          pageKey: 'categories' },
  { to: '/mouvements-stock', label: 'Mouvements Stock', icon: SwapHoriz,      pageKey: 'mouvements-stock' },
  { section: 'Commercial' },
  { to: '/factures',         label: 'Factures',         icon: Description,    pageKey: 'factures' },
  { to: '/clients',          label: 'Clients',          icon: People,         pageKey: 'clients' },
  { section: 'Fournisseurs' },
  { to: '/fournisseurs',     label: 'Fournisseurs',     icon: LocalShipping,  pageKey: 'fournisseurs' },
  { to: '/agences',          label: 'Agences',          icon: Business,       pageKey: 'agences' },
  { section: 'RH' },
  { to: '/departements',     label: 'Départements',     icon: CorporateFare,  pageKey: 'departements' },
  { to: '/stagiaires',       label: 'Stagiaires',       icon: School,         pageKey: 'stagiaires' },
  { to: '/taches',           label: 'Tâches',           icon: CheckBox,       pageKey: 'taches' },
  { to: '/utilisateurs',     label: 'Utilisateurs',     icon: ManageAccounts, pageKey: 'ADMIN' },
  { section: 'Compte' },
  { to: '/permissions',      label: 'Permissions',      icon: ManageAccounts, pageKey: 'ADMIN' },
  { to: '/parametres',       label: 'Paramètres',       icon: Settings,       pageKey: undefined },
] as const;

// Couleurs sidebar définies en dur pour éviter tout conflit de thème
const SB = {
  bg:           `linear-gradient(180deg, ${BRAND.navy} 0%, #12122A 100%)`,
  activeBg:     `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`,
  activeShadow: `0 4px 16px ${alpha(BRAND.purple, 0.5)}`,
  sectionText:  alpha('#fff', 0.32),
  itemText:     alpha('#fff', 0.62),
  hoverBg:      alpha('#fff', 0.07),
  divider:      alpha('#fff', 0.08),
  iconBrand:    `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.purpleDark})`,
};

export default function Sidebar() {
  const { user, logout }  = useAuth();
  const { canView, isAdmin } = usePermission();
  const navigate  = useNavigate();
  const { pathname } = useLocation();

  const isVisible = (pageKey: string | undefined) => {
    if (pageKey === undefined) return true;
    if (pageKey === 'ADMIN') return isAdmin();
    return isAdmin() || canView(pageKey);
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_W,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_W,
          boxSizing: 'border-box',
          background: SB.bg,        // fond forcé directement ici
          color: '#fff',
          borderRight: 'none',
          boxShadow: '4px 0 24px rgba(0,0,0,.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        },
      }}
    >
      {/* ── Brand ── */}
      <Box sx={{ px: 2.5, py: 2.5, display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
        <Box sx={{
          width: 40, height: 40, borderRadius: 2, flexShrink: 0,
          background: SB.iconBrand,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 4px 14px ${alpha(BRAND.purple, 0.5)}`,
        }}>
          <Layers sx={{ color: '#fff', fontSize: 20 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ color: '#fff', fontSize: 14, fontWeight: 800, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
            Xav-Design
          </Typography>
          <Typography sx={{ color: SB.sectionText, fontSize: 10.5, fontWeight: 500, whiteSpace: 'nowrap' }}>
            Gestion de Stock
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: SB.divider, mx: 2, mb: 0.5 }} />

      {/* ── Navigation ── */}
      <List dense sx={{ flex: 1, overflowY: 'auto', py: 1, px: 1,
        '&::-webkit-scrollbar': { width: 4 },
        '&::-webkit-scrollbar-thumb': { background: alpha('#fff', 0.15), borderRadius: 999 },
      }}>
        {NAV.map((item, i) => {
          if ('section' in item) {
            return (
              <Typography key={i} sx={{
                px: 1.5, pt: 2, pb: 0.5,
                fontSize: 9.5, fontWeight: 800, letterSpacing: '0.1em',
                color: SB.sectionText, textTransform: 'uppercase',
              }}>
                {item.section}
              </Typography>
            );
          }

          if (!isVisible(item.pageKey)) return null;

          const Icon = item.icon;
          const active = pathname === item.to;

          return (
            <ListItemButton
              key={item.to}
              onClick={() => navigate(item.to)}
              selected={active}
              sx={{
                borderRadius: 2,
                mb: 0.25,
                color: active ? '#fff' : SB.itemText,
                '&.Mui-selected': {
                  background: SB.activeBg,
                  boxShadow: SB.activeShadow,
                  '&:hover': { background: SB.activeBg },
                },
                '&:hover': { background: SB.hoverBg, color: '#fff' },
                transition: 'all .15s',
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                <Icon sx={{ fontSize: 19 }} />
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{ primary: { style: { fontSize: 13.5, fontWeight: active ? 700 : 500, color: 'inherit' } } }}
              />
              {active && (
                <Box sx={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,.7)', mr: 0.5 }} />
              )}
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={{ borderColor: SB.divider, mx: 2, mt: 0.5 }} />

      {/* ── Utilisateur ── */}
      <Box sx={{ px: 1.5, py: 1.5, flexShrink: 0 }}>
        <Box sx={{
          display: 'flex', alignItems: 'center', gap: 1.5,
          px: 1.5, py: 1, borderRadius: 2,
          '&:hover': { background: SB.hoverBg }, transition: 'background .15s',
        }}>
          <Avatar sx={{
            width: 34, height: 34, flexShrink: 0, fontWeight: 800, fontSize: 13,
            background: SB.iconBrand,
          }}>
            {user?.nom?.[0]?.toUpperCase() ?? 'U'}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ color: '#fff', fontSize: 12.5, fontWeight: 700, lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.nom} {user?.prenom}
            </Typography>
            <Typography sx={{ color: SB.sectionText, fontSize: 10.5 }}>{user?.role}</Typography>
          </Box>
          <Tooltip title="Déconnexion">
            <Box
              component="button"
              onClick={() => { logout(); navigate('/login'); }}
              sx={{
                background: 'none', border: 'none', cursor: 'pointer', display: 'flex',
                color: alpha('#fff', 0.35), p: 0.5, borderRadius: 1,
                '&:hover': { color: '#EF5350' }, transition: 'color .15s',
              }}
            >
              <Logout sx={{ fontSize: 17 }} />
            </Box>
          </Tooltip>
        </Box>
      </Box>
    </Drawer>
  );
}
