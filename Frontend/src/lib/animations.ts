import type { SxProps, Theme } from '@mui/material/styles';

// ── Keyframe definitions (injectées via sx une seule fois) ──
const kf = {
  fadeIn:    { '@keyframes fadeIn':    { from: { opacity: 0 },                               to: { opacity: 1 } } },
  slideUp:   { '@keyframes slideUp':   { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } } },
  slideLeft: { '@keyframes slideLeft': { from: { opacity: 0, transform: 'translateX(-20px)' },to: { opacity: 1, transform: 'translateX(0)' } } },
  scaleIn:   { '@keyframes scaleIn':   { from: { opacity: 0, transform: 'scale(0.93)' },      to: { opacity: 1, transform: 'scale(1)' } } },
  pulse:     { '@keyframes pulse':     { '0%,100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.06)' } } },
  shimmer: {
    '@keyframes shimmer': {
      '0%':   { backgroundPosition: '-500px 0' },
      '100%': { backgroundPosition: '500px 0' },
    },
  },
};

// ── Animation helpers retournant des sx props ──

export const fadeIn = (delay = 0, duration = 350): SxProps<Theme> => ({
  ...kf.fadeIn,
  animation: `fadeIn ${duration}ms ease-out ${delay}ms both`,
});

export const slideUp = (delay = 0, duration = 380): SxProps<Theme> => ({
  ...kf.slideUp,
  animation: `slideUp ${duration}ms cubic-bezier(.22,1,.36,1) ${delay}ms both`,
});

export const slideLeft = (delay = 0, duration = 360): SxProps<Theme> => ({
  ...kf.slideLeft,
  animation: `slideLeft ${duration}ms cubic-bezier(.22,1,.36,1) ${delay}ms both`,
});

export const scaleIn = (delay = 0, duration = 280): SxProps<Theme> => ({
  ...kf.scaleIn,
  animation: `scaleIn ${duration}ms cubic-bezier(.22,1,.36,1) ${delay}ms both`,
});

// Stagger pour les listes (appliqué par index)
export const stagger = (index: number, base = 60): SxProps<Theme> =>
  slideUp(index * base);

// Transition hover standard
export const hoverLift: SxProps<Theme> = {
  transition: 'transform .2s ease, box-shadow .2s ease',
  '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 24px rgba(28,37,71,.13)' },
};

export const hoverScale: SxProps<Theme> = {
  transition: 'transform .15s ease',
  '&:hover': { transform: 'scale(1.03)' },
};

// Skeleton shimmer
export const shimmerBg: SxProps<Theme> = {
  ...kf.shimmer,
  background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
  backgroundSize: '1000px 100%',
  animation: 'shimmer 1.6s infinite linear',
};

// Pulsing indicator (ex: badge "en direct")
export const pulseAnim: SxProps<Theme> = {
  ...kf.pulse,
  animation: 'pulse 2s ease-in-out infinite',
};

// Page transition wrapper
export const pageEnter: SxProps<Theme> = slideUp(0, 400);
