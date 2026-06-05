import { useEffect, useState } from 'react';
import { Box, Paper, Button, Grid, TextField, MenuItem, Select, FormControl, Chip, Typography } from '@mui/material';
import { Add, TrendingUp, TrendingDown } from '@mui/icons-material';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import Modal from '../ui/Modal';
import Table, { Tr, Td } from '../ui/Table';
import { FormGroup } from '../ui/FormGroup';
import Toasts from '../ui/Toast';
import { mouvementsApi, produitsApi } from '../lib/api';
import { fmt } from '../lib/utils';
import { useToast } from '../lib/useToast';
import { usePermission } from '../lib/PermissionContext';
import { stagger } from '../lib/animations';
import type { MouvementStock, Produit } from '../lib/types';

export default function MouvementsStockPage() {
  const toast = useToast();
  const { canCreate } = usePermission();
  const [items, setItems] = useState<MouvementStock[]>([]);
  const [produits, setProduits] = useState<Produit[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ type: 'ENTREE', quantite: '', motif: '', produitId: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([mouvementsApi.list(), produitsApi.list()])
      .then(([m, p]) => { setItems(m); setProduits(p); })
      .catch(() => toast.error('Erreur'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSave = async () => {
    if (!form.produitId || !form.quantite) { toast.error('Champs obligatoires manquants'); return; }
    setSaving(true);
    try {
      await mouvementsApi.create({ type: form.type, quantite: Number(form.quantite), motif: form.motif || null, produitId: Number(form.produitId) });
      toast.success('Mouvement enregistré'); setModal(false); setForm({ type: 'ENTREE', quantite: '', motif: '', produitId: '' }); load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? 'Erreur lors de l\'enregistrement');
    } finally { setSaving(false); }
  };

  const filtered = filter ? items.filter(m => m.type === filter) : items;

  return (
    <AppLayout title="Mouvements de Stock">
      <Toasts toasts={toast.toasts} />
      <PageHeader title="Mouvements de Stock" subtitle={`${filtered.length} mouvement(s)`} action={canCreate('mouvements-stock') ? <Button variant="contained" startIcon={<Add />} onClick={() => setModal(true)} sx={{ fontWeight: 800 }}>Nouveau mouvement</Button> : undefined} />

      <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5 }}>
        {[{ val: '', label: 'Tous', count: items.length }, { val: 'ENTREE', label: 'Entrées', count: items.filter(m => m.type === 'ENTREE').length }, { val: 'SORTIE', label: 'Sorties', count: items.filter(m => m.type === 'SORTIE').length }].map(b => (
          <Chip key={b.val} label={`${b.label} (${b.count})`} onClick={() => setFilter(b.val)} variant={filter === b.val ? 'filled' : 'outlined'} color={b.val === 'ENTREE' ? 'success' : b.val === 'SORTIE' ? 'error' : 'primary'} sx={{ fontWeight: 700, cursor: 'pointer' }} />
        ))}
      </Box>

      <Paper>
        <Table headers={['Date','Type','Produit / Prestation','Quantité','Motif']} loading={loading} rowCount={filtered.length} empty="Aucun mouvement">
          {filtered.map((m, i) => (
            <Tr key={m.id} sx={{ ...stagger(i, 20) }}>
              <Td sx={{ color: 'text.secondary', fontSize: 13 }}>{fmt.date(m.date)}</Td>
              <Td>
                <Chip
                  icon={m.type === 'ENTREE' ? <TrendingUp sx={{ fontSize: '16px !important' }} /> : <TrendingDown sx={{ fontSize: '16px !important' }} />}
                  label={m.type === 'ENTREE' ? 'Entrée' : 'Sortie'}
                  color={m.type === 'ENTREE' ? 'success' : 'error'} size="small" sx={{ fontWeight: 700 }}
                />
              </Td>
              <Td sx={{ fontWeight: 700 }}>{m.produitType}</Td>
              <Td>
                <Typography sx={{ fontWeight: 800, color: m.type === 'ENTREE' ? 'success.main' : 'error.main', fontSize: 15 }}>
                  {m.type === 'ENTREE' ? '+' : '-'}{m.quantite}
                </Typography>
              </Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13 }}>{m.motif ?? '—'}</Td>
            </Tr>
          ))}
        </Table>
      </Paper>

      <Modal open={modal} onClose={() => setModal(false)} title="Enregistrer un mouvement de stock"
        footer={<><Button variant="outlined" onClick={() => setModal(false)}>Annuler</Button><Button variant="contained" onClick={handleSave} disabled={saving}>Enregistrer</Button></>}>
        <Grid container spacing={2}>
          <Grid size={6}>
            <FormGroup label="Type de mouvement *" required>
              <FormControl fullWidth size="small">
                <Select value={form.type} onChange={e => setForm(x => ({ ...x, type: e.target.value }))}>
                  <MenuItem value="ENTREE">📦 Entrée en stock</MenuItem>
                  <MenuItem value="SORTIE">📤 Sortie de stock</MenuItem>
                </Select>
              </FormControl>
            </FormGroup>
          </Grid>
          <Grid size={6}><FormGroup label="Quantité *" required><TextField size="small" type="number" slotProps={{ htmlInput: { min: 1 } }} value={form.quantite} onChange={e => setForm(x => ({ ...x, quantite: e.target.value }))} /></FormGroup></Grid>
          <Grid size={12}>
            <FormGroup label="Produit / Prestation *" required>
              <FormControl fullWidth size="small">
                <Select value={form.produitId} displayEmpty onChange={e => setForm(x => ({ ...x, produitId: e.target.value }))}>
                  <MenuItem value="" disabled>Choisir un produit</MenuItem>
                  {produits.map(p => <MenuItem key={p.id} value={String(p.id)}><Box><Typography sx={{ fontSize: 13, fontWeight: 700 }}>{p.type}</Typography><Typography sx={{ fontSize: 11, color: 'text.secondary' }}>Stock actuel : {p.quantiteStock} unités</Typography></Box></MenuItem>)}
                </Select>
              </FormControl>
            </FormGroup>
          </Grid>
          <Grid size={12}><FormGroup label="Motif du mouvement"><TextField size="small" value={form.motif} onChange={e => setForm(x => ({ ...x, motif: e.target.value }))} placeholder="Ex: Réception commande, Vente client, Retour fournisseur..." /></FormGroup></Grid>
        </Grid>
      </Modal>
    </AppLayout>
  );
}
