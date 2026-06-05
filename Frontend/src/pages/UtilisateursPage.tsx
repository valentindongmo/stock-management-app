import { useEffect, useState } from 'react';
import { Box, Paper, Button, Grid, TextField, MenuItem, Select, FormControl, Chip, Tooltip, IconButton, Typography, Avatar } from '@mui/material';
import { Add, Edit, DeleteOutlined } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import ConfirmDialog from '../component/ConfirmDialog';
import Modal from '../ui/Modal';
import Table, { Tr, Td } from '../ui/Table';
import { FormGroup } from '../ui/FormGroup';
import Toasts from '../ui/Toast';
import { utilisateursApi, rolesApi } from '../lib/api';
import { useToast } from '../lib/useToast';
import { usePermission } from '../lib/PermissionContext';
import { BRAND } from '../lib/theme';
import { stagger } from '../lib/animations';
import type { Utilisateur, Role } from '../lib/types';

const empty = { nom: '', prenom: '', tel: '', email: '', password: '', roleId: '' };

export default function UtilisateursPage() {
  const toast = useToast();
  const { canCreate, canEdit, canDelete } = usePermission();
  const [items, setItems] = useState<Utilisateur[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState<Utilisateur | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => { setLoading(true); Promise.all([utilisateursApi.list(), rolesApi.list()]).then(([u, r]) => { setItems(u); setRoles(r); }).catch(() => toast.error('Erreur')).finally(() => setLoading(false)); };
  useEffect(load, []);

  const openCreate = () => { setEditItem(null); setForm(empty); setModal(true); };
  const openEdit = (u: Utilisateur) => { setEditItem(u); setForm({ nom: u.nom, prenom: u.prenom, tel: u.tel ?? '', email: u.email, password: '', roleId: '' }); setModal(true); };

  const handleSave = async () => {
    if (!form.nom || !form.prenom || !form.email || (!editItem && !form.password)) { toast.error('Champs obligatoires manquants'); return; }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = { nom: form.nom, prenom: form.prenom, tel: form.tel || null, email: form.email };
      if (form.password) payload.password = form.password;
      if (form.roleId)   payload.roleId   = Number(form.roleId);
      if (editItem) await utilisateursApi.update(editItem.id, payload);
      else          await utilisateursApi.create(payload);
      toast.success(editItem ? 'Utilisateur mis à jour' : 'Utilisateur créé'); setModal(false); load();
    } catch { toast.error('Erreur'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return; setDeleting(true);
    try { await utilisateursApi.delete(deleteId); toast.success('Supprimé'); setDeleteId(null); load(); }
    catch { toast.error('Erreur'); } finally { setDeleting(false); }
  };

  return (
    <AppLayout title="Utilisateurs">
      <Toasts toasts={toast.toasts} />
      <PageHeader title="Utilisateurs" subtitle={`${items.length} utilisateur(s) enregistré(s)`} action={canCreate('utilisateurs') ? <Button variant="contained" startIcon={<Add />} onClick={openCreate} sx={{ fontWeight: 800 }}>Nouvel utilisateur</Button> : undefined} />
      <Paper>
        <Table headers={['Utilisateur','Email','Téléphone','Rôle / Accès','Actions']} loading={loading} rowCount={items.length} empty="Aucun utilisateur">
          {items.map((u, i) => (
            <Tr key={u.id} sx={{ ...stagger(i, 20) }}>
              <Td>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ width: 34, height: 34, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`, fontSize: 13, fontWeight: 800 }}>
                    {u.nom[0].toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography sx={{ fontWeight: 700, fontSize: 13.5 }}>{u.nom} {u.prenom}</Typography>
                  </Box>
                </Box>
              </Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13 }}>{u.email}</Td>
              <Td sx={{ fontSize: 13 }}>{u.tel ?? '—'}</Td>
              <Td><Chip label={u.roleNom} size="small" sx={{ fontWeight: 700, background: alpha(BRAND.purple, .12), color: BRAND.purple }} /></Td>
              <Td><Box sx={{ display: 'flex', gap: 0.5 }}>
                {canEdit('utilisateurs') && <Tooltip title="Modifier"><IconButton size="small" onClick={() => openEdit(u)} sx={{ color: BRAND.blue }}><Edit fontSize="small" /></IconButton></Tooltip>}
                {canDelete('utilisateurs') && <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleteId(u.id)} sx={{ color: 'error.main' }}><DeleteOutlined fontSize="small" /></IconButton></Tooltip>}
              </Box></Td>
            </Tr>
          ))}
        </Table>
      </Paper>
      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? "Modifier l'utilisateur" : 'Nouvel utilisateur'}
        footer={<><Button variant="outlined" onClick={() => setModal(false)}>Annuler</Button><Button variant="contained" onClick={handleSave} disabled={saving}>{editItem ? 'Enregistrer' : 'Créer'}</Button></>}>
        <Grid container spacing={2}>
          <Grid size={6}><FormGroup label="Nom *" required><TextField size="small" value={form.nom} onChange={e => setForm(x => ({ ...x, nom: e.target.value }))} /></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Prénom *" required><TextField size="small" value={form.prenom} onChange={e => setForm(x => ({ ...x, prenom: e.target.value }))} /></FormGroup></Grid>
          <Grid size={12}><FormGroup label="Email *" required><TextField size="small" type="email" value={form.email} onChange={e => setForm(x => ({ ...x, email: e.target.value }))} /></FormGroup></Grid>
          <Grid size={6}><FormGroup label="Téléphone"><TextField size="small" value={form.tel} onChange={e => setForm(x => ({ ...x, tel: e.target.value }))} /></FormGroup></Grid>
          <Grid size={6}><FormGroup label={editItem ? 'Nouveau mot de passe' : 'Mot de passe *'} required={!editItem}><TextField size="small" type="password" value={form.password} onChange={e => setForm(x => ({ ...x, password: e.target.value }))} placeholder={editItem ? 'Laisser vide = inchangé' : ''} /></FormGroup></Grid>
          <Grid size={12}><FormGroup label="Rôle / Niveau d'accès"><FormControl fullWidth size="small"><Select value={form.roleId} displayEmpty onChange={e => setForm(x => ({ ...x, roleId: e.target.value }))}><MenuItem value="">Rôle par défaut</MenuItem>{roles.map(r => <MenuItem key={r.id} value={r.id}>{r.nom}</MenuItem>)}</Select></FormControl></FormGroup></Grid>
        </Grid>
      </Modal>
      <ConfirmDialog open={!!deleteId} onCancel={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} />
    </AppLayout>
  );
}
