// src/pages/hotel/HotelBookings.jsx
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, useTheme } from '@mui/material';
import useHotelManager from '../../hooks/useHotelManager';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const HotelBookings = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const { bookings, loading } = useHotelManager();

  if (loading) return <LoadingSpinner size="lg" text="جاري التحميل..." />;

  return (
    <Box sx={{ direction: 'rtl' }}>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 4, fontFamily: 'Cairo' }}>الحجوزات السابقة</Typography>
      <TableContainer component={Paper} sx={{ borderRadius: 3, overflowX: 'auto' }}>
        <Table>
          <TableHead sx={{ bgcolor: mode === 'dark' ? '#132f4c' : '#f5f5f5' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>المعرف</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>عدد الغرف</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>المدة</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>التكلفة</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>التاريخ</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>حالة الحجز</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bookings.map((booking) => (
              <TableRow key={booking.id}>
                <TableCell>{booking.id}</TableCell>
                <TableCell>{booking.rooms_count}</TableCell>
                <TableCell>{booking.duration}</TableCell>
                <TableCell>{booking.cost}</TableCell>
                <TableCell>{new Date(booking.created_at).toLocaleDateString()}</TableCell>
                <TableCell><Chip label={booking.status === 'accepted' ? 'مقبول' : 'مرفوض'} color={booking.status === 'accepted' ? 'success' : 'error'} size="small" /></TableCell>
              </TableRow>
            ))}
            {bookings.length === 0 && <TableRow><TableCell colSpan={6} sx={{ textAlign: 'center' }}>لا توجد حجوزات</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default HotelBookings;