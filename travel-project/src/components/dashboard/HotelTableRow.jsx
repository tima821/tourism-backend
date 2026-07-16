// src/components/dashboard/HotelTableRow.jsx
import { TableRow, TableCell, Chip, IconButton, Box, Button } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';

const HotelTableRow = ({ hotel, onEdit, onDelete, onToggleStatus }) => {
  const isActive = hotel.hotel_status === 'active';

  return (
    <TableRow hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
      <TableCell>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <strong>{hotel.hotel_name}</strong>
          <Chip label={isActive ? 'نشط' : 'معطل'} color={isActive ? 'success' : 'error'} size="small" sx={{ fontFamily: 'Cairo' }} />
        </Box>
      </TableCell>
      <TableCell>{hotel.hotel_account}</TableCell>
      <TableCell>{hotel.location}</TableCell>
      <TableCell>{hotel.creatorAccount?.username || '-'}</TableCell>
      <TableCell>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" variant="outlined" startIcon={<PowerSettingsNewIcon />} onClick={onToggleStatus} sx={{ borderColor: isActive ? 'warning.main' : 'success.main', color: isActive ? 'warning.main' : 'success.main', fontFamily: 'Cairo' }}>{isActive ? 'تعطيل' : 'تفعيل'}</Button>
          <IconButton color="primary" onClick={onEdit}><EditIcon /></IconButton>
          <IconButton color="error" onClick={onDelete}><DeleteIcon /></IconButton>
        </Box>
      </TableCell>
    </TableRow>
  );
};

export default HotelTableRow;
