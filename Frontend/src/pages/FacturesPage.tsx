import { useEffect, useState } from 'react';
import {
  Box, Grid, Paper, Typography, Button, IconButton, TextField,
  MenuItem, Select, FormControl, InputLabel, Chip, Divider, Tooltip,
} from '@mui/material';
import {
  Add, Print, Visibility, DeleteOutlined, Edit,
  AddCircleOutlined, RemoveCircleOutlined,
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import AppLayout from '../layout/AppLayout';
import PageHeader from '../component/PageHeader';
import ConfirmDialog from '../component/ConfirmDialog';
import Modal from '../ui/Modal';
import Table, { Tr, Td } from '../ui/Table';
import Toasts from '../ui/Toast';
import InvoicePrint from '../component/InvoicePrint';
import { facturesApi, clientsApi, produitsApi } from '../lib/api';
import { fmt, statutColor, statutLabel } from '../lib/utils';
import { useToast } from '../lib/useToast';
import { usePermission } from '../lib/PermissionContext';
import { BRAND } from '../lib/theme';
import { stagger } from '../lib/animations';
import type { Facture, Client, Produit } from '../lib/types';

interface Ligne { produitId: string; quantite: string; prixUnitaire?: number; prixCustom?: string; type?: string; }

export default function FacturesPage() {
  const toast = useToast();
  const { canCreate, canEdit, canDelete } = usePermission();
  const [factures, setFactures] = useState<Facture[]>([]);
  const [clients,  setClients]  = useState<Client[]>([]);
  const [produits, setProduits] = useState<Produit[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [filtreStatut, setFiltreStatut] = useState('');
  const [createOpen,  setCreateOpen]  = useState(false);
  const [editFacture, setEditFacture] = useState<Facture | null>(null);
  const [viewFacture, setViewFacture] = useState<Facture | null>(null);
  const [printFacture, setPrintFacture] = useState<Facture | null>(null);
  const [deleteId,  setDeleteId]  = useState<number | null>(null);
  const [deleting,  setDeleting]  = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [form, setForm] = useState({ clientId: '', modePaiement: '' });
  const [lignes, setLignes] = useState<Ligne[]>([{ produitId: '', quantite: '1' }]);

  const load = () => {
    setLoading(true);
    Promise.all([facturesApi.list(), clientsApi.list(), produitsApi.list()])
      .then(([f, c, p]) => { setFactures(f); setClients(c); setProduits(p); })
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openCreate = () => {
    setEditFacture(null);
    setForm({ clientId: '', modePaiement: '' });
    setLignes([{ produitId: '', quantite: '1' }]);
    setCreateOpen(true);
  };

  const openEdit = (f: Facture) => {
    setEditFacture(f);
    setForm({ clientId: String(f.clientId), modePaiement: f.modePaiement ?? '' });
    setLignes(f.lignes?.map(l => ({
      produitId:    String(l.produitId),
      quantite:     String(l.quantite),
      prixUnitaire: l.prixUnitaire,
      prixCustom:   String(l.prixUnitaire),
      type:         l.produitType,
    })) ?? [{ produitId: '', quantite: '1' }]);
    setCreateOpen(true);
  };

  const updateLigne = (i: number, field: keyof Ligne, val: string) => {
    setLignes(prev => {
      // Si on change le produit d'une ligne, vérifier si ce produit existe déjà ailleurs
      if (field === 'produitId' && val) {
        const existingIndex = prev.findIndex((l, j) => j !== i && l.produitId === val);
        if (existingIndex !== -1) {
          // Fusionner : additionner les quantités sur la ligne existante et supprimer la ligne actuelle
          return prev
            .map((l, j) => {
              if (j !== existingIndex) return l;
              return { ...l, quantite: String(Number(l.quantite || 0) + Number(prev[i].quantite || 1)) };
            })
            .filter((_, j) => j !== i);
        }
      }

      return prev.map((l, j) => {
        if (j !== i) return l;
        const updated = { ...l, [field]: val };
        if (field === 'produitId') {
          const p = produits.find(p => String(p.id) === val);
          updated.prixUnitaire = p?.prixUnitaire;
          updated.prixCustom   = p ? String(p.prixUnitaire) : '';
          updated.type = p?.type;
        }
        return updated;
      });
    });
  };

  const totalLignes = lignes.reduce((sum, l) => {
    const p = produits.find(p => String(p.id) === l.produitId);
    const prix = Number(l.prixCustom || p?.prixUnitaire || 0);
    return sum + (p ? prix * Number(l.quantite || 0) : 0);
  }, 0);

  const handleSave = async () => {
    if (!form.clientId || lignes.some(l => !l.produitId || !l.quantite)) {
      toast.error('Veuillez remplir tous les champs'); return;
    }
    // Vérifier que les prix de vente sont >= prix fixe
    const ligneErreur = lignes.find(l => {
      const p = produits.find(p => String(p.id) === l.produitId);
      return p && l.prixCustom && Number(l.prixCustom) < p.prixUnitaire;
    });
    if (ligneErreur) {
      const p = produits.find(p => String(p.id) === ligneErreur.produitId)!;
      toast.error(`Prix de vente inférieur au prix fixe de « ${p.type} » (${fmt.currency(p.prixUnitaire)})`);
      return;
    }
    setSaving(true);
    const payload = {
      clientId: Number(form.clientId),
      modePaiement: form.modePaiement || null,
      lignes: lignes.map(l => ({
        produitId: Number(l.produitId),
        quantite:  Number(l.quantite),
        prixUnitaireCustom: l.prixCustom ? Number(l.prixCustom) : null,
      })),
    };
    try {
      if (editFacture) {
        await facturesApi.update(editFacture.id, payload);
        toast.success('Facture modifiée avec succès');
      } else {
        await facturesApi.create(payload);
        toast.success('Facture créée avec succès');
      }
      setCreateOpen(false); load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? 'Erreur lors de la création');
    } finally { setSaving(false); }
  };

  const handleStatut = async (id: number, statut: string) => {
    try { await facturesApi.updateStatut(id, statut); toast.success('Statut mis à jour'); load(); }
    catch { toast.error('Erreur'); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try { await facturesApi.delete(deleteId); toast.success('Facture supprimée'); setDeleteId(null); load(); }
    catch { toast.error('Erreur lors de la suppression'); }
    finally { setDeleting(false); }
  };

  const filtered = filtreStatut ? factures.filter(f => f.statut === filtreStatut) : factures;

  return (
    <AppLayout title="Factures">
      <Toasts toasts={toast.toasts} />
      <PageHeader
        title="Factures"
        subtitle={`${filtered.length} facture(s) • ${fmt.currency(filtered.reduce((s, f) => s + Number(f.montant), 0))} total`}
        action={canCreate('factures') ? <Button variant="contained" startIcon={<Add />} onClick={openCreate} sx={{ fontWeight: 800 }}>Nouvelle facture</Button> : undefined}
      />

      {/* Filtres */}
      <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5, flexWrap: 'wrap' }}>
        {[
          { val: '', label: 'Toutes', count: factures.length },
          { val: 'EN_ATTENTE', label: 'En attente', count: factures.filter(f => f.statut === 'EN_ATTENTE').length },
          { val: 'PAYEE',      label: 'Payées',     count: factures.filter(f => f.statut === 'PAYEE').length },
          { val: 'ANNULEE',    label: 'Annulées',   count: factures.filter(f => f.statut === 'ANNULEE').length },
        ].map(b => (
          <Chip
            key={b.val}
            label={`${b.label} (${b.count})`}
            onClick={() => setFiltreStatut(b.val)}
            variant={filtreStatut === b.val ? 'filled' : 'outlined'}
            color={filtreStatut === b.val ? 'primary' : 'default'}
            sx={{ fontWeight: 700, cursor: 'pointer' }}
          />
        ))}
      </Box>

      <Paper>
        <Table
          headers={['Numéro','Date','Client','Produits','Montant','Mode paiement','Statut','Actions']}
          loading={loading} rowCount={filtered.length} empty="Aucune facture"
        >
          {filtered.map((f, i) => (
            <Tr key={f.id} sx={{ ...stagger(i, 25) }}>
              <Td><Typography sx={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 700, color: BRAND.purple }}>{f.numero}</Typography></Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13 }}>{fmt.date(f.date)}</Td>
              <Td sx={{ fontWeight: 700 }}>{f.clientNom}</Td>
              <Td>
                <Chip label={`${f.lignes?.length ?? 0} article(s)`} size="small" variant="outlined" sx={{ fontSize: 11 }} />
              </Td>
              <Td sx={{ fontWeight: 800, color: BRAND.blue, fontSize: 14 }}>{fmt.currency(f.montant)}</Td>
              <Td sx={{ color: 'text.secondary', fontSize: 13 }}>{f.modePaiement ?? '—'}</Td>
              <Td>
                <FormControl size="small" sx={{ minWidth: 130 }}>
                  <Select
                    value={f.statut}
                    onChange={e => handleStatut(f.id, e.target.value)}
                    sx={{
                      fontSize: 11.5, fontWeight: 700, borderRadius: 5,
                      ...statutColor[f.statut],
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
                      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
                    }}
                  >
                    <MenuItem value="EN_ATTENTE">En attente</MenuItem>
                    <MenuItem value="PAYEE">Payée</MenuItem>
                    <MenuItem value="ANNULEE">Annulée</MenuItem>
                  </Select>
                </FormControl>
              </Td>
              <Td>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <Tooltip title="Voir détails">
                    <IconButton size="small" onClick={() => setViewFacture(f)} sx={{ color: BRAND.blue }}>
                      <Visibility fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  {canEdit('factures') && <Tooltip title="Modifier"><IconButton size="small" onClick={() => openEdit(f)} sx={{ color: '#E65100' }}><Edit fontSize="small" /></IconButton></Tooltip>}
                  <Tooltip title="Imprimer">
                    <IconButton size="small" onClick={() => setPrintFacture(f)} sx={{ color: BRAND.purple }}>
                      <Print fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  {canDelete('factures') && <Tooltip title="Supprimer"><IconButton size="small" onClick={() => setDeleteId(f.id)} sx={{ color: 'error.main' }}><DeleteOutlined fontSize="small" /></IconButton></Tooltip>}
                </Box>
              </Td>
            </Tr>
          ))}
        </Table>
      </Paper>

      {/* ── Modal Création / Modification ── */}
      <Modal
        open={createOpen} onClose={() => setCreateOpen(false)}
        title={editFacture ? `Modifier la facture ${editFacture.numero}` : 'Nouvelle facture'} maxWidth="md"
        footer={
          <>
            <Button variant="outlined" onClick={() => setCreateOpen(false)}>Annuler</Button>
            <Button variant="contained" onClick={handleSave} disabled={saving}>
              {saving ? (editFacture ? 'Modification...' : 'Création...') : (editFacture ? 'Enregistrer les modifications' : 'Créer la facture')}
            </Button>
          </>
        }
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Client + paiement */}
          <Grid container spacing={2}>
            <Grid size={7}>
              <FormControl fullWidth size="small">
                <InputLabel>Client *</InputLabel>
                <Select value={form.clientId} label="Client *" onChange={e => setForm(x => ({ ...x, clientId: e.target.value }))}>
                  {clients.map(c => <MenuItem key={c.id} value={c.id}>{c.nom}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={5}>
              <FormControl fullWidth size="small">
                <InputLabel>Mode de paiement</InputLabel>
                <Select value={form.modePaiement} label="Mode de paiement" onChange={e => setForm(x => ({ ...x, modePaiement: e.target.value }))}>
                  <MenuItem value="">Non précisé</MenuItem>
                  <MenuItem value="Espèces">Espèces</MenuItem>
                  <MenuItem value="Virement">Virement bancaire</MenuItem>
                  <MenuItem value="Chèque">Chèque</MenuItem>
                  <MenuItem value="Mobile Money">Mobile Money (MTN/Orange)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Divider />

          {/* Lignes produits */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography sx={{ fontWeight: 800, fontSize: 14 }}>Articles / Prestations</Typography>
              <Button
                size="small" startIcon={<AddCircleOutlined />} variant="outlined"
                onClick={() => setLignes(l => [...l, { produitId: '', quantite: '1' }])}
              >
                Ajouter un article
              </Button>
            </Box>

            {/* En-tête étendu avec colonne Prix de vente */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 90px 130px 130px 120px 36px', gap: 1, px: 1, pb: 1, borderBottom: '2px solid', borderColor: 'divider' }}>
              {['Désignation / Produit', 'Qté', 'Prix fixe', 'Prix de vente', 'Sous-total', ''].map(h => (
                <Typography key={h} sx={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', letterSpacing: '0.06em' }}>{h}</Typography>
              ))}
            </Box>

            {/* Lignes */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
              {lignes.map((ligne, i) => {
                const produit    = produits.find(p => String(p.id) === ligne.produitId);
                const prixFixe   = produit?.prixUnitaire ?? 0;
                const prixCustom = Number(ligne.prixCustom || prixFixe);
                const prixError  = produit && prixCustom < prixFixe;
                const sousTotal  = produit ? prixCustom * Number(ligne.quantite || 0) : 0;
                return (
                  <Box key={i} sx={{ display: 'grid', gridTemplateColumns: '1fr 90px 130px 130px 120px 36px', gap: 1, alignItems: 'center', py: 1, px: 1, borderRadius: 2, backgroundColor: alpha(BRAND.purple, .02), border: `1px solid ${prixError ? '#D32F2F' : alpha(BRAND.purple, .08)}` }}>
                    {/* Sélecteur produit */}
                    <FormControl size="small">
                      <Select
                        value={ligne.produitId}
                        onChange={e => updateLigne(i, 'produitId', e.target.value)}
                        displayEmpty
                        renderValue={v => v ? produits.find(p => String(p.id) === v)?.type ?? '' : 'Choisir un produit'}
                      >
                        <MenuItem value="" disabled>Choisir un produit/prestation</MenuItem>
                        {produits.map(p => (
                          <MenuItem key={p.id} value={String(p.id)}>
                            <Box>
                              <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{p.type}</Typography>
                              <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
                                {fmt.currency(p.prixUnitaire)} — Stock: {p.quantiteStock}
                                {p.format && ` — ${p.format}`}
                              </Typography>
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    {/* Quantité */}
                    <TextField
                      size="small" type="number" slotProps={{ htmlInput: { min: 1 } }}
                      value={ligne.quantite}
                      onChange={e => updateLigne(i, 'quantite', e.target.value)}
                    />

                    {/* Prix fixe (lecture seule) */}
                    <Box sx={{ px: 1 }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'text.secondary' }}>
                        {produit ? fmt.currency(prixFixe) : '—'}
                      </Typography>
                      {produit && <Typography sx={{ fontSize: 10, color: 'text.disabled' }}>minimum</Typography>}
                    </Box>

                    {/* Prix de vente éditable */}
                    <TextField
                      size="small" type="number"
                      value={ligne.prixCustom ?? ''}
                      disabled={!produit}
                      onChange={e => updateLigne(i, 'prixCustom', e.target.value)}
                      error={!!prixError}
                      helperText={prixError ? `≥ ${fmt.currency(prixFixe)}` : ''}
                      slotProps={{ htmlInput: { min: prixFixe, step: 100 } }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          fontWeight: 700,
                          ...(!prixError && produit && prixCustom > prixFixe
                            ? { '& fieldset': { borderColor: '#1B8A4E', borderWidth: 2 } }
                            : {}),
                        },
                        '& .MuiFormHelperText-root': {
                          fontSize: 10.5, fontWeight: 700, mt: 0.3,
                        },
                      }}
                    />

                    {/* Sous-total */}
                    <Box sx={{ px: 1 }}>
                      {prixError ? (
                        <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: '#D32F2F', lineHeight: 1.4 }}>
                          Prix trop bas,{'\n'}relevez le prix
                        </Typography>
                      ) : (
                        <Typography sx={{ fontSize: 14, fontWeight: 800, color: BRAND.blue }}>
                          {sousTotal > 0 ? fmt.currency(sousTotal) : '—'}
                        </Typography>
                      )}
                    </Box>

                    <IconButton size="small" color="error" disabled={lignes.length === 1}
                      onClick={() => setLignes(l => l.filter((_, j) => j !== i))}>
                      <RemoveCircleOutlined fontSize="small" />
                    </IconButton>
                  </Box>
                );
              })}
            </Box>

            {/* Total */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, pt: 2, borderTop: '2px solid', borderColor: 'divider' }}>
              <Box sx={{ textAlign: 'right' }}>
                <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>Nombre d'articles : {lignes.filter(l => l.produitId).length}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1, px: 2.5, py: 1.5, borderRadius: 2, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})` }}>
                  <Typography sx={{ fontSize: 14, fontWeight: 800, color: '#fff' }}>TOTAL ESTIMÉ :</Typography>
                  <Typography sx={{ fontSize: 18, fontWeight: 900, color: '#fff' }}>{fmt.currency(totalLignes)}</Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Modal>

      {/* ── Modal Vue détail ── */}
      {viewFacture && (
        <Modal
          open onClose={() => setViewFacture(null)}
          title={`Facture ${viewFacture.numero}`} maxWidth="md"
          footer={
            <>
              <Button variant="outlined" startIcon={<Print />} onClick={() => { setViewFacture(null); setPrintFacture(viewFacture); }}>Imprimer</Button>
              <Button variant="contained" onClick={() => setViewFacture(null)}>Fermer</Button>
            </>
          }
        >
          <Box>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              {[
                { label: 'Client',        value: viewFacture.clientNom },
                { label: 'Date',          value: fmt.date(viewFacture.date) },
                { label: 'Mode paiement', value: viewFacture.modePaiement ?? '—' },
                { label: 'Statut',        value: statutLabel[viewFacture.statut] ?? viewFacture.statut },
              ].map(r => (
                <Grid key={r.label} size={6}>
                  <Box sx={{ p: 1.5, backgroundColor: '#F8FAFD', borderRadius: 2, border: '1px solid #E2E8F0' }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', letterSpacing: '0.07em' }}>{r.label}</Typography>
                    <Typography sx={{ fontSize: 14, fontWeight: 700, mt: 0.5 }}>{r.value}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>

            <Table headers={['N°','Produit / Prestation','Quantité','Prix unitaire','Sous-total']} rowCount={viewFacture.lignes?.length ?? 0}>
              {viewFacture.lignes?.map((l, i) => (
                <Tr key={l.id}>
                  <Td sx={{ color: 'text.disabled', fontWeight: 700 }}>{i + 1}</Td>
                  <Td sx={{ fontWeight: 700 }}>{l.produitType}</Td>
                  <Td>{l.quantite}</Td>
                  <Td>{fmt.currency(l.prixUnitaire)}</Td>
                  <Td sx={{ fontWeight: 800, color: BRAND.blue }}>{fmt.currency(l.montant)}</Td>
                </Tr>
              ))}
            </Table>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
              <Box sx={{ px: 3, py: 2, borderRadius: 2.5, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`, textAlign: 'right' }}>
                <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,.7)', textTransform: 'uppercase' }}>Total TTC</Typography>
                <Typography sx={{ fontSize: 22, fontWeight: 900, color: '#fff', lineHeight: 1.1 }}>{fmt.currency(viewFacture.montant)}</Typography>
              </Box>
            </Box>
          </Box>
        </Modal>
      )}

      {/* ── Impression professionnelle ── */}
      {printFacture && <InvoicePrint facture={printFacture} open onClose={() => setPrintFacture(null)} onPrinted={load} />}

      <ConfirmDialog open={!!deleteId} onCancel={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} message="Supprimer définitivement cette facture ?" />
    </AppLayout>
  );
}
