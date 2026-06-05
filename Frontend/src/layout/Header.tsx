import { AppBar, Toolbar, Typography, Box, Avatar, IconButton, Badge } from '@mui/material';
import { Notifications } from '@mui/icons-material';
import { DRAWER_W } from './Sidebar';
import { useAuth } from '../lib/AuthContext';
import { BRAND } from '../lib/theme';

export default function Header({ title }: { title: string }) {
  const { user } = useAuth();
  return (
    <AppBar position="fixed" sx={{ left: DRAWER_W, width: `calc(100% - ${DRAWER_W}px)`, zIndex: t => t.zIndex.drawer - 1, backgroundColor: '#fff', color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider' }}>
      <Toolbar sx={{ minHeight: '60px !important', px: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, fontSize: 16, flex: 1 }}>{title}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton size="small" sx={{ color: 'text.secondary' }}>
            <Badge badgeContent={0} color="primary">
              <Notifications sx={{ fontSize: 20 }} />
            </Badge>
          </IconButton>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pl: 1, borderLeft: '1px solid', borderColor: 'divider' }}>
            <Avatar sx={{ width: 32, height: 32, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.purpleDark})`, fontSize: 12, fontWeight: 800 }}>
              {user?.nom?.[0]?.toUpperCase() ?? 'U'}
            </Avatar>
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700, lineHeight: 1.2, color: 'text.primary' }}>{user?.nom}</Typography>
              <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: 1 }}>{user?.role}</Typography>
            </Box>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
