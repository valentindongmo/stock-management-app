import { useEffect, useState } from 'react';
import { Box, Paper, Button, Grid, TextField, MenuItem, Select, FormControl, Chip, Tooltip, IconButton, Typography } from '@mui/material';
import { Add, Edit, DeleteOutlined } from '@mui/icons-material';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import SearchInput from '../component/SearchInput';
import ConfirmDialog from '../component/ConfirmDialog';
import Modal from '../ui/Modal';
import Table, { Tr, Td } from '../ui/Table';
import { FormGroup } from '../ui/FormGroup';
import Toasts from '../ui/Toast';
import { clientsApi } from '../lib/api';
import { useToast } from '../lib/useToast';
import { usePermission } from '../lib/PermissionContext';
import { BRAND } from '../lib/theme';
import { stagger } from '../lib/animations';
import type { Client } from '../lib/types';

const TYPES_CLIENT = ['Particulier','Entreprise','Administration','Association','École','ONG'];
const empty = { nom: '', type: '', adresse: '', tel: '', email: '' };

export default function ClientsPage() {
  const toast = useToast();
  const { canCreate, canEdit, canDelete } = usePermission();
  const [items, setItems] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState<Client | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => { setLoading(true); clientsApi.list().then(setItems).catch(() => toast.error('Erreur')).finally(() => setLoading(false)); };
  useEffect(load, []);

  const openCreate = () => { setEditItem(null); setForm(empty); setModal(true); };
  const openEdit = (c: Client) => { setEditItem(c); setForm({ nom: c.nom, type: c.type ?? '', adresse: c.adresse ?? '', tel: c.tel ?? '', email: c.email ?? '' }); setModal(true); };

  const handleSave = async () => {
    if (!form.nom) { toast.error('Le nom est obligatoire'); return; }
    setSaving(true);
    try {
      if (editItem) await clientsApi.update(editItem.id, form);
      else          await clientsApi.create(form);
      toast.success(editItem ? 'Client mis à jour' : 'Client créé'); setModal(false); load();
    } catch { toast.error('Erreur lors de la sauvegarde'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return; setDeleting(true);
    try { await clientsApi.delete(deleteId); toast.success('Client supprimé'); setDeleteId(null); load(); }
    catch { toast.error('Erreur'); } finally { setDeleting(false); }
  };

  const filtered = items.filter(c => c.nom.toLowerCase().includes(search.toLowerCase()));

  return (
    <AppLayout title="Clients">
      <Toasts toasts={toast.toasts} />
      <PageHeader title="Clients" subtitle={`${filtered.length} client(s)`} action={canCreate('clients') ? <Button variant="contained" startIcon={<Add />} onClick={openCreate} sx={{ fontWeight: 800 }}>Nouveau client</Button> : undefined} />
      <Paper>
        <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <SearchInput value={search} onChange={setSearch} placeholder="Rechercher un client..." />
        </Box>
        <Table headers={['Nom / Raison sociale','Type','Adresse','Téléphone','Email','Actions']} loading={loading} rowCount={filtered.length} empty="Aucun client">
          {filtered.map((c, i) => (
            <Tr key={c.id} sx={{ ...stagger(i, 20) }}>
              <Td><Typography sx={{ fontWeight: 700 }}>{c.nom}</Typography></Td>
              <Td>{c.type ? <Chip label={c.type} size="small" variant="outlined" sx={{ fontSize: 11 }} /> : '—'}</Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13 }}>{c.adresse ?? '—'}</Td>
              <Td sx={{ fontSize: 13 }}>{c.tel ?? '—'}</Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13 }}>{c.email ?? '—'}</Td>
              <Td>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  {canEdit('clients') && <Tooltip title="Modifier"><IconButton size="small" onClick={() => openEdit(c)} sx={{ color: BRAND.blue }}><Edit fontSize="small" /></IconButton></Tooltip>}
                  {canDelete('clients') && <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleteId(c.id)} sx={{ color: 'error.main' }}><DeleteOutlined fontSize="small" /></IconButton></Tooltip>}
                </Box>
              </Td>
            </Tr>
          ))}
        </Table>
      </Paper>
      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Modifier le client' : 'Nouveau client'}
        footer={<><Button variant="outlined" onClick={() => setModal(false)}>Annuler</Button><Button variant="contained" onClick={handleSave} disabled={saving}>{editItem ? 'Enregistrer' : 'Créer'}</Button></>}>
        <Grid container spacing={2}>
          <Grid size={8}><FormGroup label="Nom / Raison sociale *" required><TextField size="small" value={form.nom} onChange={e => setForm(x => ({ ...x, nom: e.target.value }))} /></FormGroup></Grid>
          <Grid size={4}><FormGroup label="Type de client"><FormControl fullWidth size="small"><Select value={form.type} displayEmpty onChange={e => setForm(x => ({ ...x, type: e.target.value }))}><MenuItem value="">—</MenuItem>{TYPES_CLIENT.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}</Select></FormControl></FormGroup></Grid>
          <Grid size={12}><FormGroup label="Adresse"><TextField size="small" value={form.adresse} onChange={e => setForm(x => ({ ...x, adresse: e.target.value }))} /></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Téléphone"><TextField size="small" value={form.tel} onChange={e => setForm(x => ({ ...x, tel: e.target.value }))} /></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Email"><TextField size="small" type="email" value={form.email} onChange={e => setForm(x => ({ ...x, email: e.target.value }))} /></FormGroup></Grid>
        </Grid>
      </Modal>
      <ConfirmDialog open={!!deleteId} onCancel={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} />
    </AppLayout>
  );
}
