import { useEffect, useState } from 'react';
import { Box, Paper, Button, Grid, TextField, MenuItem, Select, FormControl, Chip, Tooltip, IconButton, Typography, LinearProgress, Slider } from '@mui/material';
import { Add, Edit, DeleteOutlined, CheckCircle, RadioButtonUnchecked } from '@mui/icons-material';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import ConfirmDialog from '../component/ConfirmDialog';
import Modal from '../ui/Modal';
import Table, { Tr, Td } from '../ui/Table';
import { FormGroup } from '../ui/FormGroup';
import Toasts from '../ui/Toast';
import { tachesApi, utilisateursApi } from '../lib/api';
import { fmt } from '../lib/utils';
import { useToast } from '../lib/useToast';
import { usePermission } from '../lib/PermissionContext';
import { BRAND } from '../lib/theme';
import { stagger } from '../lib/animations';
import type { Tache, Utilisateur } from '../lib/types';

const empty = { libelle: '', description: '', dateDebut: '', dateFin: '', progression: 0, utilisateurId: '' };

export default function TachesPage() {
  const toast = useToast();
  const { canCreate, canEdit, canDelete } = usePermission();
  const [items, setItems] = useState<Tache[]>([]);
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState<Tache | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => { setLoading(true); Promise.all([tachesApi.list(), utilisateursApi.list()]).then(([t, u]) => { setItems(t); setUtilisateurs(u); }).catch(() => toast.error('Erreur')).finally(() => setLoading(false)); };
  useEffect(load, []);

  const openCreate = () => { setEditItem(null); setForm(empty); setModal(true); };
  const openEdit = (t: Tache) => { setEditItem(t); setForm({ libelle: t.libelle, description: t.description ?? '', dateDebut: t.dateDebut ?? '', dateFin: t.dateFin ?? '', progression: t.progression, utilisateurId: String(t.utilisateurId) }); setModal(true); };

  const handleSave = async () => {
    if (!form.libelle || !form.utilisateurId) { toast.error('Champs obligatoires manquants'); return; }
    setSaving(true);
    try {
      const payload = { libelle: form.libelle, description: form.description || null, dateDebut: form.dateDebut || null, dateFin: form.dateFin || null, progression: form.progression, utilisateurId: Number(form.utilisateurId) };
      if (editItem) await tachesApi.update(editItem.id, payload);
      else          await tachesApi.create(payload);
      toast.success(editItem ? 'Tâche mise à jour' : 'Tâche créée'); setModal(false); load();
    } catch { toast.error('Erreur'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return; setDeleting(true);
    try { await tachesApi.delete(deleteId); toast.success('Supprimé'); setDeleteId(null); load(); }
    catch { toast.error('Erreur'); } finally { setDeleting(false); }
  };

  const progColor = (p: number) => p === 100 ? 'success' : p >= 50 ? 'secondary' : 'primary';

  return (
    <AppLayout title="Tâches">
      <Toasts toasts={toast.toasts} />
      <PageHeader title="Suivi des Tâches" subtitle={`${items.length} tâche(s) — ${items.filter(t => t.progression === 100).length} terminée(s)`} action={canCreate('taches') ? <Button variant="contained" startIcon={<Add />} onClick={openCreate} sx={{ fontWeight: 800 }}>Nouvelle tâche</Button> : undefined} />
      <Paper>
        <Table headers={['Tâche','Assignée à','Début','Fin','Progression','Statut','Actions']} loading={loading} rowCount={items.length} empty="Aucune tâche">
          {items.map((t, i) => (
            <Tr key={t.id} sx={{ ...stagger(i, 20) }}>
              <Td>
                <Typography sx={{ fontWeight: 700, fontSize: 13.5 }}>{t.libelle}</Typography>
                {t.description && <Typography sx={{ fontSize: 11.5, color: 'text.secondary', mt: 0.3, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</Typography>}
              </Td>
              <Td sx={{ fontSize: 13 }}>{t.utilisateurNom}</Td>
              <Td sx={{ color: 'text.secondary', fontSize: 12 }}>{t.dateDebut ? fmt.date(t.dateDebut) : '—'}</Td>
              <Td sx={{ color: 'text.secondary', fontSize: 12 }}>{t.dateFin ? fmt.date(t.dateFin) : '—'}</Td>
              <Td sx={{ minWidth: 140 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LinearProgress variant="determinate" value={t.progression} color={progColor(t.progression)} sx={{ flex: 1, height: 6 }} />
                  <Typography sx={{ fontSize: 12, fontWeight: 800, minWidth: 36 }}>{t.progression}%</Typography>
                </Box>
              </Td>
              <Td>
                {t.progression === 100
                  ? <Chip icon={<CheckCircle sx={{ fontSize: '14px !important' }} />} label="Terminée" color="success" size="small" sx={{ fontWeight: 700 }} />
                  : <Chip icon={<RadioButtonUnchecked sx={{ fontSize: '14px !important' }} />} label="En cours" color="primary" variant="outlined" size="small" sx={{ fontWeight: 700 }} />
                }
              </Td>
              <Td><Box sx={{ display: 'flex', gap: 0.5 }}>
                {canEdit('taches') && <Tooltip title="Modifier"><IconButton size="small" onClick={() => openEdit(t)} sx={{ color: BRAND.blue }}><Edit fontSize="small" /></IconButton></Tooltip>}
                {canDelete('taches') && <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleteId(t.id)} sx={{ color: 'error.main' }}><DeleteOutlined fontSize="small" /></IconButton></Tooltip>}
              </Box></Td>
            </Tr>
          ))}
        </Table>
      </Paper>
      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Modifier la tâche' : 'Nouvelle tâche'}
        footer={<><Button variant="outlined" onClick={() => setModal(false)}>Annuler</Button><Button variant="contained" onClick={handleSave} disabled={saving}>{editItem ? 'Enregistrer' : 'Créer'}</Button></>}>
        <Grid container spacing={2}>
          <Grid size={12}><FormGroup label="Libellé de la tâche *" required><TextField size="small" value={form.libelle} onChange={e => setForm(x => ({ ...x, libelle: e.target.value }))} /></FormGroup></Grid>
          <Grid size={12}><FormGroup label="Description"><TextField size="small" multiline rows={2} value={form.description} onChange={e => setForm(x => ({ ...x, description: e.target.value }))} /></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Date début"><TextField size="small" type="date" value={form.dateDebut} onChange={e => setForm(x => ({ ...x, dateDebut: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} /></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Date fin"><TextField size="small" type="date" value={form.dateFin} onChange={e => setForm(x => ({ ...x, dateFin: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} /></FormGroup></Grid>
          <Grid size={12}>
            <FormGroup label={`Progression : ${form.progression}%`}>
              <Slider value={form.progression} onChange={(_, v) => setForm(x => ({ ...x, progression: v as number }))} min={0} max={100} step={5} marks valueLabelDisplay="auto" color="primary" sx={{ mx: 1, width: 'calc(100% - 16px)' }} />
            </FormGroup>
          </Grid>
          <Grid size={12}><FormGroup label="Assignée à *" required><FormControl fullWidth size="small"><Select value={form.utilisateurId} displayEmpty onChange={e => setForm(x => ({ ...x, utilisateurId: e.target.value }))}><MenuItem value="" disabled>Choisir un utilisateur</MenuItem>{utilisateurs.map(u => <MenuItem key={u.id} value={u.id}>{u.nom} {u.prenom}</MenuItem>)}</Select></FormControl></FormGroup></Grid>
        </Grid>
      </Modal>
      <ConfirmDialog open={!!deleteId} onCancel={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} />
    </AppLayout>
  );
}
