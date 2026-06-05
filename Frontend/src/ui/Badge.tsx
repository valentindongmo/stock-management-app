import { Chip } from '@mui/material';
import type { SxProps } from '@mui/material';

type Color = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';

interface Props { children: React.ReactNode; color?: Color; sx?: SxProps; }

export default function Badge({ children, color = 'default', sx }: Props) {
  return <Chip label={children} color={color} size="small" sx={{ fontWeight: 700, fontSize: 11.5, ...sx }} />;
}
