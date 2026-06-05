import { useEffect, useState } from 'react';
import { Box, Paper, Button, Grid, TextField, Tooltip, IconButton, Typography } from '@mui/material';
import { Add, Edit, DeleteOutlined } from '@mui/icons-material';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import SearchInput from '../component/SearchInput';
import ConfirmDialog from '../component/ConfirmDialog';
import Modal from '../ui/Modal';
import Table, { Tr, Td } from '../ui/Table';
import { FormGroup } from '../ui/FormGroup';
import Toasts from '../ui/Toast';
import { fournisseursApi } from '../lib/api';
import { useToast } from '../lib/useToast';
import { usePermission } from '../lib/PermissionContext';
import { BRAND } from '../lib/theme';
import { stagger } from '../lib/animations';
import type { Fournisseur } from '../lib/types';

const empty = { raisonSociale: '', contact: '', adresse: '' };

export default function FournisseursPage() {
  const toast = useToast();
  const { canCreate, canEdit, canDelete } = usePermission();
  const [items, setItems] = useState<Fournisseur[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState<Fournisseur | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => { setLoading(true); fournisseursApi.list().then(setItems).catch(() => toast.error('Erreur')).finally(() => setLoading(false)); };
  useEffect(load, []);

  const openCreate = () => { setEditItem(null); setForm(empty); setModal(true); };
  const openEdit = (f: Fournisseur) => { setEditItem(f); setForm({ raisonSociale: f.raisonSociale, contact: f.contact, adresse: f.adresse }); setModal(true); };

  const handleSave = async () => {
    if (!form.raisonSociale || !form.contact || !form.adresse) { toast.error('Tous les champs sont obligatoires'); return; }
    setSaving(true);
    try {
      if (editItem) await fournisseursApi.update(editItem.id, form);
      else          await fournisseursApi.create(form);
      toast.success(editItem ? 'Fournisseur mis à jour' : 'Fournisseur créé'); setModal(false); load();
    } catch { toast.error('Erreur'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return; setDeleting(true);
    try { await fournisseursApi.delete(deleteId); toast.success('Supprimé'); setDeleteId(null); load(); }
    catch { toast.error('Erreur'); } finally { setDeleting(false); }
  };

  const filtered = items.filter(f => f.raisonSociale.toLowerCase().includes(search.toLowerCase()));

  return (
    <AppLayout title="Fournisseurs">
      <Toasts toasts={toast.toasts} />
      <PageHeader title="Fournisseurs" subtitle={`${filtered.length} fournisseur(s)`} action={canCreate('fournisseurs') ? <Button variant="contained" startIcon={<Add />} onClick={openCreate} sx={{ fontWeight: 800 }}>Nouveau fournisseur</Button> : undefined} />
      <Paper>
        <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}><SearchInput value={search} onChange={setSearch} placeholder="Rechercher un fournisseur..." /></Box>
        <Table headers={['Raison sociale','Contact','Adresse','Actions']} loading={loading} rowCount={filtered.length} empty="Aucun fournisseur">
          {filtered.map((f, i) => (
            <Tr key={f.id} sx={{ ...stagger(i, 20) }}>
              <Td><Typography sx={{ fontWeight: 700 }}>{f.raisonSociale}</Typography></Td>
              <Td sx={{ fontSize: 13 }}>{f.contact}</Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13 }}>{f.adresse}</Td>
              <Td><Box sx={{ display: 'flex', gap: 0.5 }}>
                {canEdit('fournisseurs') && <Tooltip title="Modifier"><IconButton size="small" onClick={() => openEdit(f)} sx={{ color: BRAND.blue }}><Edit fontSize="small" /></IconButton></Tooltip>}
                {canDelete('fournisseurs') && <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleteId(f.id)} sx={{ color: 'error.main' }}><DeleteOutlined fontSize="small" /></IconButton></Tooltip>}
              </Box></Td>
            </Tr>
          ))}
        </Table>
      </Paper>
      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Modifier le fournisseur' : 'Nouveau fournisseur'}
        footer={<><Button variant="outlined" onClick={() => setModal(false)}>Annuler</Button><Button variant="contained" onClick={handleSave} disabled={saving}>{editItem ? 'Enregistrer' : 'Créer'}</Button></>}>
        <Grid container spacing={2}>
          <Grid size={12}><FormGroup label="Raison sociale *" required><TextField size="small" value={form.raisonSociale} onChange={e => setForm(x => ({ ...x, raisonSociale: e.target.value }))} /></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Contact (tél/email) *" required><TextField size="small" value={form.contact} onChange={e => setForm(x => ({ ...x, contact: e.target.value }))} /></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Adresse *" required><TextField size="small" value={form.adresse} onChange={e => setForm(x => ({ ...x, adresse: e.target.value }))} /></FormGroup></Grid>
        </Grid>
      </Modal>
      <ConfirmDialog open={!!deleteId} onCancel={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} />
    </AppLayout>
  );
}
