import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';

interface Props { label: string; required?: boolean; children: ReactNode; }

export function FormGroup({ label, required, children }: Props) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
      <Typography sx={{ fontSize: 11, fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
        {label}{required && <span style={{ color: '#D32F2F', marginLeft: 2 }}>*</span>}
      </Typography>
      {children}
    </Box>
  );
}
