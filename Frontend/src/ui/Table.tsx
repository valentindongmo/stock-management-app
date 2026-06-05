import type { ReactNode } from 'react';
import {
  Table as MTable, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Box,
} from '@mui/material';
import Spinner from './Spinner';

interface Props {
  headers: string[];
  children: ReactNode;
  loading?: boolean;
  empty?: string;
  rowCount?: number;
}

export default function Table({ headers, children, loading, empty = 'Aucun résultat', rowCount = 0 }: Props) {
  return (
    <TableContainer component={Paper} sx={{ border: 'none', boxShadow: 'none', borderRadius: 0 }}>
      <MTable size="small">
        <TableHead>
          <TableRow>
            {headers.map(h => <TableCell key={h}>{h}</TableCell>)}
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? (
            <TableRow><TableCell colSpan={headers.length}><Spinner /></TableCell></TableRow>
          ) : rowCount === 0 ? (
            <TableRow>
              <TableCell colSpan={headers.length}>
                <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary', fontSize: 14 }}>{empty}</Box>
              </TableCell>
            </TableRow>
          ) : children}
        </TableBody>
      </MTable>
    </TableContainer>
  );
}

export { TableRow as Tr, TableCell as Td };
