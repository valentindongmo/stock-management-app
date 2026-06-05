import { useEffect, useState, useMemo } from 'react';
import {
  Box, Grid, Paper, Typography, Chip, Tab, Tabs, TextField,
  InputAdornment, Collapse, IconButton, Table, TableHead,
  TableRow, TableCell, TableBody,
} from '@mui/material';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  Search, ExpandMore, ExpandLess,
  TrendingUp, Inventory2, ShoppingCart, AccountBalance,
  ArrowUpward, ArrowDownward,
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import AppLayout from '../layout/AppLayout';
import Spinner from '../ui/Spinner';
import { inventaireApi } from '../lib/api';
import { fmt } from '../lib/utils';
import { BRAND } from '../lib/theme';
import { fadeIn, stagger } from '../lib/animations';
import type { VenteJour, VenteSemaine, VenteMois, VenteAnnee, StockProduit, MouvementStock } from '../lib/types';

// ── Helpers ───────────────────────────────────────────────────────────────────
const fmtY = (v: number) => v >= 1_000_000 ? `${(v/1_000_000).toFixed(1)}M` : v >= 1_000 ? `${(v/1_000).toFixed(0)}K` : String(v);

const TIP = {
  contentStyle: { borderRadius: 12, border: 'none', boxShadow: '0 8px 32px rgba(26,26,46,.18)', fontSize: 13, fontWeight: 600 },
  cursor: { fill: 'rgba(123,31,162,.05)' },
};

function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Typography sx={{ fontWeight: 800, fontSize: 14 }}>{title}</Typography>
      {sub && <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.3 }}>{sub}</Typography>}
    </Box>
  );
}

// ── Barre de progression stock ─────────────────────────────────────────────────
function StockBar({ initial, vendu, actuel }: { initial: number; vendu: number; actuel: number }) {
  const total = Math.max(initial, actuel + vendu, 1);
  const pctVendu = Math.min((vendu / total) * 100, 100);
  const pctActuel = Math.min((actuel / total) * 100, 100);
  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ height: 8, borderRadius: 999, backgroundColor: '#F1F5F9', overflow: 'hidden', display: 'flex' }}>
        <Box sx={{ width: `${pctVendu}%`, backgroundColor: BRAND.purple, transition: 'width .5s' }} />
        <Box sx={{ width: `${pctActuel}%`, backgroundColor: BRAND.blue,   transition: 'width .5s' }} />
      </Box>
      <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: BRAND.purple }} />
          <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>Vendu</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: BRAND.blue }} />
          <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>Restant</Typography>
        </Box>
      </Box>
    </Box>
  );
}

// ── Ligne produit expandable ───────────────────────────────────────────────────
function LigneProduit({ p, index }: { p: StockProduit; index: number }) {
  const [open, setOpen] = useState(false);
  const [recherche, setRecherche] = useState('');
  const [periode, setPeriode] = useState<'tout' | 'jour' | 'semaine' | 'mois' | 'annee'>('tout');
  const [mouvements, setMouvements] = useState<MouvementStock[]>(p.mouvements ?? []);
  const [loadingMvt, setLoadingMvt] = useState(false);

  const filteredMvt = useMemo(() => {
    const now = new Date();
    let filtered = mouvements;
    if (periode !== 'tout') {
      const cutoff = new Date();
      if (periode === 'jour')    cutoff.setHours(0, 0, 0, 0);
      if (periode === 'semaine') cutoff.setDate(now.getDate() - 7);
      if (periode === 'mois')    cutoff.setMonth(now.getMonth() - 1);
      if (periode === 'annee')   cutoff.setFullYear(now.getFullYear() - 1);
      filtered = mouvements.filter(m => new Date(m.date) >= cutoff);
    }
    if (recherche) filtered = filtered.filter(m => m.motif?.toLowerCase().includes(recherche.toLowerCase()));
    return filtered;
  }, [mouvements, periode, recherche]);

  const handleOpen = async () => {
    setOpen(o => !o);
    if (!open && mouvements.length === 0) {
      setLoadingMvt(true);
      try {
        const data = await inventaireApi.mouvementsProduit(p.produitId);
        setMouvements(data);
      } finally { setLoadingMvt(false); }
    }
  };

  const tauxVente = p.stockInitial > 0 ? Math.round((p.quantiteVendue / p.stockInitial) * 100) : 0;

  return (
    <>
      <TableRow
        sx={{ cursor: 'pointer', '&:hover': { backgroundColor: '#F8FAFD' }, ...stagger(index, 30) }}
        onClick={handleOpen}
      >
        {/* Produit */}
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
              width: 36, height: 36, borderRadius: 2, flexShrink: 0,
              background: `linear-gradient(135deg, ${alpha(BRAND.purple,.15)}, ${alpha(BRAND.blue,.1)})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Typography sx={{ fontSize: 13, fontWeight: 900, color: BRAND.purple }}>
                {p.produitType[0]?.toUpperCase()}
              </Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>{p.produitType}</Typography>
              {(p.format || p.grammage) && (
                <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
                  {[p.format, p.grammage].filter(Boolean).join(' • ')}
                </Typography>
              )}
            </Box>
          </Box>
        </TableCell>

        {/* Stock initial */}
        <TableCell sx={{ textAlign: 'center' }}>
          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{p.stockInitial}</Typography>
          <Typography sx={{ fontSize: 10.5, color: 'text.secondary' }}>unités</Typography>
        </TableCell>

        {/* Vendu */}
        <TableCell sx={{ textAlign: 'center' }}>
          <Chip
            label={p.quantiteVendue}
            size="small"
            sx={{ fontWeight: 800, backgroundColor: alpha(BRAND.purple,.1), color: BRAND.purple, minWidth: 48 }}
          />
          <Typography sx={{ fontSize: 10, color: 'text.secondary', mt: 0.3 }}>{tauxVente}% du stock</Typography>
        </TableCell>

        {/* Stock restant */}
        <TableCell sx={{ textAlign: 'center' }}>
          <Typography sx={{
            fontWeight: 800, fontSize: 15,
            color: p.stockActuel <= 5 ? '#D32F2F' : p.stockActuel <= 20 ? '#E65100' : '#1B8A4E',
          }}>
            {p.stockActuel}
          </Typography>
          <Typography sx={{ fontSize: 10.5, color: 'text.secondary' }}>disponibles</Typography>
        </TableCell>

        {/* Progression */}
        <TableCell sx={{ minWidth: 160 }}>
          <StockBar initial={p.stockInitial} vendu={p.quantiteVendue} actuel={p.stockActuel} />
        </TableCell>

        {/* Revenus */}
        <TableCell sx={{ textAlign: 'right' }}>
          <Typography sx={{ fontWeight: 800, fontSize: 14, color: BRAND.blue }}>
            {fmt.currency(p.montantVentes)}
          </Typography>
          <Typography sx={{ fontSize: 10.5, color: 'text.secondary' }}>{fmt.currency(p.prixUnitaire)} / u.</Typography>
        </TableCell>

        {/* Expand */}
        <TableCell sx={{ textAlign: 'center', width: 48 }}>
          <IconButton size="small" sx={{ color: BRAND.purple }}>
            {open ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </TableCell>
      </TableRow>

      {/* ── Historique des mouvements ── */}
      <TableRow>
        <TableCell colSpan={7} sx={{ p: 0, border: 0 }}>
          <Collapse in={open} unmountOnExit>
            <Box sx={{ mx: 2, mb: 2, mt: 1, borderRadius: 3, border: `1px solid ${alpha(BRAND.purple,.12)}`, overflow: 'hidden' }}>
              {/* Header historique */}
              <Box sx={{ px: 2.5, py: 1.5, background: `linear-gradient(135deg, ${alpha(BRAND.purple,.06)}, ${alpha(BRAND.blue,.03)})`, borderBottom: `1px solid ${alpha(BRAND.purple,.1)}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                <Typography sx={{ fontWeight: 800, fontSize: 13, color: BRAND.purple }}>
                  Historique des mouvements — {p.produitType}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {(['tout', 'jour', 'semaine', 'mois', 'annee'] as const).map(p2 => (
                    <Chip key={p2} label={p2 === 'tout' ? 'Tout' : p2 === 'jour' ? 'Aujourd\'hui' : p2 === 'semaine' ? 'Semaine' : p2 === 'mois' ? 'Mois' : 'Année'}
                      size="small" onClick={() => setPeriode(p2)}
                      variant={periode === p2 ? 'filled' : 'outlined'}
                      color={periode === p2 ? 'primary' : 'default'}
                      sx={{ fontWeight: 700, cursor: 'pointer', fontSize: 11 }}
                    />
                  ))}
                  <TextField
                    placeholder="Rechercher..." size="small" value={recherche}
                    onChange={e => setRecherche(e.target.value)}
                    sx={{ width: 180, '& .MuiOutlinedInput-root': { height: 28, fontSize: 12 } }}
                    slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 15 }} /></InputAdornment> } }}
                  />
                </Box>
              </Box>

              {/* Table mouvements */}
              {loadingMvt ? (
                <Box sx={{ p: 3, textAlign: 'center' }}><Typography sx={{ color: 'text.secondary', fontSize: 13 }}>Chargement…</Typography></Box>
              ) : filteredMvt.length === 0 ? (
                <Box sx={{ p: 3, textAlign: 'center' }}><Typography sx={{ color: 'text.disabled', fontSize: 13 }}>Aucun mouvement</Typography></Box>
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {['Date', 'Type', 'Quantité', 'Motif'].map(h => (
                        <TableCell key={h} sx={{ fontSize: 11, fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em', backgroundColor: '#FAFBFD' }}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredMvt.map(m => (
                      <TableRow key={m.id} sx={{ '&:hover': { backgroundColor: '#F8FAFD' } }}>
                        <TableCell sx={{ fontSize: 12.5, color: 'text.secondary' }}>
                          {new Date(m.date).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            {m.type === 'ENTREE'
                              ? <ArrowUpward sx={{ fontSize: 14, color: '#1B8A4E' }} />
                              : <ArrowDownward sx={{ fontSize: 14, color: BRAND.purple }} />}
                            <Chip
                              label={m.type === 'ENTREE' ? 'Entrée' : 'Sortie'}
                              size="small"
                              sx={{
                                fontWeight: 700, fontSize: 10.5,
                                backgroundColor: m.type === 'ENTREE' ? alpha('#1B8A4E',.1) : alpha(BRAND.purple,.1),
                                color: m.type === 'ENTREE' ? '#1B8A4E' : BRAND.purple,
                              }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography sx={{ fontWeight: 800, fontSize: 14, color: m.type === 'ENTREE' ? '#1B8A4E' : BRAND.purple }}>
                            {m.type === 'ENTREE' ? '+' : '-'}{m.quantite}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ fontSize: 12.5, color: 'text.secondary', fontStyle: 'italic' }}>
                          {m.motif ?? '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function InventairePage() {
  const [tab, setTab]         = useState(0);
  const [search, setSearch]   = useState('');
  const [jours, setJours]     = useState<VenteJour[]>([]);
  const [semaines, setSemaines] = useState<VenteSemaine[]>([]);
  const [mois, setMois]       = useState<VenteMois[]>([]);
  const [annees, setAnnees]   = useState<VenteAnnee[]>([]);
  const [stock, setStock]     = useState<StockProduit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      inventaireApi.parJour(), inventaireApi.parSemaine(),
      inventaireApi.parMois(), inventaireApi.parAnnee(),
      inventaireApi.stockParProduit(),
    ]).then(([j, s, m, a, st]) => {
      setJours(j); setSemaines(s); setMois(m); setAnnees(a); setStock(st);
    }).finally(() => setLoading(false));
  }, []);

  const produitsFiltres = useMemo(() =>
    search ? stock.filter(p => p.produitType.toLowerCase().includes(search.toLowerCase()) || p.format?.toLowerCase().includes(search.toLowerCase()))
           : stock,
    [stock, search]);

  if (loading) return <AppLayout title="Inventaire"><Spinner /></AppLayout>;

  const totalCA      = jours.reduce((s, r) => s + Number(r.montantTotal), 0);
  const totalVendu   = stock.reduce((s, p) => s + p.quantiteVendue, 0);
  const totalRestant = stock.reduce((s, p) => s + p.stockActuel, 0);
  const totalRevenu  = stock.reduce((s, p) => s + Number(p.montantVentes), 0);

  return (
    <AppLayout title="Inventaire">
      {/* ── KPI globaux ── */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { icon: <AccountBalance sx={{ fontSize: 22 }} />, label: "Chiffre d'affaires", value: fmt.currency(totalCA), color: BRAND.purple },
          { icon: <ShoppingCart sx={{ fontSize: 22 }} />,   label: 'Total vendu',        value: `${totalVendu} unités`,  color: BRAND.blue },
          { icon: <Inventory2 sx={{ fontSize: 22 }} />,     label: 'Stock restant',       value: `${totalRestant} unités`, color: '#1B8A4E' },
          { icon: <TrendingUp sx={{ fontSize: 22 }} />,     label: 'Revenus produits',    value: fmt.currency(totalRevenu), color: '#E65100' },
        ].map((k, i) => (
          <Grid key={k.label} size={{ xs: 12, sm: 6, md: 3 }} sx={{ ...stagger(i, 40) }}>
            <Box sx={{ borderRadius: 3, p: 2.5, background: `linear-gradient(135deg, ${k.color}, ${alpha(k.color,.7)})`, color: '#fff', boxShadow: `0 8px 24px ${alpha(k.color,.3)}`, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.2, borderRadius: 2, backgroundColor: 'rgba(255,255,255,.18)' }}>{k.icon}</Box>
              <Box>
                <Typography sx={{ fontSize: 22, fontWeight: 900, lineHeight: 1.1 }}>{k.value}</Typography>
                <Typography sx={{ fontSize: 12, opacity: .85, fontWeight: 600, mt: 0.3 }}>{k.label}</Typography>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>

      {/* ── Tabs ── */}
      <Box sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ '& .MuiTabs-indicator': { display: 'none' } }}>
          {['Stock Produits', 'Par Jour', 'Par Semaine', 'Par Mois', 'Par Année'].map(l => <Tab key={l} label={l} />)}
        </Tabs>
      </Box>

      {/* ════════ TAB 0 : STOCK PAR PRODUIT ════════ */}
      {tab === 0 && (
        <Box sx={{ ...fadeIn() }}>
          <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
            {/* Header + recherche */}
            <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: 15 }}>Stock par produit</Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.2 }}>
                  {produitsFiltres.length} produit(s) — cliquez sur une ligne pour voir l'historique
                </Typography>
              </Box>
              <TextField
                placeholder="Rechercher un produit…" size="small" value={search}
                onChange={e => setSearch(e.target.value)}
                sx={{ width: 260 }}
                slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18 }} /></InputAdornment> } }}
              />
            </Box>

            {/* Légende colonnes */}
            <Table>
              <TableHead>
                <TableRow>
                  {[
                    { label: 'Produit',         align: 'left'   as const },
                    { label: 'Stock initial',   align: 'center' as const },
                    { label: 'Quantité vendue', align: 'center' as const },
                    { label: 'Stock restant',   align: 'center' as const },
                    { label: 'Progression',     align: 'left'   as const },
                    { label: 'Revenus',         align: 'right'  as const },
                    { label: '',                align: 'center' as const },
                  ].map(h => (
                    <TableCell key={h.label} align={h.align} sx={{ fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'text.secondary', backgroundColor: '#F8FAFD', whiteSpace: 'nowrap' }}>
                      {h.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {produitsFiltres.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} sx={{ textAlign: 'center', py: 6, color: 'text.disabled' }}>
                      Aucun produit trouvé
                    </TableCell>
                  </TableRow>
                ) : produitsFiltres.map((p, i) => (
                  <LigneProduit key={p.produitId} p={p} index={i} />
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Box>
      )}

      {/* ════════ TAB 1 : PAR JOUR ════════ */}
      {tab === 1 && (
        <Grid container spacing={3} sx={{ ...fadeIn() }}>
          <Grid size={6}>
            <Paper>
              <SectionTitle title="Quantités vendues / jour" />
              <Box sx={{ p: 2, height: 280 }}>
                <ResponsiveContainer>
                  <AreaChart data={[...jours].reverse()}>
                    <defs>
                      <linearGradient id="gQ" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={BRAND.purple} stopOpacity={0.25}/>
                        <stop offset="95%" stopColor={BRAND.purple} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="date" tickFormatter={d => fmt.date(d)} tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <RTooltip {...TIP} formatter={(v) => [fmt.number(Number(v)), 'Qté vendue']} labelFormatter={l => fmt.date(String(l))} />
                    <Area type="monotone" dataKey="nbProduitsVendus" stroke={BRAND.purple} strokeWidth={2.5} fill="url(#gQ)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>
          <Grid size={6}>
            <Paper>
              <SectionTitle title="Chiffre d'affaires / jour" />
              <Box sx={{ p: 2, height: 280 }}>
                <ResponsiveContainer>
                  <AreaChart data={[...jours].reverse()}>
                    <defs>
                      <linearGradient id="gCA" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={BRAND.blue} stopOpacity={0.25}/>
                        <stop offset="95%" stopColor={BRAND.blue} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="date" tickFormatter={d => fmt.date(d)} tick={{ fontSize: 10 }} />
                    <YAxis tickFormatter={v => fmtY(Number(v))} tick={{ fontSize: 10 }} width={60} />
                    <RTooltip {...TIP} formatter={(v) => [fmt.currency(Number(v)), 'C.A.']} labelFormatter={l => fmt.date(String(l))} />
                    <Area type="monotone" dataKey="montantTotal" stroke={BRAND.blue} strokeWidth={2.5} fill="url(#gCA)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>
          <Grid size={12}>
            <Paper>
              <SectionTitle title="Détail journalier" sub={`${jours.length} jour(s) avec ventes`} />
              {jours.length === 0
                ? <Typography sx={{ textAlign: 'center', py: 6, color: 'text.disabled' }}>Aucune donnée</Typography>
                : jours.map(r => (
                  <Box key={r.date} sx={{ display: 'grid', gridTemplateColumns: '160px 1fr 1fr 1fr', gap: 1, px: 2.5, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 0 }, '&:hover': { backgroundColor: '#F8FAFD' } }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{fmt.date(r.date)}</Typography>
                    <Typography sx={{ fontSize: 13 }}>{fmt.number(r.nbProduitsVendus)} article(s)</Typography>
                    <Typography sx={{ fontSize: 13 }}>{fmt.number(r.nbFactures)} facture(s)</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 800, color: BRAND.blue }}>{fmt.currency(Number(r.montantTotal))}</Typography>
                  </Box>
                ))
              }
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* ════════ TAB 2 : PAR SEMAINE ════════ */}
      {tab === 2 && (
        <Grid container spacing={3} sx={{ ...fadeIn() }}>
          <Grid size={12}>
            <Paper>
              <SectionTitle title="Ventes par semaine" />
              <Box sx={{ p: 2, height: 320 }}>
                <ResponsiveContainer>
                  <BarChart data={[...semaines].reverse()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="semaine" tickFormatter={s => `S${s}`} tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="qty" orientation="left"  tick={{ fontSize: 10 }} />
                    <YAxis yAxisId="ca"  orientation="right" tickFormatter={v => fmtY(Number(v))} tick={{ fontSize: 10 }} width={60} />
                    <RTooltip {...TIP} formatter={(v, n) => n === 'montantTotal' ? [fmt.currency(Number(v)), 'C.A.'] : [fmt.number(Number(v)), 'Qté']} />
                    <Legend formatter={v => v === 'nbProduitsVendus' ? 'Qté vendue' : 'C.A.'} />
                    <Bar yAxisId="qty" dataKey="nbProduitsVendus" fill={BRAND.purple} radius={[5,5,0,0]} />
                    <Bar yAxisId="ca"  dataKey="montantTotal"     fill={BRAND.blue}   radius={[5,5,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>
          <Grid size={12}>
            <Paper>
              <SectionTitle title="Détail hebdomadaire" />
              {semaines.map(r => (
                <Box key={`${r.annee}-${r.semaine}`} sx={{ display: 'grid', gridTemplateColumns: '60px 80px 160px 1fr 1fr', gap: 1, px: 2.5, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 0 }, '&:hover': { backgroundColor: '#F8FAFD' } }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'text.disabled' }}>{r.annee}</Typography>
                  <Chip label={`S${r.semaine}`} size="small" sx={{ fontWeight: 800, fontSize: 11 }} />
                  <Typography sx={{ fontSize: 13 }}>{fmt.date(r.debutSemaine)}</Typography>
                  <Typography sx={{ fontSize: 13 }}>{fmt.number(r.nbProduitsVendus)} article(s)</Typography>
                  <Typography sx={{ fontSize: 13, fontWeight: 800, color: BRAND.blue }}>{fmt.currency(Number(r.montantTotal))}</Typography>
                </Box>
              ))}
              {semaines.length === 0 && <Typography sx={{ textAlign: 'center', py: 6, color: 'text.disabled' }}>Aucune donnée</Typography>}
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* ════════ TAB 3 : PAR MOIS ════════ */}
      {tab === 3 && (
        <Grid container spacing={3} sx={{ ...fadeIn() }}>
          <Grid size={12}>
            <Paper>
              <SectionTitle title="Ventes par mois" />
              <Box sx={{ p: 2, height: 320 }}>
                <ResponsiveContainer>
                  <BarChart data={[...mois].reverse()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="nomMois" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="qty" orientation="left"  tick={{ fontSize: 10 }} />
                    <YAxis yAxisId="ca"  orientation="right" tickFormatter={v => fmtY(Number(v))} tick={{ fontSize: 10 }} width={60} />
                    <RTooltip {...TIP} formatter={(v, n) => n === 'montantTotal' ? [fmt.currency(Number(v)), 'C.A.'] : [fmt.number(Number(v)), 'Qté']} />
                    <Legend formatter={v => v === 'nbProduitsVendus' ? 'Qté vendue' : 'C.A.'} />
                    <Bar yAxisId="qty" dataKey="nbProduitsVendus" fill={BRAND.purple} radius={[5,5,0,0]} />
                    <Bar yAxisId="ca"  dataKey="montantTotal"     fill={BRAND.lime}   radius={[5,5,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>
          <Grid size={12}>
            <Paper>
              <SectionTitle title="Détail mensuel" />
              {mois.map(r => (
                <Box key={`${r.annee}-${r.mois}`} sx={{ display: 'grid', gridTemplateColumns: '60px 140px 1fr 1fr', gap: 1, px: 2.5, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 0 }, '&:hover': { backgroundColor: '#F8FAFD' } }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'text.disabled' }}>{r.annee}</Typography>
                  <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{r.nomMois}</Typography>
                  <Typography sx={{ fontSize: 13 }}>{fmt.number(r.nbProduitsVendus)} article(s)</Typography>
                  <Typography sx={{ fontSize: 13, fontWeight: 800, color: BRAND.blue }}>{fmt.currency(Number(r.montantTotal))}</Typography>
                </Box>
              ))}
              {mois.length === 0 && <Typography sx={{ textAlign: 'center', py: 6, color: 'text.disabled' }}>Aucune donnée</Typography>}
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* ════════ TAB 4 : PAR ANNÉE ════════ */}
      {tab === 4 && (
        <Grid container spacing={3} sx={{ ...fadeIn() }}>
          <Grid size={12}>
            <Paper>
              <SectionTitle title="Chiffre d'affaires annuel" />
              <Box sx={{ p: 2, height: 300 }}>
                <ResponsiveContainer>
                  <BarChart data={[...annees].reverse()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="annee" tick={{ fontSize: 13, fontWeight: 700 }} />
                    <YAxis tickFormatter={v => fmtY(Number(v))} tick={{ fontSize: 10 }} width={70} />
                    <RTooltip {...TIP} formatter={(v) => [fmt.currency(Number(v)), 'C.A.']} />
                    <Bar dataKey="montantTotal" fill={BRAND.purple} radius={[8,8,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>
          <Grid size={12}>
            <Paper>
              <SectionTitle title="Résumé annuel" />
              {annees.map(r => (
                <Box key={r.annee} sx={{ display: 'grid', gridTemplateColumns: '100px 1fr 1fr 200px', gap: 2, px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 0 }, '&:hover': { backgroundColor: '#F8FAFD' }, alignItems: 'center' }}>
                  <Chip label={r.annee} color="primary" sx={{ fontWeight: 900, fontSize: 14 }} />
                  <Box>
                    <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Produits vendus</Typography>
                    <Typography sx={{ fontSize: 18, fontWeight: 900 }}>{fmt.number(r.nbProduitsVendus)}</Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Factures payées</Typography>
                    <Typography sx={{ fontSize: 18, fontWeight: 900 }}>{fmt.number(r.nbFactures)}</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right', px: 2, py: 1.5, borderRadius: 2.5, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})` }}>
                    <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,.7)' }}>Chiffre d'affaires</Typography>
                    <Typography sx={{ fontSize: 18, fontWeight: 900, color: '#fff' }}>{fmt.currency(Number(r.montantTotal))}</Typography>
                  </Box>
                </Box>
              ))}
              {annees.length === 0 && <Typography sx={{ textAlign: 'center', py: 6, color: 'text.disabled' }}>Aucune donnée</Typography>}
            </Paper>
          </Grid>
        </Grid>
      )}
    </AppLayout>
  );
}
