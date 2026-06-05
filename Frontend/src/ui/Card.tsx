import type { ReactNode } from 'react';
import { Card as MCard, CardContent, Box, Typography, Divider } from '@mui/material';
import type { SxProps } from '@mui/material';

interface Props { children: ReactNode; sx?: SxProps; padding?: boolean; }

export default function Card({ children, sx, padding = true }: Props) {
  return <MCard sx={sx}>{padding ? <CardContent>{children}</CardContent> : children}</MCard>;
}

export function CardHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2.5, py: 1.75 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: 14 }}>{title}</Typography>
        {action}
      </Box>
      <Divider />
    </>
  );
}
