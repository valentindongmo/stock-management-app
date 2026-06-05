import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Typography } from '@mui/material';
import { WarningAmber } from '@mui/icons-material';

interface Props { open: boolean; message?: string; onConfirm: () => void; onCancel: () => void; loading?: boolean; }

export default function ConfirmDialog({ open, message = 'Confirmer la suppression de cet élément ?', onConfirm, onCancel, loading }: Props) {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 800, fontSize: 16 }}>Confirmation</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Box sx={{ width: 48, height: 48, borderRadius: 2, backgroundColor: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <WarningAmber sx={{ color: '#D32F2F', fontSize: 26 }} />
          </Box>
          <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.6 }}>{message}</Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={onCancel} sx={{ fontWeight: 700 }}>Annuler</Button>
        <Button variant="contained" color="error" onClick={onConfirm} disabled={loading} sx={{ fontWeight: 700 }}>
          {loading ? 'Suppression...' : 'Supprimer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
