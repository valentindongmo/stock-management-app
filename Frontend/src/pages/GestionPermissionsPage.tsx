import { useEffect, useState } from 'react';
import {
  Box, Paper, Typography, Chip, Switch,
  Button, Select, MenuItem, FormControl, InputLabel, Divider,
  Table, TableHead, TableRow, TableCell, TableBody, Tooltip,
} from '@mui/material';
import { Shield, PersonOutlined, CheckCircleOutlined, SaveOutlined } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import Spinner from '../ui/Spinner';
import Toasts from '../ui/Toast';
import { utilisateursApi, permissionsApi } from '../lib/api';
import { useToast } from '../lib/useToast';
import { BRAND } from '../lib/theme';
import { PAGES } from '../lib/permissions';
import { slideUp, stagger } from '../lib/animations';
import type { Utilisateur, Permission } from '../lib/types';

type PermMap = Record<string, { peutVoir: boolean; peutCreer: boolean; peutModifier: boolean; peutSupprimer: boolean }>;

const defaultPerm = () => ({ peutVoir: false, peutCreer: false, peutModifier: false, peutSupprimer: false });

export default function GestionPermissionsPage() {
  const toast = useToast();
  const [users,     setUsers]     = useState<Utilisateur[]>([]);
  const [selectedId, setSelectedId] = useState<number | ''>('');
  const [perms,     setPerms]     = useState<PermMap>({});
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    utilisateursApi.list()
      .then(us => setUsers(us.filter(u => u.roleNom !== 'ADMIN')))
      .finally(() => setLoading(false));
  }, []);

  const loadPerms = async (userId: number) => {
    const data: Permission[] = await permissionsApi.getByUser(userId);
    const map: PermMap = {};
    PAGES.forEach(p => { map[p.key] = defaultPerm(); });
    data.forEach(p => {
      map[p.page] = { peutVoir: p.peutVoir, peutCreer: p.peutCreer, peutModifier: p.peutModifier, peutSupprimer: p.peutSupprimer };
    });
    setPerms(map);
  };

  const handleSelectUser = (id: number) => {
    setSelectedId(id);
    loadPerms(id);
  };

  const toggle = (page: string, field: keyof typeof perms[string]) => {
    setPerms(prev => {
      const updated = { ...prev[page], [field]: !prev[page][field] };
      // Logique : si on active une action, activer peutVoir automatiquement
      if (field !== 'peutVoir' && updated[field]) updated.peutVoir = true;
      // Si on désactive peutVoir, désactiver tout
      if (field === 'peutVoir' && !updated.peutVoir) {
        updated.peutCreer = false; updated.peutModifier = false; updated.peutSupprimer = false;
      }
      return { ...prev, [page]: updated };
    });
  };

  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);
    try {
      await permissionsApi.saveAll(selectedId, {
        permissions: PAGES.map(p => ({ page: p.key, ...perms[p.key] })),
      });
      toast.success('Permissions enregistrées avec succès');
    } catch { toast.error('Erreur lors de l\'enregistrement'); }
    finally { setSaving(false); }
  };

  const activerTout = () => {
    const map: PermMap = {};
    PAGES.forEach(p => { map[p.key] = { peutVoir: true, peutCreer: true, peutModifier: true, peutSupprimer: true }; });
    setPerms(map);
  };
  const desactiverTout = () => {
    const map: PermMap = {};
    PAGES.forEach(p => { map[p.key] = defaultPerm(); });
    setPerms(map);
  };

  const selectedUser = users.find(u => u.id === selectedId);
  const nbPagesActives = Object.values(perms).filter(p => p.peutVoir).length;

  if (loading) return <AppLayout title="Gestion des permissions"><Spinner /></AppLayout>;

  return (
    <AppLayout title="Gestion des permissions">
      <Toasts toasts={toast.toasts} />
      <PageHeader
        title="Gestion des permissions"
        subtitle="Définissez les accès et les droits de chaque utilisateur"
      />

      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', alignItems: 'flex-start' }}>

        {/* ── Sélection utilisateur ── */}
        <Paper sx={{ flex: '0 0 280px', p: 2.5, borderRadius: 4, ...slideUp(0) }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <Box sx={{ p: 1, borderRadius: 2, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})` }}>
              <PersonOutlined sx={{ color: '#fff', fontSize: 20 }} />
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: 14 }}>Utilisateur</Typography>
          </Box>

          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>Choisir un utilisateur</InputLabel>
            <Select
              value={selectedId}
              label="Choisir un utilisateur"
              onChange={e => handleSelectUser(Number(e.target.value))}
            >
              {users.map(u => (
                <MenuItem key={u.id} value={u.id}>
                  <Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{u.prenom} {u.nom}</Typography>
                    <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{u.email} — {u.roleNom}</Typography>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {selectedUser && (
            <>
              <Divider sx={{ my: 1.5 }} />
              <Box sx={{ p: 1.5, borderRadius: 2.5, backgroundColor: alpha(BRAND.purple, .06), border: `1px solid ${alpha(BRAND.purple, .12)}` }}>
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'text.secondary', mb: 0.5 }}>Utilisateur sélectionné</Typography>
                <Typography sx={{ fontWeight: 800, fontSize: 14 }}>{selectedUser.prenom} {selectedUser.nom}</Typography>
                <Chip label={selectedUser.roleNom} size="small" color="primary" sx={{ mt: 0.75, fontWeight: 700 }} />
                <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckCircleOutlined sx={{ fontSize: 16, color: '#1B8A4E' }} />
                  <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{nbPagesActives} page(s) autorisée(s)</Typography>
                </Box>
              </Box>
            </>
          )}
        </Paper>

        {/* ── Tableau des permissions ── */}
        {selectedId ? (
          <Box sx={{ flex: 1, minWidth: 0, ...slideUp(80) }}>
            {/* Actions rapides */}
            <Box sx={{ display: 'flex', gap: 1.5, mb: 2, flexWrap: 'wrap' }}>
              <Button size="small" variant="outlined" onClick={activerTout} sx={{ fontWeight: 700 }}>Tout activer</Button>
              <Button size="small" variant="outlined" color="error" onClick={desactiverTout} sx={{ fontWeight: 700 }}>Tout désactiver</Button>
              <Box sx={{ flex: 1 }} />
              <Button
                variant="contained" startIcon={<SaveOutlined />}
                onClick={handleSave} disabled={saving}
                sx={{ fontWeight: 800, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`, px: 3 }}
              >
                {saving ? 'Enregistrement...' : 'Enregistrer les permissions'}
              </Button>
            </Box>

            <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    {['Page / Module', 'Voir', 'Créer', 'Modifier', 'Supprimer'].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 700, fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.06em', backgroundColor: '#F8FAFD', color: 'text.secondary' }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {PAGES.map((p, i) => {
                    const perm = perms[p.key] ?? defaultPerm();
                    return (
                      <TableRow key={p.key} sx={{ ...stagger(i, 20), '&:hover': { backgroundColor: '#F8FAFD' } }}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Box sx={{
                              width: 32, height: 32, borderRadius: 2, flexShrink: 0,
                              background: perm.peutVoir
                                ? `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`
                                : '#E2E8F0',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              <Shield sx={{ fontSize: 15, color: perm.peutVoir ? '#fff' : '#94A3B8' }} />
                            </Box>
                            <Typography sx={{ fontWeight: 700, fontSize: 13.5 }}>{p.label}</Typography>
                          </Box>
                        </TableCell>

                        {(['peutVoir', 'peutCreer', 'peutModifier', 'peutSupprimer'] as const).map(field => (
                          <TableCell key={field} sx={{ textAlign: 'center' }}>
                            <Tooltip title={field === 'peutVoir' && perm.peutVoir ? 'Désactiver masque toutes les actions' : ''}>
                              <Switch
                                checked={perm[field]}
                                onChange={() => toggle(p.key, field)}
                                size="small"
                                sx={{
                                  '& .MuiSwitch-switchBase.Mui-checked': { color: BRAND.purple },
                                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: alpha(BRAND.purple, .5) },
                                }}
                              />
                            </Tooltip>
                          </TableCell>
                        ))}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Paper>
          </Box>
        ) : (
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Shield sx={{ fontSize: 56, color: alpha(BRAND.purple, .25), mb: 2 }} />
              <Typography sx={{ fontSize: 15, fontWeight: 700, color: 'text.secondary' }}>
                Sélectionnez un utilisateur pour gérer ses permissions
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </AppLayout>
  );
}
