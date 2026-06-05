import { useEffect, useState } from 'react';
import {
  Box, Paper, Button, Grid, TextField, MenuItem,
  Select, FormControl, Chip, Typography, LinearProgress, Tooltip, IconButton,
} from '@mui/material';
import { Add, Edit, DeleteOutlined, WarningAmber } from '@mui/icons-material';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import SearchInput from '../component/SearchInput';
import ConfirmDialog from '../component/ConfirmDialog';
import Modal from '../ui/Modal';
import Table, { Tr, Td } from '../ui/Table';
import { FormGroup } from '../ui/FormGroup';
import Toasts from '../ui/Toast';
import { produitsApi, categoriesApi, fournisseursApi, agencesApi } from '../lib/api';
import { fmt } from '../lib/utils';
import { useToast } from '../lib/useToast';
import { usePermission } from '../lib/PermissionContext';
import { BRAND } from '../lib/theme';
import { stagger } from '../lib/animations';
import type { Produit, Categorie, Fournisseur, Agence } from '../lib/types';

// Types métier Xav-Design
const TYPES_PRODUIT = ['Polo','T-shirt','Chemise','Veste','Casquette','Sac','Banderole','Roll-up','Bâche','Affiches','Flyers','Cartes visite','Sérigraphie','Broderie','Impression numérique','Autre'];
const TECHNIQUES = ['Sérigraphie','Broderie','Impression numérique','Transfert thermique','Sublimation','Jet d\'encre','Offset','Autre'];
const TAILLES = ['XS','S','M','L','XL','XXL','3XL','Unique','60x90cm','80x120cm','100x150cm','200x100cm','Personnalisé'];

const empty = { type: '', format: '', grammage: '', prixUnitaire: '', quantiteStock: '', categorieId: '', fournisseurId: '', agenceId: '' };

export default function ProduitsPage() {
  const toast = useToast();
  const { canCreate, canEdit, canDelete } = usePermission();
  const [produits,     setProduits]     = useState<Produit[]>([]);
  const [categories,   setCategories]   = useState<Categorie[]>([]);
  const [fournisseurs, setFournisseurs] = useState<Fournisseur[]>([]);
  const [agences,      setAgences]      = useState<Agence[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState('');
  const [modal,        setModal]        = useState(false);
  const [editItem,     setEditItem]     = useState<Produit | null>(null);
  const [form,         setForm]         = useState(empty);
  const [saving,       setSaving]       = useState(false);
  const [deleteId,     setDeleteId]     = useState<number | null>(null);
  const [deleting,     setDeleting]     = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([produitsApi.list(), categoriesApi.list(), fournisseursApi.list(), agencesApi.list()])
      .then(([p, c, f, a]) => { setProduits(p); setCategories(c); setFournisseurs(f); setAgences(a); })
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openCreate = () => { setEditItem(null); setForm(empty); setModal(true); };
  const openEdit   = (p: Produit) => {
    setEditItem(p);
    setForm({ type: p.type, format: p.format ?? '', grammage: p.grammage ?? '', prixUnitaire: String(p.prixUnitaire), quantiteStock: String(p.quantiteStock), categorieId: String(p.categorieId ?? ''), fournisseurId: String(p.fournisseurId ?? ''), agenceId: String(p.agenceId ?? '') });
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.type || !form.prixUnitaire || form.quantiteStock === '') { toast.error('Champs obligatoires manquants'); return; }
    setSaving(true);
    try {
      const payload = { type: form.type, format: form.format || null, grammage: form.grammage || null, prixUnitaire: Number(form.prixUnitaire), quantiteStock: Number(form.quantiteStock), categorieId: form.categorieId ? Number(form.categorieId) : null, fournisseurId: form.fournisseurId ? Number(form.fournisseurId) : null, agenceId: form.agenceId ? Number(form.agenceId) : null };
      if (editItem) await produitsApi.update(editItem.id, payload);
      else          await produitsApi.create(payload);
      toast.success(editItem ? 'Produit mis à jour' : 'Produit créé'); setModal(false); load();
    } catch { toast.error('Erreur lors de la sauvegarde'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return; setDeleting(true);
    try { await produitsApi.delete(deleteId); toast.success('Produit supprimé'); setDeleteId(null); load(); }
    catch { toast.error('Erreur'); } finally { setDeleting(false); }
  };

  const stockColor = (q: number) => q <= 0 ? 'error' : q <= 5 ? 'warning' : 'success';
  const filtered = produits.filter(p => p.type.toLowerCase().includes(search.toLowerCase()) || (p.categorieLibelle ?? '').toLowerCase().includes(search.toLowerCase()));

  return (
    <AppLayout title="Produits & Prestations">
      <Toasts toasts={toast.toasts} />
      <PageHeader
        title="Produits & Prestations"
        subtitle={`${filtered.length} article(s) — Sérigraphie, Broderie, Impression, Confection`}
        action={canCreate('produits') ? <Button variant="contained" startIcon={<Add />} onClick={openCreate} sx={{ fontWeight: 800 }}>Nouveau produit</Button> : undefined}
      />

      <Paper>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <SearchInput value={search} onChange={setSearch} placeholder="Rechercher un produit, catégorie..." />
          <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
            <Chip label={`${produits.filter(p => p.quantiteStock <= 5).length} stock faible`} color="warning" size="small" icon={<WarningAmber />} sx={{ fontWeight: 700 }} />
          </Box>
        </Box>

        <Table
          headers={['Désignation','Format / Taille','Grammage / Matière','Prix Unitaire','Stock','Catégorie','Agence','Actions']}
          loading={loading} rowCount={filtered.length} empty="Aucun produit trouvé"
        >
          {filtered.map((p, i) => (
            <Tr key={p.id} sx={{ ...stagger(i, 20) }}>
              <Td>
                <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{p.type}</Typography>
                {p.fournisseurRaisonSociale && <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>F : {p.fournisseurRaisonSociale}</Typography>}
              </Td>
              <Td sx={{ color: 'text.secondary' }}>{p.format ?? '—'}</Td>
              <Td sx={{ color: 'text.secondary' }}>{p.grammage ?? '—'}</Td>
              <Td sx={{ fontWeight: 800, color: BRAND.blue, fontSize: 14 }}>{fmt.currency(p.prixUnitaire)}</Td>
              <Td>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label={`${p.quantiteStock} u.`} color={stockColor(p.quantiteStock)} size="small" sx={{ fontWeight: 700, minWidth: 55, justifyContent: 'center' }} />
                    {p.quantiteStock <= 5 && <WarningAmber sx={{ fontSize: 14, color: 'warning.main' }} />}
                  </Box>
                  <LinearProgress variant="determinate" value={Math.min(100, (p.quantiteStock / 100) * 100)} color={stockColor(p.quantiteStock)} sx={{ height: 4, borderRadius: 999 }} />
                </Box>
              </Td>
              <Td>{p.categorieLibelle ? <Chip label={p.categorieLibelle} size="small" variant="outlined" sx={{ fontSize: 11 }} /> : <Typography sx={{ color: 'text.disabled', fontSize: 12 }}>—</Typography>}</Td>
              <Td>{p.agenceNom ?? '—'}</Td>
              <Td>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  {canEdit('produits') && <Tooltip title="Modifier"><IconButton size="small" onClick={() => openEdit(p)} sx={{ color: BRAND.blue }}><Edit fontSize="small" /></IconButton></Tooltip>}
                  {canDelete('produits') && <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleteId(p.id)} sx={{ color: 'error.main' }}><DeleteOutlined fontSize="small" /></IconButton></Tooltip>}
                </Box>
              </Td>
            </Tr>
          ))}
        </Table>
      </Paper>

      <Modal
        open={modal} onClose={() => setModal(false)}
        title={editItem ? 'Modifier le produit / prestation' : 'Nouveau produit / prestation'}
        maxWidth="md"
        footer={
          <>
            <Button variant="outlined" onClick={() => setModal(false)}>Annuler</Button>
            <Button variant="contained" onClick={handleSave} disabled={saving}>{editItem ? 'Enregistrer' : 'Créer'}</Button>
          </>
        }
      >
        <Grid container spacing={2}>
          <Grid size={6}>
            <FormGroup label="Type de produit / prestation *" required>
              <FormControl fullWidth size="small">
                <Select value={form.type} displayEmpty onChange={e => setForm(x => ({ ...x, type: e.target.value }))}>
                  <MenuItem value="" disabled>Choisir un type</MenuItem>
                  {TYPES_PRODUIT.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
            </FormGroup>
          </Grid>
          <Grid size={6}>
            <FormGroup label="Technique / Format / Taille">
              <FormControl fullWidth size="small">
                <Select value={form.format} displayEmpty onChange={e => setForm(x => ({ ...x, format: e.target.value }))}>
                  <MenuItem value="">Choisir ou laisser vide</MenuItem>
                  {[...TECHNIQUES, ...TAILLES].map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
            </FormGroup>
          </Grid>
          <Grid size={6}>
            <FormGroup label="Grammage / Matière / Détails">
              <TextField size="small" value={form.grammage} onChange={e => setForm(x => ({ ...x, grammage: e.target.value }))} placeholder="Ex: 100% coton, 180g, Vinyle..." />
            </FormGroup>
          </Grid>
          <Grid size={3}>
            <FormGroup label="Prix unitaire (FCFA) *" required>
              <TextField size="small" type="number" value={form.prixUnitaire} onChange={e => setForm(x => ({ ...x, prixUnitaire: e.target.value }))} slotProps={{ htmlInput: { min: 0 } }} />
            </FormGroup>
          </Grid>
          <Grid size={3}>
            <FormGroup label="Quantité en stock *" required>
              <TextField size="small" type="number" value={form.quantiteStock} onChange={e => setForm(x => ({ ...x, quantiteStock: e.target.value }))} slotProps={{ htmlInput: { min: 0 } }} />
            </FormGroup>
          </Grid>
          <Grid size={4}>
            <FormGroup label="Catégorie">
              <FormControl fullWidth size="small">
                <Select value={form.categorieId} displayEmpty onChange={e => setForm(x => ({ ...x, categorieId: e.target.value }))}>
                  <MenuItem value="">Aucune catégorie</MenuItem>
                  {categories.map(c => <MenuItem key={c.id} value={c.id}>{c.libelle}</MenuItem>)}
                </Select>
              </FormControl>
            </FormGroup>
          </Grid>
          <Grid size={4}>
            <FormGroup label="Fournisseur">
              <FormControl fullWidth size="small">
                <Select value={form.fournisseurId} displayEmpty onChange={e => setForm(x => ({ ...x, fournisseurId: e.target.value }))}>
                  <MenuItem value="">Aucun fournisseur</MenuItem>
                  {fournisseurs.map(f => <MenuItem key={f.id} value={f.id}>{f.raisonSociale}</MenuItem>)}
                </Select>
              </FormControl>
            </FormGroup>
          </Grid>
          <Grid size={4}>
            <FormGroup label="Agence">
              <FormControl fullWidth size="small">
                <Select value={form.agenceId} displayEmpty onChange={e => setForm(x => ({ ...x, agenceId: e.target.value }))}>
                  <MenuItem value="">Toutes agences</MenuItem>
                  {agences.map(a => <MenuItem key={a.id} value={a.id}>{a.nom} — {a.ville}</MenuItem>)}
                </Select>
              </FormControl>
            </FormGroup>
          </Grid>
        </Grid>
      </Modal>

      <ConfirmDialog open={!!deleteId} onCancel={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} message="Supprimer définitivement ce produit/prestation ?" />
    </AppLayout>
  );
}
