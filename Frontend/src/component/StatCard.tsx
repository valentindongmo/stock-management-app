import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { hoverLift } from '../lib/animations';

interface Colors { icon: string; bg: string; gradient: string; }
const palette: Record<string, Colors> = {
  purple: { icon: '#7B1FA2', bg: alpha('#7B1FA2', .1),  gradient: 'linear-gradient(135deg, #7B1FA2, #AB47BC)' },
  blue:   { icon: '#1565C0', bg: alpha('#1565C0', .1),  gradient: 'linear-gradient(135deg, #1565C0, #42A5F5)' },
  lime:   { icon: '#6B7A00', bg: alpha('#AFBB00', .12), gradient: 'linear-gradient(135deg, #7B8A00, #AFBB00)' },
  green:  { icon: '#1B8A4E', bg: alpha('#1B8A4E', .1),  gradient: 'linear-gradient(135deg, #1B8A4E, #43A047)' },
  orange: { icon: '#D97706', bg: alpha('#D97706', .1),  gradient: 'linear-gradient(135deg, #D97706, #F59E0B)' },
  red:    { icon: '#D32F2F', bg: alpha('#D32F2F', .1),  gradient: 'linear-gradient(135deg, #D32F2F, #EF5350)' },
};

interface Props { label: string; value: string | number; icon: ReactNode; color?: string; sub?: string; index?: number; }

export default function StatCard({ label, value, icon, color = 'purple', sub }: Props) {
  const c = palette[color] ?? palette.purple;
  return (
    <Box sx={{
      backgroundColor: '#fff', borderRadius: 3, border: '1px solid #E2E8F0',
      p: 2.5, display: 'flex', alignItems: 'center', gap: 2,
      boxShadow: '0 1px 4px rgba(26,26,46,.05)', cursor: 'default', ...hoverLift,
    }}>
      <Box sx={{
        width: 50, height: 50, borderRadius: 2.5, flexShrink: 0,
        background: c.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 6px 20px ${alpha(c.icon, .35)}`,
        color: '#fff', '& svg': { fontSize: 24 },
      }}>
        {icon}
      </Box>
      <Box>
        <Box sx={{ fontSize: '1.5rem', fontWeight: 900, color: 'text.primary', lineHeight: 1.2 }}>{value}</Box>
        <Box sx={{ fontSize: 12.5, fontWeight: 600, color: 'text.secondary', mt: 0.2 }}>{label}</Box>
        {sub && <Box sx={{ fontSize: 11, color: 'text.disabled', mt: 0.2 }}>{sub}</Box>}
      </Box>
    </Box>
  );
}
