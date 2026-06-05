import { useEffect, useState } from 'react';
import { Box, Paper, Button, Grid, TextField, Tooltip, IconButton, Typography, Chip } from '@mui/material';
import { Add, Edit, DeleteOutlined, LocationOn } from '@mui/icons-material';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import ConfirmDialog from '../component/ConfirmDialog';
import Modal from '../ui/Modal';
import Table, { Tr, Td } from '../ui/Table';
import { FormGroup } from '../ui/FormGroup';
import Toasts from '../ui/Toast';
import { agencesApi } from '../lib/api';
import { useToast } from '../lib/useToast';
import { usePermission } from '../lib/PermissionContext';
import { BRAND } from '../lib/theme';
import { stagger } from '../lib/animations';
import type { Agence } from '../lib/types';

const empty = { nom: '', adresse: '', ville: '' };

export default function AgencesPage() {
  const toast = useToast();
  const { canCreate, canEdit, canDelete } = usePermission();
  const [items, setItems] = useState<Agence[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState<Agence | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => { setLoading(true); agencesApi.list().then(setItems).catch(() => toast.error('Erreur')).finally(() => setLoading(false)); };
  useEffect(load, []);
  const openCreate = () => { setEditItem(null); setForm(empty); setModal(true); };
  const openEdit = (a: Agence) => { setEditItem(a); setForm({ nom: a.nom, adresse: a.adresse, ville: a.ville }); setModal(true); };

  const handleSave = async () => {
    if (!form.nom || !form.adresse || !form.ville) { toast.error('Tous les champs sont obligatoires'); return; }
    setSaving(true);
    try {
      if (editItem) await agencesApi.update(editItem.id, form);
      else          await agencesApi.create(form);
      toast.success(editItem ? 'Agence mise à jour' : 'Agence créée'); setModal(false); load();
    } catch { toast.error('Erreur'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return; setDeleting(true);
    try { await agencesApi.delete(deleteId); toast.success('Supprimé'); setDeleteId(null); load(); }
    catch { toast.error('Erreur'); } finally { setDeleting(false); }
  };

  return (
    <AppLayout title="Agences">
      <Toasts toasts={toast.toasts} />
      <PageHeader title="Agences Xav-Design" subtitle={`${items.length} agence(s)`} action={canCreate('agences') ? <Button variant="contained" startIcon={<Add />} onClick={openCreate} sx={{ fontWeight: 800 }}>Nouvelle agence</Button> : undefined} />
      <Paper>
        <Table headers={['Nom de l\'agence','Adresse','Ville','Actions']} loading={loading} rowCount={items.length} empty="Aucune agence">
          {items.map((a, i) => (
            <Tr key={a.id} sx={{ ...stagger(i, 20) }}>
              <Td><Typography sx={{ fontWeight: 700 }}>{a.nom}</Typography></Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13 }}>{a.adresse}</Td>
              <Td><Chip icon={<LocationOn sx={{ fontSize: '14px !important' }} />} label={a.ville} size="small" color="secondary" sx={{ fontWeight: 700 }} /></Td>
              <Td><Box sx={{ display: 'flex', gap: 0.5 }}>
                {canEdit('agences') && <Tooltip title="Modifier"><IconButton size="small" onClick={() => openEdit(a)} sx={{ color: BRAND.blue }}><Edit fontSize="small" /></IconButton></Tooltip>}
                {canDelete('agences') && <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleteId(a.id)} sx={{ color: 'error.main' }}><DeleteOutlined fontSize="small" /></IconButton></Tooltip>}
              </Box></Td>
            </Tr>
          ))}
        </Table>
      </Paper>
      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? "Modifier l'agence" : 'Nouvelle agence'}
        footer={<><Button variant="outlined" onClick={() => setModal(false)}>Annuler</Button><Button variant="contained" onClick={handleSave} disabled={saving}>{editItem ? 'Enregistrer' : 'Créer'}</Button></>}>
        <Grid container spacing={2}>
          <Grid size={12}><FormGroup label="Nom de l'agence *" required><TextField size="small" value={form.nom} onChange={e => setForm(x => ({ ...x, nom: e.target.value }))} /></FormGroup></Grid>
          <Grid size={8}><FormGroup label="Adresse *" required><TextField size="small" value={form.adresse} onChange={e => setForm(x => ({ ...x, adresse: e.target.value }))} /></FormGroup></Grid>
          <Grid size={4}><FormGroup label="Ville *" required><TextField size="small" value={form.ville} onChange={e => setForm(x => ({ ...x, ville: e.target.value }))} /></FormGroup></Grid>
        </Grid>
      </Modal>
      <ConfirmDialog open={!!deleteId} onCancel={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} />
    </AppLayout>
  );
}
