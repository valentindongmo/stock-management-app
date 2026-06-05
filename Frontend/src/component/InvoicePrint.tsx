import { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Dialog, DialogContent, IconButton,
} from '@mui/material';
import { Print, Close } from '@mui/icons-material';
import { facturesApi } from '../lib/api';
import type { Facture } from '../lib/types';

interface Props { facture: Facture; open: boolean; onClose: () => void; onPrinted?: () => void; }

// ── Montant en lettres (Français / FCFA) ──────────────────────────────────────
const U = ['', 'UN', 'DEUX', 'TROIS', 'QUATRE', 'CINQ', 'SIX', 'SEPT', 'HUIT', 'NEUF',
  'DIX', 'ONZE', 'DOUZE', 'TREIZE', 'QUATORZE', 'QUINZE', 'SEIZE', 'DIX-SEPT', 'DIX-HUIT', 'DIX-NEUF'];
const T = ['', '', 'VINGT', 'TRENTE', 'QUARANTE', 'CINQUANTE', 'SOIXANTE', 'SOIXANTE', 'QUATRE-VINGT', 'QUATRE-VINGT'];

function below100(n: number): string {
  if (n < 20) return U[n];
  const t = Math.floor(n / 10), u = n % 10;
  if (t === 7) return u === 0 ? 'SOIXANTE-DIX' : `SOIXANTE-${U[10 + u]}`;
  if (t === 9) return u === 0 ? 'QUATRE-VINGT-DIX' : `QUATRE-VINGT-${U[10 + u]}`;
  const suffix = u === 0 && t === 8 ? 'S' : '';
  const link   = u === 1 && t !== 8 ? '-ET-' : u === 0 ? '' : '-';
  return `${T[t]}${suffix}${u === 0 ? '' : link + U[u]}`;
}
function below1000(n: number): string {
  if (n < 100) return below100(n);
  const h = Math.floor(n / 100), r = n % 100;
  const cent = h === 1 ? 'CENT' : `${U[h]}-CENT`;
  return r === 0 ? `${cent}${h > 1 ? 'S' : ''}` : `${cent}-${below100(r)}`;
}
function toWords(n: number): string {
  if (n === 0) return 'ZÉRO';
  const parts: string[] = [];
  if (n >= 1_000_000) { const m = Math.floor(n / 1_000_000); parts.push(m === 1 ? 'UN MILLION' : `${below1000(m)} MILLIONS`); n %= 1_000_000; }
  if (n >= 1_000)     { const k = Math.floor(n / 1_000);     parts.push(k === 1 ? 'MILLE' : `${below1000(k)} MILLE`); n %= 1_000; }
  if (n > 0) parts.push(below1000(n));
  return parts.join(' ');
}

const fmtNum = (n: number) =>
  Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function fmtInvoiceDate(d: string) {
  const dt = new Date(d);
  return `Dschang le ${String(dt.getDate()).padStart(2, '0')} / ${String(dt.getMonth() + 1).padStart(2, '0')} / ${dt.getFullYear()}`;
}

function buildDescription(facture: Facture): string {
  if (!facture.lignes?.length) return 'des prestations';
  const types = [...new Set(facture.lignes.map(l => l.produitType.toLowerCase()))];
  return `des ${types.join(', ')}`;
}

// ── Charge une image et la retourne en base64 data-URL ────────────────────────
async function toBase64(url: string): Promise<string> {
  const res  = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// ── HTML complet de la facture ────────────────────────────────────────────────
function buildHTML(facture: Facture, headerSrc: string): string {
  const total       = facture.lignes?.reduce((s, l) => s + Number(l.montant), 0) ?? Number(facture.montant);
  const montantMots = `${toWords(Math.round(total))} Franc CFA`;
  const description = buildDescription(facture);

  const lignesHTML = (facture.lignes ?? []).map(l => `
    <tr>
      <td style="text-align:center">${l.quantite}</td>
      <td style="text-align:left">${l.produitType}</td>
      <td style="text-align:center">${fmtNum(l.prixUnitaire)}</td>
      <td style="text-align:center;font-weight:700">${fmtNum(l.montant)}</td>
    </tr>`).join('');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Facture ${facture.numero}</title>
  <style>
    *  { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:"Times New Roman",Times,serif; background:#fff; color:#1a1a2e; }
    img.header { display:block; width:100%; }
    .body  { padding:28px 52px 52px 52px; }
    .date  { text-align:right; font-size:13.5px; margin-bottom:28px; }
    .titre { text-align:center; font-size:18px; font-weight:700; text-decoration:underline;
             text-transform:uppercase; letter-spacing:1.5px; margin-bottom:28px; }
    .doit  { font-size:15px; font-weight:700; font-style:italic; margin-bottom:14px; }
    .objet { text-align:center; font-size:14px; font-weight:600; margin-bottom:28px; }
    table  { width:100%; border-collapse:collapse; margin-bottom:32px; }
    th, td { border:1px solid #555; padding:6px 10px;
             font-family:"Times New Roman",Times,serif; font-size:13px; }
    th { font-weight:700; text-align:center; background:#fff; }
    .arrete { font-size:13.5px; margin-bottom:70px; }
    .gerant        { display:flex; justify-content:flex-end; }
    .gerant-inner  { text-align:center; min-width:170px; }
    .gerant-label  { font-size:14px; font-weight:700; margin-bottom:60px; }
    .gerant-line   { border-bottom:1.5px solid #444; width:100%; }
    @page  { margin:8mm 12mm; size:A4 portrait; }
  </style>
</head>
<body>
  <img class="header" src="${headerSrc}" alt="Entête Xav-Design" />
  <div class="body">
    <div class="date">${fmtInvoiceDate(facture.date)}</div>
    <div class="titre">Facture N° ${facture.numero}</div>
    <div class="doit">Doit&nbsp;: ${facture.clientNom}</div>
    <div class="objet">Pour la fourniture ${description}</div>
    <table>
      <thead>
        <tr>
          <th style="width:10%">Qté</th>
          <th style="width:46%">Désignation</th>
          <th style="width:22%">Prix Unitaire</th>
          <th style="width:22%">Prix Total</th>
        </tr>
      </thead>
      <tbody>
        ${lignesHTML}
        <tr>
          <td colspan="2" style="text-align:center;font-weight:900;font-size:14px">TOTAL</td>
          <td colspan="2" style="text-align:center;font-weight:900;font-size:15px">${fmtNum(total)}</td>
        </tr>
      </tbody>
    </table>
    <div class="arrete">
      Arrêté la présente <strong>FACTURE</strong> à la somme de <strong>${montantMots}</strong>
    </div>
    <div class="gerant">
      <div class="gerant-inner">
        <div class="gerant-label">Le gérant</div>
        <div class="gerant-line"></div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

// ══════════════════════════════════════════════════════════════════════════════
export default function InvoicePrint({ facture, open, onClose, onPrinted }: Props) {
  const [headerB64, setHeaderB64] = useState<string>('');

  // Pré-charge l'image en base64 dès le montage → aucune requête réseau à l'impression
  useEffect(() => {
    const url = `${window.location.origin}/${encodeURIComponent('Screenshot from 2026-06-04 08-00-03.png')}`;
    toBase64(url).then(setHeaderB64).catch(() => setHeaderB64(url));
  }, []);

  // HTML utilisé à la fois pour l'aperçu et l'impression
  const headerSrc = headerB64 || `${window.location.origin}/${encodeURIComponent('Screenshot from 2026-06-04 08-00-03.png')}`;
  const html = buildHTML(facture, headerSrc);

  const handlePrint = async () => {
    // Confirme la vente → SORTIE stock + statut PAYEE (idempotent)
    try {
      await facturesApi.confirmerImpression(facture.id);
      onPrinted?.(); // notifie la page parente pour recharger la liste
    } catch { /* stock déjà traité ou erreur réseau */ }

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:0;height:0;border:none;';
    document.body.appendChild(iframe);

    const cleanup = () =>
      setTimeout(() => { if (document.body.contains(iframe)) document.body.removeChild(iframe); }, 2000);

    // iframe.onload est plus fiable que img.onload avec document.write
    iframe.onload = () => {
      setTimeout(() => {           // 150 ms pour laisser le moteur de rendu finaliser
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        cleanup();
      }, 150);
    };

    const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
    if (!doc) { document.body.removeChild(iframe); return; }
    doc.open();
    doc.write(html);  // l'image est base64 → aucune requête réseau
    doc.close();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth
      slotProps={{ paper: { sx: { borderRadius: 3, overflow: 'hidden' } } }}
    >
      {/* Barre de contrôle */}
      <Box sx={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        px: 3, py: 1.5, borderBottom: '1px solid #E2E8F0', background: '#F8FAFD', flexShrink: 0,
      }}>
        <Typography sx={{ fontWeight: 800, fontSize: 14 }}>Aperçu de la facture</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            startIcon={<Print />} variant="contained" size="small"
            onClick={handlePrint} disabled={!headerB64}
            sx={{ fontWeight: 700 }}
          >
            {headerB64 ? 'Imprimer' : 'Chargement…'}
          </Button>
          <IconButton size="small" onClick={onClose}><Close fontSize="small" /></IconButton>
        </Box>
      </Box>

      {/* Aperçu iframe — identique à l'impression */}
      <DialogContent sx={{ p: 0, background: '#C8CDD8' }}>
        <Box
          component="iframe"
          srcDoc={html}
          title="Aperçu facture"
          sx={{ display: 'block', width: '100%', height: '75vh', border: 'none' }}
        />
      </DialogContent>
    </Dialog>
  );
}
