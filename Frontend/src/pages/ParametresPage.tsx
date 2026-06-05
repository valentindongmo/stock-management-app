import { useRef, useState, type ChangeEvent } from 'react';
import {
  Box, Typography, Avatar, Button, TextField, Paper, Chip,
  Divider, Tab, Tabs, InputAdornment, IconButton, LinearProgress, Grid,
} from '@mui/material';
import {
  CameraAlt, Visibility, VisibilityOff, PersonOutlined, LockOutlined,
  InfoOutlined, CheckCircleOutlined, EmailOutlined, PhoneOutlined,
  BadgeOutlined, CalendarTodayOutlined, StorageOutlined, CodeOutlined,
  LayersOutlined,
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import AppLayout from '../layout/AppLayout';
import Toasts from '../ui/Toast';
import { useAuth } from '../lib/AuthContext';
import { utilisateursApi } from '../lib/api';
import { useToast } from '../lib/useToast';
import { BRAND } from '../lib/theme';
import { slideUp, fadeIn } from '../lib/animations';

const PHOTO_KEY = (id: number) => `xav_photo_${id}`;

function passwordStrength(pw: string): { level: number; label: string; color: string } {
  if (!pw) return { level: 0, label: '', color: '' };
  let score = 0;
  if (pw.length >= 6)  score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { level: 20, label: 'Très faible', color: '#EF5350' };
  if (score === 2) return { level: 45, label: 'Faible',     color: '#FF9800' };
  if (score === 3) return { level: 65, label: 'Moyen',      color: '#FDD835' };
  if (score === 4) return { level: 85, label: 'Fort',       color: '#66BB6A' };
  return { level: 100, label: 'Très fort', color: '#1B8A4E' };
}

const ROLE_COLOR: Record<string, { bg: string; color: string }> = {
  ADMIN:   { bg: alpha(BRAND.purple, 0.12), color: BRAND.purple },
  MANAGER: { bg: alpha(BRAND.blue,   0.12), color: BRAND.blue },
};
const roleStyle = (role: string) => ROLE_COLOR[role] ?? { bg: alpha('#1B8A4E', 0.12), color: '#1B8A4E' };

interface InfoFieldProps { icon: React.ReactNode; label: string; value: string; }
function InfoField({ icon, label, value }: InfoFieldProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.2, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Box sx={{ color: BRAND.purple, display: 'flex', flexShrink: 0 }}>{icon}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</Typography>
        <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value || '—'}</Typography>
      </Box>
    </Box>
  );
}

export default function ParametresPage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const savedPhoto = user ? localStorage.getItem(PHOTO_KEY(user.id)) : null;
  const [photo, setPhoto] = useState<string | null>(savedPhoto);

  const [tab, setTab] = useState(0);

  // Profil form
  const [profil, setProfil] = useState({ nom: user?.nom ?? '', prenom: user?.prenom ?? '', email: user?.email ?? '', tel: '' });
  const [profilPwd, setProfilPwd] = useState('');
  const [savingProfil, setSavingProfil] = useState(false);

  // Sécurité form
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [showPwd, setShowPwd] = useState({ current: false, next: false, confirm: false });
  const [savingPwd, setSavingPwd] = useState(false);

  const strength = passwordStrength(pwd.next);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Photo trop lourde (max 2 Mo)'); return; }
    const reader = new FileReader();
    reader.onload = ev => {
      const b64 = ev.target?.result as string;
      localStorage.setItem(PHOTO_KEY(user.id), b64);
      setPhoto(b64);
      toast.success('Photo de profil mise à jour');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProfil = async () => {
    if (!user) return;
    if (!profil.nom.trim() || !profil.prenom.trim() || !profil.email.trim()) {
      toast.error('Nom, prénom et email sont obligatoires'); return;
    }
    if (!profilPwd) { toast.error('Confirmez avec votre mot de passe'); return; }
    setSavingProfil(true);
    try {
      await utilisateursApi.update(user.id, {
        nom: profil.nom, prenom: profil.prenom, email: profil.email,
        tel: profil.tel, password: profilPwd, roleId: null,
      });
      updateUser({ nom: profil.nom, prenom: profil.prenom, email: profil.email });
      setProfilPwd('');
      toast.success('Profil mis à jour avec succès');
    } catch {
      toast.error('Erreur — vérifiez votre mot de passe');
    } finally { setSavingProfil(false); }
  };

  const handleSavePwd = async () => {
    if (!user) return;
    if (!pwd.current) { toast.error('Entrez votre mot de passe actuel'); return; }
    if (pwd.next.length < 6) { toast.error('Le nouveau mot de passe doit faire au moins 6 caractères'); return; }
    if (pwd.next !== pwd.confirm) { toast.error('Les mots de passe ne correspondent pas'); return; }
    setSavingPwd(true);
    try {
      await utilisateursApi.update(user.id, {
        nom: user.nom, prenom: user.prenom, email: user.email,
        tel: profil.tel, password: pwd.next, roleId: null,
      });
      setPwd({ current: '', next: '', confirm: '' });
      toast.success('Mot de passe changé avec succès');
    } catch {
      toast.error('Erreur — vérifiez votre mot de passe actuel');
    } finally { setSavingPwd(false); }
  };

  const initials = `${user?.prenom?.[0] ?? ''}${user?.nom?.[0] ?? ''}`.toUpperCase();
  const rs = roleStyle(user?.role ?? '');

  return (
    <AppLayout title="Paramètres">
      <Toasts toasts={toast.toasts} />

      {/* ── Hero Banner ── */}
      <Paper
        sx={{
          mb: 3, overflow: 'hidden', borderRadius: 4,
          background: `linear-gradient(135deg, ${BRAND.purpleDark} 0%, ${BRAND.purple} 45%, ${BRAND.blue} 100%)`,
          border: 'none', ...slideUp(0),
        }}
      >
        <Box sx={{ p: { xs: 3, md: 4 }, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          {/* Avatar cliquable */}
          <Box sx={{ position: 'relative', flexShrink: 0, cursor: 'pointer' }} onClick={() => fileRef.current?.click()}>
            <Avatar
              src={photo ?? undefined}
              sx={{
                width: 90, height: 90, fontSize: 28, fontWeight: 900,
                background: photo ? 'transparent' : `linear-gradient(135deg, ${alpha('#fff',0.3)}, ${alpha('#fff',0.1)})`,
                border: '3px solid rgba(255,255,255,.35)',
                boxShadow: '0 8px 32px rgba(0,0,0,.25)',
                color: '#fff',
              }}
            >{initials}</Avatar>
            <Box sx={{
              position: 'absolute', inset: 0, borderRadius: '50%', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              background: 'rgba(0,0,0,.45)', opacity: 0, transition: 'opacity .2s',
              '&:hover': { opacity: 1 },
            }}>
              <CameraAlt sx={{ color: '#fff', fontSize: 22 }} />
            </Box>
          </Box>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoChange} />

          {/* Infos hero */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 0.5 }}>
              <Typography sx={{ fontSize: { xs: 20, md: 24 }, fontWeight: 900, color: '#fff', lineHeight: 1.2 }}>
                {user?.prenom} {user?.nom}
              </Typography>
              <Chip
                label={user?.role}
                size="small"
                sx={{ fontWeight: 800, fontSize: 10.5, height: 22, backgroundColor: 'rgba(255,255,255,.18)', color: '#fff', border: '1px solid rgba(255,255,255,.3)' }}
              />
            </Box>
            <Typography sx={{ fontSize: 13.5, color: 'rgba(255,255,255,.72)', mb: 1.5 }}>
              {user?.email}
            </Typography>
            <Button
              size="small"
              onClick={() => fileRef.current?.click()}
              startIcon={<CameraAlt sx={{ fontSize: '16px !important' }} />}
              sx={{
                backgroundColor: 'rgba(255,255,255,.15)', color: '#fff', borderRadius: 2,
                fontSize: 12, fontWeight: 700, border: '1px solid rgba(255,255,255,.25)',
                '&:hover': { backgroundColor: 'rgba(255,255,255,.25)' },
              }}
            >
              Changer la photo
            </Button>
          </Box>

          {/* Badges hero */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, flexDirection: 'column', gap: 1.5, alignItems: 'flex-end' }}>
            {[
              { icon: <CheckCircleOutlined sx={{ fontSize: 15 }} />, label: 'Compte actif' },
              { icon: <StorageOutlined sx={{ fontSize: 15 }} />, label: 'Gestion Xav-Design' },
            ].map(b => (
              <Box key={b.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, backgroundColor: 'rgba(255,255,255,.12)', px: 1.5, py: 0.5, borderRadius: 20, border: '1px solid rgba(255,255,255,.2)' }}>
                <Box sx={{ color: 'rgba(255,255,255,.8)', display: 'flex' }}>{b.icon}</Box>
                <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,.85)', fontWeight: 600 }}>{b.label}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Paper>

      <Grid container spacing={3}>
        {/* ── Colonne gauche : carte info ── */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ borderRadius: 4, overflow: 'hidden', ...slideUp(60) }}>
            <Box sx={{ px: 2, py: 1.5, background: `linear-gradient(135deg, ${alpha(BRAND.purple,.07)}, ${alpha(BRAND.blue,.05)})`, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Typography sx={{ fontWeight: 800, fontSize: 13, color: 'text.primary' }}>Informations du compte</Typography>
            </Box>
            <Box sx={{ px: 2.5, py: 1, pb: 2 }}>
              <InfoField icon={<PersonOutlined sx={{ fontSize: 18 }} />}  label="Nom complet"  value={`${user?.prenom ?? ''} ${user?.nom ?? ''}`} />
              <InfoField icon={<EmailOutlined sx={{ fontSize: 18 }} />}   label="Adresse email" value={user?.email ?? ''} />
              <InfoField icon={<BadgeOutlined sx={{ fontSize: 18 }} />}   label="Rôle"         value={user?.role ?? ''} />
              <InfoField icon={<CalendarTodayOutlined sx={{ fontSize: 18 }} />} label="ID utilisateur" value={`#${user?.id ?? ''}`} />
            </Box>

            <Divider />

            <Box sx={{ p: 2.5 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Rôle & accès</Typography>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 2, py: 1, borderRadius: 3, backgroundColor: rs.bg }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: rs.color }} />
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: rs.color }}>{user?.role}</Typography>
              </Box>
              <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 1.5, lineHeight: 1.6 }}>
                {user?.role === 'ADMIN'
                  ? 'Accès complet à toutes les fonctionnalités de l\'application.'
                  : 'Accès limité selon les permissions assignées.'}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* ── Colonne droite : tabs ── */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ borderRadius: 4, overflow: 'hidden', ...slideUp(120) }}>
            {/* Tabs */}
            <Box sx={{ px: 2, pt: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ minHeight: 40, '& .MuiTabs-root': { p: 0 } }}>
                {[
                  { label: 'Mon profil',   icon: <PersonOutlined sx={{ fontSize: 16 }} /> },
                  { label: 'Sécurité',     icon: <LockOutlined   sx={{ fontSize: 16 }} /> },
                  { label: 'Application',  icon: <InfoOutlined   sx={{ fontSize: 16 }} /> },
                ].map((t, i) => (
                  <Tab
                    key={t.label}
                    value={i}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        {t.icon}
                        <span>{t.label}</span>
                      </Box>
                    }
                    sx={{ fontSize: 13, fontWeight: 700, minHeight: 40, textTransform: 'none', px: 2 }}
                  />
                ))}
              </Tabs>
            </Box>

            {/* ── Tab 0 : Profil ── */}
            {tab === 0 && (
              <Box sx={{ p: 3, ...fadeIn(0) }}>
                <Typography sx={{ fontSize: 15, fontWeight: 800, mb: 0.5 }}>Informations personnelles</Typography>
                <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 3 }}>
                  Modifiez vos informations. Un mot de passe est requis pour confirmer.
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  <Grid container spacing={2}>
                    <Grid size={6}>
                      <TextField
                        label="Prénom *" value={profil.prenom}
                        onChange={e => setProfil(p => ({ ...p, prenom: e.target.value }))}
                        slotProps={{ input: { startAdornment: <InputAdornment position="start"><PersonOutlined sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> } }}
                      />
                    </Grid>
                    <Grid size={6}>
                      <TextField
                        label="Nom *" value={profil.nom}
                        onChange={e => setProfil(p => ({ ...p, nom: e.target.value }))}
                      />
                    </Grid>
                  </Grid>

                  <TextField
                    label="Adresse email *" type="email" value={profil.email}
                    onChange={e => setProfil(p => ({ ...p, email: e.target.value }))}
                    slotProps={{ input: { startAdornment: <InputAdornment position="start"><EmailOutlined sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> } }}
                  />

                  <TextField
                    label="Téléphone" value={profil.tel}
                    onChange={e => setProfil(p => ({ ...p, tel: e.target.value }))}
                    slotProps={{ input: { startAdornment: <InputAdornment position="start"><PhoneOutlined sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> } }}
                  />

                  <Divider />

                  <Box>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: 'text.secondary', mb: 1 }}>
                      Confirmez avec votre mot de passe actuel *
                    </Typography>
                    <TextField
                      label="Mot de passe actuel" type="password" value={profilPwd}
                      onChange={e => setProfilPwd(e.target.value)}
                      slotProps={{ input: { startAdornment: <InputAdornment position="start"><LockOutlined sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> } }}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      variant="contained" onClick={handleSaveProfil} disabled={savingProfil}
                      sx={{ px: 4, fontWeight: 800, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})` }}
                    >
                      {savingProfil ? 'Enregistrement...' : 'Enregistrer les modifications'}
                    </Button>
                  </Box>
                </Box>
              </Box>
            )}

            {/* ── Tab 1 : Sécurité ── */}
            {tab === 1 && (
              <Box sx={{ p: 3, ...fadeIn(0) }}>
                <Typography sx={{ fontSize: 15, fontWeight: 800, mb: 0.5 }}>Changer le mot de passe</Typography>
                <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 3 }}>
                  Utilisez un mot de passe fort d'au moins 8 caractères.
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {/* Mot de passe actuel */}
                  <TextField
                    label="Mot de passe actuel *" type={showPwd.current ? 'text' : 'password'}
                    value={pwd.current} onChange={e => setPwd(p => ({ ...p, current: e.target.value }))}
                    slotProps={{
                      input: {
                        startAdornment: <InputAdornment position="start"><LockOutlined sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment>,
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton size="small" onClick={() => setShowPwd(s => ({ ...s, current: !s.current }))}>
                              {showPwd.current ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />

                  {/* Nouveau mot de passe */}
                  <Box>
                    <TextField
                      label="Nouveau mot de passe *" type={showPwd.next ? 'text' : 'password'}
                      value={pwd.next} onChange={e => setPwd(p => ({ ...p, next: e.target.value }))}
                      slotProps={{
                        input: {
                          startAdornment: <InputAdornment position="start"><LockOutlined sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment>,
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton size="small" onClick={() => setShowPwd(s => ({ ...s, next: !s.next }))}>
                                {showPwd.next ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                    {pwd.next && (
                      <Box sx={{ mt: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>Force du mot de passe</Typography>
                          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: strength.color }}>{strength.label}</Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate" value={strength.level}
                          sx={{ '& .MuiLinearProgress-bar': { backgroundColor: strength.color } }}
                        />
                      </Box>
                    )}
                  </Box>

                  {/* Confirmer */}
                  <TextField
                    label="Confirmer le nouveau mot de passe *" type={showPwd.confirm ? 'text' : 'password'}
                    value={pwd.confirm} onChange={e => setPwd(p => ({ ...p, confirm: e.target.value }))}
                    error={!!pwd.confirm && pwd.next !== pwd.confirm}
                    helperText={pwd.confirm && pwd.next !== pwd.confirm ? 'Les mots de passe ne correspondent pas' : ''}
                    slotProps={{
                      input: {
                        startAdornment: <InputAdornment position="start"><LockOutlined sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment>,
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton size="small" onClick={() => setShowPwd(s => ({ ...s, confirm: !s.confirm }))}>
                              {showPwd.confirm ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />

                  {/* Conseils */}
                  <Box sx={{ p: 2, borderRadius: 3, backgroundColor: alpha(BRAND.blue, 0.05), border: `1px solid ${alpha(BRAND.blue, 0.15)}` }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: BRAND.blue, mb: 1 }}>Conseils pour un mot de passe fort :</Typography>
                    {[
                      'Au moins 8 caractères',
                      'Mélangez majuscules et minuscules',
                      'Incluez des chiffres et des symboles',
                      'Évitez les informations personnelles',
                    ].map(tip => (
                      <Box key={tip} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Box sx={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: BRAND.blue, flexShrink: 0 }} />
                        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{tip}</Typography>
                      </Box>
                    ))}
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      variant="contained" onClick={handleSavePwd} disabled={savingPwd}
                      sx={{ px: 4, fontWeight: 800, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})` }}
                    >
                      {savingPwd ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
                    </Button>
                  </Box>
                </Box>
              </Box>
            )}

            {/* ── Tab 2 : Application ── */}
            {tab === 2 && (
              <Box sx={{ p: 3, ...fadeIn(0) }}>
                <Typography sx={{ fontSize: 15, fontWeight: 800, mb: 0.5 }}>À propos de l'application</Typography>
                <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 3 }}>
                  Informations techniques et légales de Gestion Xav-Design.
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {/* App card */}
                  <Box sx={{ p: 2.5, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(BRAND.purple,.06)}, ${alpha(BRAND.blue,.04)})`, border: `1px solid ${alpha(BRAND.purple,.12)}` }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Box sx={{ width: 48, height: 48, borderRadius: 2.5, background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <LayersOutlined sx={{ color: '#fff', fontSize: 24 }} />
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 900, fontSize: 16, color: 'text.primary' }}>Gestion Xav-Design</Typography>
                        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Système de gestion de stock</Typography>
                      </Box>
                      <Box sx={{ ml: 'auto' }}>
                        <Chip label="v1.0.0" size="small" sx={{ fontWeight: 800, backgroundColor: alpha(BRAND.purple,.1), color: BRAND.purple }} />
                      </Box>
                    </Box>

                    {[
                      { label: 'Entreprise', value: 'Xav-Design' },
                      { label: 'Développé par', value: 'Nova Tech Solution' },
                      { label: 'Environnement', value: 'Production' },
                    ].map(r => (
                      <Box key={r.label} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75, borderTop: `1px solid ${alpha(BRAND.purple,.08)}` }}>
                        <Typography sx={{ fontSize: 13, color: 'text.secondary', fontWeight: 600 }}>{r.label}</Typography>
                        <Typography sx={{ fontSize: 13, fontWeight: 700, color: 'text.primary' }}>{r.value}</Typography>
                      </Box>
                    ))}
                  </Box>

                  {/* Stack technique */}
                  <Box sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 800, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CodeOutlined sx={{ fontSize: 18, color: BRAND.blue }} /> Stack technique
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {[
                        { label: 'Spring Boot 4', color: BRAND.blue },
                        { label: 'Java 17', color: '#E65100' },
                        { label: 'PostgreSQL', color: '#336791' },
                        { label: 'React 19', color: '#61DAFB', textColor: '#0D47A1' },
                        { label: 'TypeScript', color: '#3178C6' },
                        { label: 'MUI v7', color: BRAND.blue },
                        { label: 'Vite 8', color: '#646CFF' },
                      ].map(t => (
                        <Chip
                          key={t.label} label={t.label} size="small"
                          sx={{ fontWeight: 700, fontSize: 12, backgroundColor: alpha(t.color, 0.1), color: t.textColor ?? t.color, border: `1px solid ${alpha(t.color, 0.2)}` }}
                        />
                      ))}
                    </Box>
                  </Box>

                  {/* Serveurs */}
                  <Box sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 800, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <StorageOutlined sx={{ fontSize: 18, color: BRAND.purple }} /> Configuration serveur
                    </Typography>
                    {[
                      { label: 'API Backend',  value: 'localhost:5555', ok: true },
                      { label: 'Base de données', value: 'PostgreSQL — port 5433', ok: true },
                      { label: 'Frontend',     value: 'localhost:5173', ok: true },
                    ].map(s => (
                      <Box key={s.label} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 0.75, borderTop: `1px solid ${alpha(BRAND.purple,.06)}` }}>
                        <Typography sx={{ fontSize: 13, color: 'text.secondary', fontWeight: 600 }}>{s.label}</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: s.ok ? '#1B8A4E' : '#EF5350' }} />
                          <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: 'text.primary', fontFamily: 'monospace' }}>{s.value}</Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </AppLayout>
  );
}
