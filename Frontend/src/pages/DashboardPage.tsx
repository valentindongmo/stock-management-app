import { useEffect, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import SecretaireDashboard from './SecretaireDashboard';
import {
  Box, Grid, Typography, Chip, Paper, Tab, Tabs,
  Table, TableBody, TableCell, TableHead, TableRow,
} from '@mui/material';
import {
  Inventory2, People, LocalShipping, TrendingUp,
  Description, Warning, CheckBox, School, Refresh,
  TrendingUp as TrendUp, TrendingDown as TrendDown, Remove as TrendFlat,
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import {
  ResponsiveContainer, ComposedChart, Area, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import AppLayout from '../layout/AppLayout';
import StatCard from '../component/StatCard';
import { dashboardApi, inventaireApi } from '../lib/api';
import { fmt, statutColor, statutLabel } from '../lib/utils';
import { BRAND } from '../lib/theme';
import { stagger, slideUp, fadeIn } from '../lib/animations';
import type { DashboardStats, VenteJour, VenteSemaine, VenteMois, VenteAnnee } from '../lib/types';

// ── Types ──────────────────────────────────────────────────────────────────────
interface ChartPoint { label: string; montant: number; produits: number; factures: number; }

type Periode = 'jour' | 'semaine' | 'mois' | 'annee';

const emptyStats: DashboardStats = {
  totalProduits: 0,
  totalClients: 0,
  totalFournisseurs: 0,
  chiffreAffaires: 0,
  facturesEnAttente: 0,
  stockFaible: 0,
  totalTaches: 0,
  totalStagaires: 0,
  facturesRecentes: [],
  topProduits: [],
};

// ── Transformateurs ────────────────────────────────────────────────────────────
const toJour     = (d: VenteJour[]):    ChartPoint[] => d.slice(-30).map(v => ({ label: v.date.slice(5).replace('-', '/'), montant: v.montantTotal, produits: v.nbProduitsVendus, factures: v.nbFactures }));
const toSemaine  = (d: VenteSemaine[]): ChartPoint[] => d.slice(-16).map(v => ({ label: `S${v.semaine}`, montant: v.montantTotal, produits: v.nbProduitsVendus, factures: 0 }));
const toMois     = (d: VenteMois[]):    ChartPoint[] => d.slice(-12).map(v => ({ label: v.nomMois.slice(0, 3), montant: v.montantTotal, produits: v.nbProduitsVendus, factures: 0 }));
const toAnnee    = (d: VenteAnnee[]):   ChartPoint[] => d.map(v => ({ label: String(v.annee), montant: v.montantTotal, produits: v.nbProduitsVendus, factures: v.nbFactures }));

// ── Formatage axe Y ─────────────────────────────────────────────────────────
const fmtY = (v: number) => v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `${(v / 1_000).toFixed(0)}K` : String(v);

// ── Tooltip custom ─────────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{
      background: '#1A1A2E', borderRadius: 2, p: 1.5,
      boxShadow: '0 12px 32px rgba(0,0,0,.45)', minWidth: 160,
      border: `1px solid ${alpha('#fff', 0.08)}`,
    }}>
      <Typography sx={{ color: alpha('#fff', 0.55), fontSize: 11, fontWeight: 700, mb: 1, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</Typography>
      {payload.map(item => (
        <Box key={item.name} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: item.color, flexShrink: 0 }} />
            <Typography sx={{ color: alpha('#fff', 0.7), fontSize: 12 }}>{item.name}</Typography>
          </Box>
          <Typography sx={{ color: '#fff', fontSize: 12, fontWeight: 800 }}>
            {item.name === 'CA (FCFA)' ? fmtY(item.value) : item.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

// ── KPI mini ──────────────────────────────────────────────────────────────────
function MiniKpi({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <Box sx={{ flex: 1, px: 2.5, py: 2, borderRadius: 3, backgroundColor: alpha(color, 0.07), border: `1px solid ${alpha(color, 0.15)}` }}>
      <Typography sx={{ fontSize: 11, fontWeight: 700, color: alpha(color, 0.8), textTransform: 'uppercase', letterSpacing: '0.07em', mb: 0.5 }}>{label}</Typography>
      <Typography sx={{ fontSize: 20, fontWeight: 900, color, lineHeight: 1.1 }}>{value}</Typography>
      {sub && <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.4 }}>{sub}</Typography>}
    </Box>
  );
}

// ── Variation % ───────────────────────────────────────────────────────────────
function variation(data: ChartPoint[]): { pct: number; label: string } {
  if (data.length < 2) return { pct: 0, label: '—' };
  const last = data[data.length - 1].montant;
  const prev = data[data.length - 2].montant;
  if (prev === 0) return { pct: 0, label: '—' };
  const pct = ((last - prev) / prev) * 100;
  return { pct, label: `${pct >= 0 ? '+' : ''}${pct.toFixed(1)} %` };
}

// ══════════════════════════════════════════════════════════════════════════════
export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  // ── TOUS les hooks doivent être appelés avant tout return conditionnel ──
  const [stats,     setStats]     = useState<DashboardStats>(emptyStats);
  const [jour,      setJour]      = useState<VenteJour[]>([]);
  const [semaine,   setSemaine]   = useState<VenteSemaine[]>([]);
  const [mois,      setMois]      = useState<VenteMois[]>([]);
  const [annee,     setAnnee]     = useState<VenteAnnee[]>([]);
  const [,          setLoading]   = useState(true);
  const [refreshing,setRefreshing]= useState(false);
  const [periode,   setPeriode]   = useState<Periode>('mois');

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true); else setRefreshing(true);
    try {
      const [s, j, sm, m, a] = await Promise.allSettled([
        dashboardApi.stats(),
        inventaireApi.parJour(),
        inventaireApi.parSemaine(),
        inventaireApi.parMois(),
        inventaireApi.parAnnee(),
      ]);

      if (s.status === 'fulfilled') setStats(s.value);

      setJour(j.status === 'fulfilled' ? j.value : []);
      setSemaine(sm.status === 'fulfilled' ? sm.value : []);
      setMois(m.status === 'fulfilled' ? m.value : []);
      setAnnee(a.status === 'fulfilled' ? a.value : []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) { setLoading(false); return; }
    loadData();
    // Rafraîchissement automatique toutes les 30 secondes
    const interval = setInterval(() => loadData(true), 30_000);
    return () => clearInterval(interval);
  }, [isAdmin]);

  // Secrétaire → dashboard dédié (APRÈS tous les hooks)
  if (!isAdmin) return <SecretaireDashboard />;

  // Données du graphique selon la période
  const chartData: ChartPoint[] =
    periode === 'jour'    ? toJour(jour)     :
    periode === 'semaine' ? toSemaine(semaine) :
    periode === 'mois'    ? toMois(mois)     :
    toAnnee(annee);

  const totalCA      = chartData.reduce((s, d) => s + d.montant,  0);
  const totalProd    = chartData.reduce((s, d) => s + d.produits, 0);
  const totalFact    = chartData.reduce((s, d) => s + d.factures, 0);
  const { pct, label: varLabel } = variation(chartData);

  const cards = [
    { label: 'Total Produits',      value: fmt.number(stats.totalProduits),     icon: <Inventory2 />,    color: 'purple' },
    { label: 'Total Clients',       value: fmt.number(stats.totalClients),       icon: <People />,        color: 'blue' },
    { label: 'Fournisseurs',        value: fmt.number(stats.totalFournisseurs),  icon: <LocalShipping />, color: 'lime' },
    { label: "Chiffre d'affaires",  value: fmt.currency(stats.chiffreAffaires), icon: <TrendingUp />,    color: 'green' },
    { label: 'Factures en attente', value: fmt.number(stats.facturesEnAttente), icon: <Description />,   color: 'orange' },
    { label: 'Stock faible',        value: fmt.number(stats.stockFaible),       icon: <Warning />,       color: 'red' },
    { label: 'Tâches',              value: fmt.number(stats.totalTaches),       icon: <CheckBox />,      color: 'blue' },
    { label: 'Stagiaires',          value: fmt.number(stats.totalStagaires),    icon: <School />,        color: 'purple' },
  ];

  return (
    <AppLayout title="Dashboard">
      {/* ── KPI Cards ── */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {cards.map((c, i) => (
          <Grid key={c.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard {...c} index={i} />
          </Grid>
        ))}
      </Grid>

      {/* ══════════════════════════════════════════
          GRAPHIQUE ANALYSE DES VENTES
      ══════════════════════════════════════════ */}
      <Paper sx={{ mb: 3, borderRadius: 4, overflow: 'hidden', ...slideUp(120) }}>
        {/* Header du graphique */}
        <Box sx={{
          px: 3, pt: 2.5, pb: 2,
          background: `linear-gradient(135deg, ${alpha(BRAND.purple, 0.04)}, ${alpha(BRAND.blue, 0.03)})`,
          borderBottom: '1px solid', borderColor: 'divider',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box>
              <Typography sx={{ fontWeight: 900, fontSize: 16, color: 'text.primary', lineHeight: 1.2 }}>
                Analyse des ventes
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.3 }}>
                Chiffre d'affaires &amp; volume de ventes · actualisation auto 30s
              </Typography>
            </Box>
            <Box
              onClick={() => loadData(true)}
              sx={{
                cursor: 'pointer', p: 0.75, borderRadius: 2,
                border: `1px solid ${alpha(BRAND.purple, .2)}`,
                backgroundColor: alpha(BRAND.purple, .05),
                display: 'flex', alignItems: 'center', gap: 0.75,
                '&:hover': { backgroundColor: alpha(BRAND.purple, .1) },
                transition: 'background .15s',
                animation: refreshing ? 'spin 1s linear infinite' : 'none',
                '@keyframes spin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
              }}
            >
              <Refresh sx={{ fontSize: 18, color: BRAND.purple }} />
            </Box>
          </Box>

          {/* Tabs période */}
          <Tabs
            value={periode}
            onChange={(_, v) => setPeriode(v)}
            sx={{ minHeight: 34, backgroundColor: '#F1F5F9', borderRadius: 2, p: '3px',
              '& .MuiTabs-indicator': { display: 'none' },
            }}
          >
            {([
              { value: 'jour',    label: 'Jour' },
              { value: 'semaine', label: 'Semaine' },
              { value: 'mois',    label: 'Mois' },
              { value: 'annee',   label: 'Année' },
            ] as const).map(t => (
              <Tab key={t.value} value={t.value} label={t.label}
                sx={{
                  minHeight: 28, fontSize: 12.5, fontWeight: 700, textTransform: 'none',
                  px: 1.75, py: 0, borderRadius: '7px', color: '#64748B',
                  '&.Mui-selected': {
                    color: BRAND.navy,
                    backgroundColor: '#fff',
                    boxShadow: '0 1px 4px rgba(26,26,46,.12)',
                  },
                }}
              />
            ))}
          </Tabs>
        </Box>

        {/* KPI mini */}
        <Box sx={{ px: 3, pt: 2.5, pb: 0, display: 'flex', gap: 2, flexWrap: 'wrap', ...fadeIn(80) }}>
          <MiniKpi
            label="CA période"
            value={fmtY(totalCA) + ' FCFA'}
            sub={`${chartData.length} point${chartData.length > 1 ? 's' : ''}`}
            color={BRAND.purple}
          />
          <MiniKpi
            label="Produits vendus"
            value={String(totalProd)}
            sub="unités"
            color={BRAND.blue}
          />
          {totalFact > 0 && (
            <MiniKpi label="Factures" value={String(totalFact)} color="#1B8A4E" />
          )}
          {/* Variation */}
          <Box sx={{ flex: 1, px: 2.5, py: 2, borderRadius: 3, backgroundColor: alpha(pct >= 0 ? '#1B8A4E' : '#D32F2F', 0.07), border: `1px solid ${alpha(pct >= 0 ? '#1B8A4E' : '#D32F2F', 0.15)}` }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.07em', mb: 0.5 }}>
              Tendance
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {pct > 0 ? <TrendUp sx={{ color: '#1B8A4E', fontSize: 22 }} /> :
               pct < 0 ? <TrendDown sx={{ color: '#D32F2F', fontSize: 22 }} /> :
               <TrendFlat sx={{ color: '#64748B', fontSize: 22 }} />}
              <Typography sx={{ fontSize: 20, fontWeight: 900, color: pct > 0 ? '#1B8A4E' : pct < 0 ? '#D32F2F' : '#64748B', lineHeight: 1.1 }}>
                {varLabel}
              </Typography>
            </Box>
            <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.4 }}>vs période précédente</Typography>
          </Box>
        </Box>

        {/* Graphique */}
        <Box sx={{ px: 2, pt: 2.5, pb: 2, ...fadeIn(120) }}>
          {chartData.length === 0 ? (
            <Box sx={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 1 }}>
              <Typography sx={{ fontSize: 36 }}>📊</Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: 14, fontWeight: 600 }}>Aucune donnée pour cette période</Typography>
            </Box>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={chartData} margin={{ top: 8, right: 24, bottom: 0, left: 8 }}>
                <defs>
                  <linearGradient id="gradCA" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor={BRAND.purple} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={BRAND.purple} stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="gradProd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor={BRAND.blue} stopOpacity={0.9} />
                    <stop offset="100%" stopColor={BRAND.blue} stopOpacity={0.5} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />

                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11.5, fill: '#94A3B8', fontWeight: 600 }}
                  axisLine={false} tickLine={false}
                  interval="preserveStartEnd"
                />

                <YAxis
                  yAxisId="ca"
                  orientation="left"
                  tickFormatter={fmtY}
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false} tickLine={false}
                  width={52}
                />

                <YAxis
                  yAxisId="prod"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false} tickLine={false}
                  width={36}
                />

                <Tooltip content={<CustomTooltip />} cursor={{ stroke: alpha(BRAND.purple, 0.15), strokeWidth: 1, fill: alpha(BRAND.purple, 0.04) }} />

                <Legend
                  iconType="circle" iconSize={8}
                  wrapperStyle={{ fontSize: 12, fontWeight: 700, paddingTop: 12, color: '#64748B' }}
                />

                {/* Area CA */}
                <Area
                  yAxisId="ca"
                  type="monotone"
                  dataKey="montant"
                  name="CA (FCFA)"
                  stroke={BRAND.purple}
                  strokeWidth={2.5}
                  fill="url(#gradCA)"
                  dot={{ fill: BRAND.purple, r: 3, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: BRAND.purple, stroke: '#fff', strokeWidth: 2 }}
                />

                {/* Bar produits */}
                <Bar
                  yAxisId="prod"
                  dataKey="produits"
                  name="Produits vendus"
                  fill="url(#gradProd)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </Box>
      </Paper>

      {/* ── Factures récentes + Top produits ── */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ ...stagger(8, 40) }}>
            <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography sx={{ fontWeight: 800, fontSize: 14 }}>Factures récentes</Typography>
              <Chip label={`${stats.facturesRecentes.length} facture(s)`} size="small" sx={{ fontSize: 11 }} />
            </Box>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {['Numéro', 'Date', 'Client', 'Montant', 'Statut'].map(h => <TableCell key={h}>{h}</TableCell>)}
                </TableRow>
              </TableHead>
              <TableBody>
                {stats.facturesRecentes.length === 0 ? (
                  <TableRow><TableCell colSpan={5} sx={{ textAlign: 'center', py: 4, color: 'text.disabled' }}>Aucune facture</TableCell></TableRow>
                ) : stats.facturesRecentes.map(f => (
                  <TableRow key={f.id}>
                    <TableCell><Typography sx={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 700, color: BRAND.purple }}>{f.numero}</Typography></TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{fmt.date(f.date)}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{f.clientNom}</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: BRAND.blue }}>{fmt.currency(f.montant)}</TableCell>
                    <TableCell>
                      <Chip label={statutLabel[f.statut] ?? f.statut} size="small" sx={{ ...statutColor[f.statut], fontWeight: 700, fontSize: 11 }} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper sx={{ height: '100%', ...stagger(9, 40) }}>
            <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Typography sx={{ fontWeight: 800, fontSize: 14 }}>Top produits (stock)</Typography>
            </Box>
            <Box sx={{ p: 2 }}>
              {stats.topProduits.length === 0 ? (
                <Typography sx={{ color: 'text.disabled', fontSize: 13, textAlign: 'center', py: 4 }}>Aucun produit</Typography>
              ) : stats.topProduits.map((p, i) => (
                <Box key={p.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5, borderBottom: i < stats.topProduits.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                  <Box sx={{ width: 28, height: 28, borderRadius: '50%', background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Typography sx={{ fontSize: 11, fontWeight: 900, color: '#fff' }}>{i + 1}</Typography>
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.type}</Typography>
                    <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{fmt.currency(p.prixUnitaire)} / u.</Typography>
                  </Box>
                  <Chip label={`${p.quantiteStock} u.`} size="small" color="secondary" sx={{ fontWeight: 700, fontSize: 11 }} />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </AppLayout>
  );
}
