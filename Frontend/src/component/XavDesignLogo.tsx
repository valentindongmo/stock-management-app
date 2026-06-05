import { Box, Typography } from '@mui/material';
import { BRAND } from '../lib/theme';

interface Props { size?: 'sm' | 'md' | 'lg'; dark?: boolean; }

export default function XavDesignLogo({ size = 'md', dark = false }: Props) {
  const scales = { sm: 0.55, md: 0.85, lg: 1.25 };
  const s = scales[size];

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 * s, userSelect: 'none' }}>
      {/* Icône XD */}
      <Box sx={{
        width: 44 * s, height: 44 * s, borderRadius: `${10 * s}px`, flexShrink: 0,
        background: `linear-gradient(135deg, ${BRAND.purple} 0%, ${BRAND.lime} 50%, ${BRAND.blue} 100%)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 ${4 * s}px ${16 * s}px rgba(123,31,162,.4)`,
        position: 'relative', overflow: 'hidden',
        '&::before': {
          content: '""', position: 'absolute', top: '50%', left: 0, right: 0, height: '2px',
          background: 'rgba(255,255,255,0.25)', transform: 'rotate(-10deg)',
        },
      }}>
        <Typography sx={{
          fontWeight: 900,
          fontSize: 18 * s,
          color: '#fff',
          lineHeight: 1,
          fontFamily: '"Inter", sans-serif',
          textShadow: '0 1px 3px rgba(0,0,0,.3)',
          letterSpacing: '-0.5px',
        }}>
          XD
        </Typography>
      </Box>
      {/* Texte */}
      <Box>
        <Typography sx={{
          fontWeight: 900,
          fontSize: 16 * s,
          lineHeight: 1.1,
          letterSpacing: '-0.3px',
          background: dark
            ? `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`
            : `linear-gradient(135deg, ${BRAND.purple}, ${BRAND.blue})`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          Xav-Design
        </Typography>
        <Typography sx={{ fontSize: 9.5 * s, fontWeight: 600, color: dark ? 'rgba(255,255,255,.45)' : 'text.secondary', letterSpacing: '0.05em' }}>
          Sérigraphie • Broderie • Impression
        </Typography>
      </Box>
    </Box>
  );
}
