import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Box, Button, TextField, Typography, Alert,
  InputAdornment, IconButton, CircularProgress, Paper,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { authApi } from '../lib/api';
import { useAuth } from '../lib/AuthContext';
import { BRAND } from '../lib/theme';
import XavDesignLogo from '../component/XavDesignLogo';
import { scaleIn } from '../lib/animations';

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPwd,  setShowPwd]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const data = await authApi.login(email, password);
      login(data); navigate('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? 'Email ou mot de passe incorrect');
    } finally { setLoading(false); }
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex',
      background: `linear-gradient(135deg, ${BRAND.navy} 0%, #2D1B4E 50%, ${BRAND.blueDark} 100%)`,
      position: 'relative', overflow: 'hidden',
      '&::before': {
        content: '""', position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(123,31,162,.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(21,101,192,.3) 0%, transparent 50%)',
      },
    }}>
      {/* Décorations */}
      <Box sx={{ position: 'absolute', top: '15%', left: '10%', width: 300, height: 300, borderRadius: '50%', border: `1px solid ${alpha('#fff', .05)}` }} />
      <Box sx={{ position: 'absolute', bottom: '10%', right: '8%', width: 200, height: 200, borderRadius: '50%', border: `1px solid ${alpha(BRAND.lime, .1)}` }} />

      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3, position: 'relative', zIndex: 1 }}>
        <Paper elevation={0} sx={{ width: '100%', maxWidth: 420, borderRadius: 4, p: 4.5, border: 'none', ...scaleIn(0, 350) }}>

          {/* Logo */}
          <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
            <XavDesignLogo size="lg" />
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5, textAlign: 'center' }}>
            Connexion
          </Typography>
          <Typography sx={{ fontSize: 14, color: 'text.secondary', mb: 3, textAlign: 'center' }}>
            Bienvenue sur le système de gestion
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Adresse email" type="email" required value={email}
              onChange={e => setEmail(e.target.value)} autoComplete="email" autoFocus
            />

            <TextField
              label="Mot de passe" required value={password}
              onChange={e => setPassword(e.target.value)}
              type={showPwd ? 'text' : 'password'}
              autoComplete="current-password"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setShowPwd(p => !p)} edge="end">
                        {showPwd ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button
              type="submit" variant="contained" size="large" disabled={loading} fullWidth
              sx={{ mt: 1, py: 1.5, fontSize: 15, fontWeight: 800, borderRadius: 2.5,
                background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`,
                '&:hover': { background: `linear-gradient(135deg, ${BRAND.purpleDark}, ${BRAND.blueDark})` },
              }}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Se connecter'}
            </Button>
          </Box>

          <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'center', gap: 1 }}>
            {[BRAND.purple, BRAND.lime, BRAND.blue].map(c => (
              <Box key={c} sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: c }} />
            ))}
          </Box>
          <Typography sx={{ textAlign: 'center', fontSize: 11, color: 'text.disabled', mt: 1 }}>
            Nova Tech Solution © 2026
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
}
