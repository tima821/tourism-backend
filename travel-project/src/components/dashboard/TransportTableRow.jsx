// src/components/dashboard/TransportTableRow.jsx
import { TableRow, TableCell, IconButton, Box } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const TransportTableRow = ({ transport, onEdit, onDelete }) => {
  return (
    <TableRow hover>
      <TableCell><strong>{transport.company_name}</strong></TableCell>
      <TableCell>{transport.company_account}</TableCell>
      <TableCell>{transport.registrantAccount?.username || '-'}</TableCell>
      <TableCell>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton color="primary" onClick={onEdit}><EditIcon /></IconButton>
          <IconButton color="error" onClick={onDelete}><DeleteIcon /></IconButton>
        </Box>
      </TableCell>
    </TableRow>
  );
};

export default TransportTableRow;
