import { useEffect, useState } from 'react';
import { Box, Paper, Button, Grid, TextField, MenuItem, Select, FormControl, Chip, Tooltip, IconButton, Typography } from '@mui/material';
import { Add, Edit, DeleteOutlined, School } from '@mui/icons-material';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import ConfirmDialog from '../component/ConfirmDialog';
import Modal from '../ui/Modal';
import Table, { Tr, Td } from '../ui/Table';
import { FormGroup } from '../ui/FormGroup';
import Toasts from '../ui/Toast';
import { stagiairesApi, rolesApi, departementsApi } from '../lib/api';
import { fmt } from '../lib/utils';
import { useToast } from '../lib/useToast';
import { usePermission } from '../lib/PermissionContext';
import { BRAND } from '../lib/theme';
import { stagger } from '../lib/animations';
import type { Stagiaire, Role, Departement } from '../lib/types';

const empty = { ecole: '', niveau: '', dateDebut: '', dateFin: '', roleId: '', departementId: '' };

export default function StagiairesPage() {
  const toast = useToast();
  const { canCreate, canEdit, canDelete } = usePermission();
  const [items,  setItems]  = useState<Stagiaire[]>([]);
  const [roles,  setRoles]  = useState<Role[]>([]);
  const [deps,   setDeps]   = useState<Departement[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState<Stagiaire | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([stagiairesApi.list(), rolesApi.list()])
      .then(([s, r]) => { setItems(s); setRoles(r); })
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
    // Départements chargés séparément : ne bloque pas la page si la table n'existe pas encore
    departementsApi.list().then(setDeps).catch(() => {});
  };
  useEffect(load, []);

  const openCreate = () => { setEditItem(null); setForm(empty); setModal(true); };
  const openEdit = (s: Stagiaire) => { setEditItem(s); setForm({ ecole: s.ecole, niveau: s.niveau, dateDebut: s.dateDebut, dateFin: s.dateFin, roleId: String(s.roleId), departementId: s.departementId ? String(s.departementId) : '' }); setModal(true); };

  const handleSave = async () => {
    if (!form.ecole || !form.niveau || !form.dateDebut || !form.dateFin || !form.roleId) { toast.error('Tous les champs obligatoires'); return; }
    setSaving(true);
    try {
      const payload = { ecole: form.ecole, niveau: form.niveau, dateDebut: form.dateDebut, dateFin: form.dateFin, roleId: Number(form.roleId), departementId: form.departementId ? Number(form.departementId) : null };
      if (editItem) await stagiairesApi.update(editItem.id, payload);
      else          await stagiairesApi.create(payload);
      toast.success(editItem ? 'Stagiaire mis à jour' : 'Stagiaire créé'); setModal(false); load();
    } catch { toast.error('Erreur'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return; setDeleting(true);
    try { await stagiairesApi.delete(deleteId); toast.success('Supprimé'); setDeleteId(null); load(); }
    catch { toast.error('Erreur'); } finally { setDeleting(false); }
  };

  return (
    <AppLayout title="Stagiaires">
      <Toasts toasts={toast.toasts} />
      <PageHeader title="Stagiaires" subtitle={`${items.length} stagiaire(s)`} action={canCreate('stagiaires') ? <Button variant="contained" startIcon={<Add />} onClick={openCreate} sx={{ fontWeight: 800 }}>Nouveau stagiaire</Button> : undefined} />
      <Paper>
        <Table headers={['École / Établissement','Niveau','Département / Rôle','Début','Fin','Actions']} loading={loading} rowCount={items.length} empty="Aucun stagiaire">
          {items.map((s, i) => (
            <Tr key={s.id} sx={{ ...stagger(i, 20) }}>
              <Td><Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><School sx={{ fontSize: 16, color: BRAND.purple }} /><Typography sx={{ fontWeight: 700, fontSize: 13.5 }}>{s.ecole}</Typography></Box></Td>
              <Td>{s.niveau}</Td>
              <Td>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <Chip label={s.roleNom} size="small" color="primary" sx={{ fontWeight: 700 }} />
                  {s.departementNom && <Chip label={s.departementNom} size="small" variant="outlined" sx={{ fontWeight: 600, fontSize: 10.5 }} />}
                </Box>
              </Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13 }}>{fmt.date(s.dateDebut)}</Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13 }}>{fmt.date(s.dateFin)}</Td>
              <Td><Box sx={{ display: 'flex', gap: 0.5 }}>
                {canEdit('stagiaires') && <Tooltip title="Modifier"><IconButton size="small" onClick={() => openEdit(s)} sx={{ color: BRAND.blue }}><Edit fontSize="small" /></IconButton></Tooltip>}
                {canDelete('stagiaires') && <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleteId(s.id)} sx={{ color: 'error.main' }}><DeleteOutlined fontSize="small" /></IconButton></Tooltip>}
              </Box></Td>
            </Tr>
          ))}
        </Table>
      </Paper>
      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Modifier le stagiaire' : 'Nouveau stagiaire'}
        footer={<><Button variant="outlined" onClick={() => setModal(false)}>Annuler</Button><Button variant="contained" onClick={handleSave} disabled={saving}>{editItem ? 'Enregistrer' : 'Créer'}</Button></>}>
        <Grid container spacing={2}>
          <Grid size={8}><FormGroup label="École / Établissement *" required><TextField size="small" value={form.ecole} onChange={e => setForm(x => ({ ...x, ecole: e.target.value }))} /></FormGroup></Grid>
          <Grid size={4}><FormGroup label="Niveau d'études *" required><TextField size="small" value={form.niveau} onChange={e => setForm(x => ({ ...x, niveau: e.target.value }))} placeholder="Licence 3, Master 1..." /></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Date de début *" required><TextField size="small" type="date" value={form.dateDebut} onChange={e => setForm(x => ({ ...x, dateDebut: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} /></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Date de fin *" required><TextField size="small" type="date" value={form.dateFin} onChange={e => setForm(x => ({ ...x, dateFin: e.target.value }))} slotProps={{ inputLabel: { shrink: true } }} /></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Rôle *" required><FormControl fullWidth size="small"><Select value={form.roleId} displayEmpty onChange={e => setForm(x => ({ ...x, roleId: e.target.value }))}><MenuItem value="" disabled>Choisir un rôle</MenuItem>{roles.map(r => <MenuItem key={r.id} value={r.id}>{r.nom}</MenuItem>)}</Select></FormControl></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Département"><FormControl fullWidth size="small"><Select value={form.departementId} displayEmpty onChange={e => setForm(x => ({ ...x, departementId: e.target.value }))}><MenuItem value="">Aucun département</MenuItem>{deps.map(d => <MenuItem key={d.id} value={d.id}>{d.nom}</MenuItem>)}</Select></FormControl></FormGroup></Grid>
        </Grid>
      </Modal>
      <ConfirmDialog open={!!deleteId} onCancel={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} />
    </AppLayout>
  );
}
