import { useEffect, useState } from 'react';
import { Box, Paper, Button, Grid, TextField, Chip, Tooltip, IconButton, Typography } from '@mui/material';
import { Add, Edit, DeleteOutlined, Business, People } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import ConfirmDialog from '../component/ConfirmDialog';
import Modal from '../ui/Modal';
import Table, { Tr, Td } from '../ui/Table';
import { FormGroup } from '../ui/FormGroup';
import Toasts from '../ui/Toast';
import { departementsApi } from '../lib/api';
import { useToast } from '../lib/useToast';
import { usePermission } from '../lib/PermissionContext';
import { BRAND } from '../lib/theme';
import { stagger } from '../lib/animations';
import type { Departement } from '../lib/types';

const empty = { nom: '', description: '' };

export default function DepartementsPage() {
  const toast = useToast();
  const { canCreate, canEdit, canDelete } = usePermission();
  const [items,    setItems]    = useState<Departement[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(false);
  const [editItem, setEditItem] = useState<Departement | null>(null);
  const [form,     setForm]     = useState(empty);
  const [saving,   setSaving]   = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    departementsApi.list()
      .then(setItems)
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openCreate = () => { setEditItem(null); setForm(empty); setModal(true); };
  const openEdit   = (d: Departement) => { setEditItem(d); setForm({ nom: d.nom, description: d.description ?? '' }); setModal(true); };

  const handleSave = async () => {
    if (!form.nom.trim()) { toast.error('Le nom du département est obligatoire'); return; }
    setSaving(true);
    try {
      if (editItem) await departementsApi.update(editItem.id, form);
      else          await departementsApi.create(form);
      toast.success(editItem ? 'Département mis à jour' : 'Département créé');
      setModal(false); load();
    } catch { toast.error('Erreur lors de l\'enregistrement'); }
    finally  { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try { await departementsApi.delete(deleteId); toast.success('Département supprimé'); setDeleteId(null); load(); }
    catch { toast.error('Erreur lors de la suppression'); }
    finally { setDeleting(false); }
  };

  return (
    <AppLayout title="Départements">
      <Toasts toasts={toast.toasts} />
      <PageHeader
        title="Départements"
        subtitle={`${items.length} département(s) enregistré(s)`}
        action={canCreate('departements') ? <Button variant="contained" startIcon={<Add />} onClick={openCreate} sx={{ fontWeight: 800 }}>Nouveau département</Button> : undefined}
      />

      {/* Cards résumé */}
      {items.length > 0 && (
        <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          {items.map((d, i) => (
            <Box key={d.id} sx={{
              flex: '1 1 200px', maxWidth: 260, p: 2.5, borderRadius: 3,
              background: i % 2 === 0
                ? `linear-gradient(135deg, ${alpha(BRAND.purple,.08)}, ${alpha(BRAND.blue,.05)})`
                : `linear-gradient(135deg, ${alpha(BRAND.blue,.08)}, ${alpha(BRAND.purple,.05)})`,
              border: `1px solid ${alpha(BRAND.purple,.12)}`,
              ...stagger(i, 40),
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <Box sx={{ width: 36, height: 36, borderRadius: 2, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Business sx={{ color: '#fff', fontSize: 18 }} />
                </Box>
                <Typography sx={{ fontWeight: 800, fontSize: 14, color: 'text.primary' }}>{d.nom}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <People sx={{ fontSize: 14, color: 'text.secondary' }} />
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{d.nbStagiaires} stagiaire(s)</Typography>
              </Box>
              {d.description && (
                <Typography sx={{ fontSize: 11.5, color: 'text.secondary', mt: 0.75, fontStyle: 'italic' }}>
                  {d.description}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      )}

      {/* Table */}
      <Paper>
        <Table
          headers={['Département', 'Description', 'Stagiaires', 'Actions']}
          loading={loading} rowCount={items.length} empty="Aucun département créé"
        >
          {items.map((d, i) => (
            <Tr key={d.id} sx={{ ...stagger(i, 20) }}>
              <Td>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ width: 32, height: 32, borderRadius: 1.5, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Typography sx={{ color: '#fff', fontSize: 12, fontWeight: 900 }}>{d.nom[0]?.toUpperCase()}</Typography>
                  </Box>
                  <Typography sx={{ fontWeight: 700, fontSize: 13.5 }}>{d.nom}</Typography>
                </Box>
              </Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13, fontStyle: d.description ? 'normal' : 'italic' }}>
                {d.description || 'Aucune description'}
              </Td>
              <Td>
                <Chip label={`${d.nbStagiaires} stagiaire(s)`} size="small"
                  color={d.nbStagiaires > 0 ? 'primary' : 'default'}
                  sx={{ fontWeight: 700, fontSize: 11 }}
                />
              </Td>
              <Td>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  {canEdit('departements') && <Tooltip title="Modifier"><IconButton size="small" onClick={() => openEdit(d)} sx={{ color: BRAND.blue }}><Edit fontSize="small" /></IconButton></Tooltip>}
                  {canDelete('departements') && <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleteId(d.id)} sx={{ color: 'error.main' }}><DeleteOutlined fontSize="small" /></IconButton></Tooltip>}
                </Box>
              </Td>
            </Tr>
          ))}
        </Table>
      </Paper>

      {/* Modal création / édition */}
      <Modal
        open={modal} onClose={() => setModal(false)}
        title={editItem ? 'Modifier le département' : 'Nouveau département'}
        footer={
          <>
            <Button variant="outlined" onClick={() => setModal(false)}>Annuler</Button>
            <Button variant="contained" onClick={handleSave} disabled={saving}>
              {saving ? 'Enregistrement...' : editItem ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <Grid container spacing={2}>
          <Grid size={12}>
            <FormGroup label="Nom du département *" required>
              <TextField
                size="small" fullWidth value={form.nom}
                onChange={e => setForm(x => ({ ...x, nom: e.target.value }))}
                placeholder="Ex: Informatique, Comptabilité, Marketing..."
              />
            </FormGroup>
          </Grid>
          <Grid size={12}>
            <FormGroup label="Description">
              <TextField
                size="small" fullWidth multiline rows={3} value={form.description}
                onChange={e => setForm(x => ({ ...x, description: e.target.value }))}
                placeholder="Description optionnelle du département..."
              />
            </FormGroup>
          </Grid>
        </Grid>
      </Modal>

      <ConfirmDialog
        open={!!deleteId} onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete} loading={deleting}
        message="Supprimer ce département ? Les stagiaires associés perdront leur département."
      />
    </AppLayout>
  );
}
