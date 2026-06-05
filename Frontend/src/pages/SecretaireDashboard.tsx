import { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, Chip, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import { Description, People, TrendingUp, CheckBox } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import AppLayout from '../layout/AppLayout';
import { dashboardApi } from '../lib/api';
import { fmt, statutColor, statutLabel } from '../lib/utils';
import { BRAND } from '../lib/theme';
import { stagger, slideUp } from '../lib/animations';
import { useAuth } from '../lib/AuthContext';
import { usePermission } from '../lib/PermissionContext';
import type { DashboardStats } from '../lib/types';

const emptyStats: DashboardStats = {
  totalProduits: 0,
  totalClients: 0,
  totalFournisseurs: 0,
  chiffreAffaires: 0,
  facturesEnAttente: 0,
  stockFaible: 0,
  totalTaches: 0,
  totalStagaires: 0,
  facturesRecentes: [],
  topProduits: [],
};

export default function SecretaireDashboard() {
  const { user }         = useAuth();
  const { canView }      = usePermission();
  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.stats()
      .then(setStats)
      .catch(() => setStats(emptyStats))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout title="Dashboard">
      {/* Bienvenue */}
      <Box sx={{
        mb: 3, p: 3, borderRadius: 4, ...slideUp(0),
        background: `linear-gradient(135deg, ${BRAND.purpleDark}, ${BRAND.blue})`,
        color: '#fff',
      }}>
        <Typography sx={{ fontSize: 22, fontWeight: 900, mb: 0.5 }}>
          Bonjour, {user?.prenom} {user?.nom} 👋
        </Typography>
        <Typography sx={{ fontSize: 13.5, opacity: 0.8 }}>
          Bienvenue sur votre espace — Gestion Xav-Design
        </Typography>
      </Box>

      {/* KPI selon les accès */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Factures en attente', value: fmt.number(stats.facturesEnAttente), icon: <Description />, color: BRAND.purple,  page: 'factures' },
          { label: 'Total Clients',       value: fmt.number(stats.totalClients),       icon: <People />,      color: BRAND.blue,    page: 'clients' },
          { label: "Chiffre d'affaires",  value: fmt.currency(stats.chiffreAffaires),  icon: <TrendingUp />,  color: '#1B8A4E',     page: 'inventaire' },
          { label: 'Mes tâches',          value: fmt.number(stats.totalTaches),        icon: <CheckBox />,    color: '#E65100',     page: 'taches' },
        ].filter(c => canView(c.page)).map((c, i) => (
          <Grid key={c.label} size={{ xs: 12, sm: 6, md: 3 }} sx={{ ...stagger(i, 40) }}>
            <Box sx={{
              p: 2.5, borderRadius: 3,
              background: `linear-gradient(135deg, ${c.color}, ${alpha(c.color, .7)})`,
              color: '#fff', boxShadow: `0 8px 24px ${alpha(c.color, .3)}`,
              display: 'flex', alignItems: 'center', gap: 2,
            }}>
              <Box sx={{ p: 1.2, borderRadius: 2, backgroundColor: 'rgba(255,255,255,.18)' }}>{c.icon}</Box>
              <Box>
                <Typography sx={{ fontSize: 22, fontWeight: 900, lineHeight: 1.1 }}>{c.value}</Typography>
                <Typography sx={{ fontSize: 12, opacity: .85, fontWeight: 600, mt: 0.3 }}>{c.label}</Typography>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>

      {/* Factures récentes si accès */}
      {canView('factures') && (
        <Paper sx={{ ...slideUp(200) }}>
          <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography sx={{ fontWeight: 800, fontSize: 14 }}>Factures récentes</Typography>
            <Chip label={`${stats.facturesRecentes.length} facture(s)`} size="small" sx={{ fontSize: 11 }} />
          </Box>
          <Table size="small">
            <TableHead>
              <TableRow>
                {['Numéro', 'Date', 'Client', 'Montant', 'Statut'].map(h => <TableCell key={h}>{h}</TableCell>)}
              </TableRow>
            </TableHead>
            <TableBody>
              {stats.facturesRecentes.length === 0 ? (
                <TableRow><TableCell colSpan={5} sx={{ textAlign: 'center', py: 4, color: 'text.disabled' }}>Aucune facture</TableCell></TableRow>
              ) : stats.facturesRecentes.map(f => (
                <TableRow key={f.id}>
                  <TableCell><Typography sx={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 700, color: BRAND.purple }}>{f.numero}</Typography></TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{fmt.date(f.date)}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{f.clientNom}</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: BRAND.blue }}>{fmt.currency(f.montant)}</TableCell>
                  <TableCell>
                    <Chip label={statutLabel[f.statut] ?? f.statut} size="small" sx={{ ...statutColor[f.statut], fontWeight: 700, fontSize: 11 }} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
    </AppLayout>
  );
}
