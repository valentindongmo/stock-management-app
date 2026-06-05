import { createTheme, alpha } from '@mui/material/styles';

// ── Palette extraite du logo XD ──
export const BRAND = {
  purple:      '#7B1FA2',   // violet — lettre X haut
  purpleLight: '#AB47BC',
  purpleDark:  '#4A0072',
  blue:        '#1565C0',   // bleu  — XD bas
  blueLight:   '#42A5F5',
  blueDark:    '#0D47A1',
  lime:        '#AFBB00',   // jaune-vert — lettre D haut
  limeLight:   '#C8D400',
  navy:        '#1A1A2E',   // presque noir du liseré
  white:       '#FFFFFF',
  bg:          '#F4F6F9',
  // dégradés logo
  gradXD:  'linear-gradient(135deg, #7B1FA2 0%, #1565C0 100%)',
  gradTop: 'linear-gradient(135deg, #7B1FA2 0%, #AFBB00 100%)',
};

const theme = createTheme({
  palette: {
    primary: {
      main:         BRAND.purple,
      light:        BRAND.purpleLight,
      dark:         BRAND.purpleDark,
      contrastText: '#fff',
    },
    secondary: {
      main:         BRAND.blue,
      light:        BRAND.blueLight,
      dark:         BRAND.blueDark,
      contrastText: '#fff',
    },
    background: { default: BRAND.bg, paper: BRAND.white },
    text:       { primary: BRAND.navy, secondary: '#64748B' },
    divider:    '#E2E8F0',
    error:      { main: '#D32F2F' },
    success:    { main: '#1B8A4E' },
    warning:    { main: '#D97706' },
  },

  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    button: { fontWeight: 700, textTransform: 'none', letterSpacing: 0.2 },
    h4: { fontWeight: 800 }, h5: { fontWeight: 700 }, h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 600 }, subtitle2: { fontWeight: 600 },
  },

  shape: { borderRadius: 12 },

  components: {
    MuiCssBaseline: {
      styleOverrides: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 999px; }
        @media print {
          body * { visibility: hidden; }
          #invoice-print, #invoice-print * { visibility: visible; }
          #invoice-print { position: absolute; left: 0; top: 0; width: 100%; }
        }
      `,
    },

    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, fontWeight: 700, textTransform: 'none', transition: 'all .2s' },
        contained: {
          '&:hover': { boxShadow: `0 6px 20px ${alpha(BRAND.purple, 0.4)}`, transform: 'translateY(-1px)' },
          '&:active': { transform: 'translateY(0)' },
        },
        outlined: { borderWidth: 2, '&:hover': { borderWidth: 2 } },
        sizeSmall:  { padding: '5px 12px', fontSize: 12 },
        sizeLarge:  { padding: '12px 28px', fontSize: 15 },
      },
    },

    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          border: '1px solid #E2E8F0',
          borderRadius: 16,
          boxShadow: '0 1px 4px rgba(26,26,46,.06)',
          transition: 'box-shadow .2s, transform .2s',
          '&:hover': { boxShadow: '0 4px 20px rgba(26,26,46,.10)' },
        },
      },
    },

    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none', border: '1px solid #E2E8F0', borderRadius: 16 },
      },
    },

    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: `linear-gradient(180deg, ${BRAND.navy} 0%, #12122A 100%)`,
          color: '#fff',
          borderRight: 'none',
          boxShadow: '4px 0 32px rgba(13,20,40,.4)',
        },
      },
    },

    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundColor: '#fff', color: BRAND.navy, borderBottom: '1px solid #E2E8F0' },
      },
    },

    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            fontWeight: 700, fontSize: 11, textTransform: 'uppercase',
            letterSpacing: '0.07em', color: '#64748B',
            backgroundColor: '#F8FAFD', whiteSpace: 'nowrap',
          },
        },
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: { padding: '11px 14px', borderColor: '#F1F5F9', fontSize: 13.5 },
      },
    },

    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'background .12s',
          '&:hover': { backgroundColor: '#F8FAFD' },
          '&:last-child td': { border: 0 },
        },
      },
    },

    MuiTextField: {
      defaultProps: { size: 'small', fullWidth: true },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: BRAND.purple, borderWidth: 2 },
          },
          '& .MuiInputLabel-root.Mui-focused': { color: BRAND.purple },
        },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: BRAND.purple, borderWidth: 2 },
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 700, fontSize: 11.5, height: 24, borderRadius: 6 },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 20, boxShadow: '0 24px 64px rgba(26,26,46,.25)' },
      },
    },

    MuiTabs: {
      styleOverrides: {
        root: { backgroundColor: '#F1F5F9', borderRadius: 12, padding: '4px', minHeight: 40 },
        indicator: { backgroundColor: 'transparent', height: '100%', borderRadius: 9, top: 0, zIndex: 0 },
      },
    },

    MuiTab: {
      styleOverrides: {
        root: {
          fontWeight: 700, fontSize: 13, textTransform: 'none', minHeight: 36,
          borderRadius: 9, zIndex: 1, color: '#64748B',
          '&.Mui-selected': { color: BRAND.navy, backgroundColor: '#fff', boxShadow: '0 1px 4px rgba(26,26,46,.12)' },
        },
      },
    },

    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 10, margin: '1px 8px', padding: '9px 12px',
          color: alpha('#fff', 0.6), transition: 'all .15s',
          '&:hover': { backgroundColor: alpha('#fff', 0.07), color: '#fff' },
          '&.Mui-selected': {
            background: `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`,
            color: '#fff',
            boxShadow: `0 4px 16px ${alpha(BRAND.purple, 0.5)}`,
            '&:hover': { background: `linear-gradient(135deg, ${BRAND.purpleDark}, ${BRAND.blueDark})` },
            '& .MuiListItemIcon-root': { color: '#fff' },
          },
        },
      },
    },

    MuiListItemIcon: {
      styleOverrides: { root: { color: alpha('#fff', 0.5), minWidth: 36 } },
    },

    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 999, height: 6, backgroundColor: '#E2E8F0' },
        bar: { borderRadius: 999 },
      },
    },

    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 12, fontWeight: 600, fontSize: 13.5 },
      },
    },
  },
});

export default theme;
