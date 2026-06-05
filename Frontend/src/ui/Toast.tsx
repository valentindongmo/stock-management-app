import { Snackbar, Alert, Stack } from '@mui/material';
import type { Toast } from '../lib/useToast';

const sev = (type: Toast['type']) => type === 'success' ? 'success' : type === 'error' ? 'error' : 'info';

export default function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <Stack spacing={1} sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999 }}>
      {toasts.map(t => (
        <Snackbar key={t.id} open anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} sx={{ position: 'relative', bottom: 'auto', right: 'auto' }}>
          <Alert severity={sev(t.type)} variant="filled" sx={{ minWidth: 260, boxShadow: '0 8px 24px rgba(0,0,0,.2)' }}>
            {t.message}
          </Alert>
        </Snackbar>
      ))}
    </Stack>
  );
}
