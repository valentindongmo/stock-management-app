import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { slideUp } from '../lib/animations';

interface Props { title: string; subtitle?: string; action?: ReactNode; }

export default function PageHeader({ title, subtitle, action }: Props) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 3, ...slideUp() }}>
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 800, fontSize: 20, lineHeight: 1.2 }}>{title}</Typography>
        {subtitle && <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.5 }}>{subtitle}</Typography>}
      </Box>
      {action}
    </Box>
  );
}
