import { Box, CircularProgress } from '@mui/material';
export default function Spinner() {
  return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress color="primary" size={32} /></Box>;
}
