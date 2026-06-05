import { TextField, InputAdornment } from '@mui/material';
import { Search } from '@mui/icons-material';

export default function SearchInput({ value, onChange, placeholder = 'Rechercher...' }: { value: string; onChange: (v: string) => void; placeholder?: string; }) {
  return (
    <TextField
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      size="small"
      sx={{ width: 280 }}
      slotProps={{
        input: {
          startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment>,
        },
      }}
    />
  );
}
