import { useEffect, useState } from 'react';
import { Box, Paper, Button, Grid, TextField, Tooltip, IconButton, Typography, Chip } from '@mui/material';
import { Add, Edit, DeleteOutlined } from '@mui/icons-material';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import ConfirmDialog from '../component/ConfirmDialog';
import Modal from '../ui/Modal';
import Table, { Tr, Td } from '../ui/Table';
import { FormGroup } from '../ui/FormGroup';
import Toasts from '../ui/Toast';
import { categoriesApi } from '../lib/api';
import { useToast } from '../lib/useToast';
import { usePermission } from '../lib/PermissionContext';
import { BRAND } from '../lib/theme';
import { stagger } from '../lib/animations';
import type { Categorie } from '../lib/types';

export default function CategoriesPage() {
  const toast = useToast();
  const { canCreate, canEdit, canDelete } = usePermission();
  const [items, setItems] = useState<Categorie[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState<Categorie | null>(null);
  const [form, setForm] = useState({ libelle: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => { setLoading(true); categoriesApi.list().then(setItems).catch(() => toast.error('Erreur')).finally(() => setLoading(false)); };
  useEffect(load, []);

  const openCreate = () => { setEditItem(null); setForm({ libelle: '', description: '' }); setModal(true); };
  const openEdit = (c: Categorie) => { setEditItem(c); setForm({ libelle: c.libelle, description: c.description ?? '' }); setModal(true); };

  const handleSave = async () => {
    if (!form.libelle) { toast.error('Le libellé est obligatoire'); return; }
    setSaving(true);
    try {
      if (editItem) await categoriesApi.update(editItem.id, form);
      else          await categoriesApi.create(form);
      toast.success(editItem ? 'Catégorie mise à jour' : 'Catégorie créée'); setModal(false); load();
    } catch { toast.error('Erreur'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return; setDeleting(true);
    try { await categoriesApi.delete(deleteId); toast.success('Supprimé'); setDeleteId(null); load(); }
    catch { toast.error('Erreur'); } finally { setDeleting(false); }
  };

  return (
    <AppLayout title="Catégories">
      <Toasts toasts={toast.toasts} />
      <PageHeader title="Catégories de produits" subtitle={`${items.length} catégorie(s)`} action={canCreate('categories') ? <Button variant="contained" startIcon={<Add />} onClick={openCreate} sx={{ fontWeight: 800 }}>Nouvelle catégorie</Button> : undefined} />
      <Paper>
        <Table headers={['Libellé','Description','Actions']} loading={loading} rowCount={items.length} empty="Aucune catégorie">
          {items.map((c, i) => (
            <Tr key={c.id} sx={{ ...stagger(i, 20) }}>
              <Td><Chip label={c.libelle} sx={{ fontWeight: 700, background: `linear-gradient(135deg, ${BRAND.purple}22, ${BRAND.blue}22)`, color: BRAND.navy }} /></Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13, maxWidth: 400 }}><Typography sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }}>{c.description ?? '—'}</Typography></Td>
              <Td><Box sx={{ display: 'flex', gap: 0.5 }}>
                {canEdit('categories') && <Tooltip title="Modifier"><IconButton size="small" onClick={() => openEdit(c)} sx={{ color: BRAND.blue }}><Edit fontSize="small" /></IconButton></Tooltip>}
                {canDelete('categories') && <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleteId(c.id)} sx={{ color: 'error.main' }}><DeleteOutlined fontSize="small" /></IconButton></Tooltip>}
              </Box></Td>
            </Tr>
          ))}
        </Table>
      </Paper>
      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
        footer={<><Button variant="outlined" onClick={() => setModal(false)}>Annuler</Button><Button variant="contained" onClick={handleSave} disabled={saving}>{editItem ? 'Enregistrer' : 'Créer'}</Button></>}>
        <Grid container spacing={2}>
          <Grid size={12}><FormGroup label="Libellé *" required><TextField size="small" value={form.libelle} onChange={e => setForm(x => ({ ...x, libelle: e.target.value }))} /></FormGroup></Grid>
          <Grid size={12}><FormGroup label="Description"><TextField size="small" multiline rows={3} value={form.description} onChange={e => setForm(x => ({ ...x, description: e.target.value }))} /></FormGroup></Grid>
        </Grid>
      </Modal>
      <ConfirmDialog open={!!deleteId} onCancel={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} />
    </AppLayout>
  );
}
