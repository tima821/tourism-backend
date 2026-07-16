//src/pages/user/MyBookings.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Chip,
  useTheme,
  Paper,
  MenuItem,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import PaymentIcon from '@mui/icons-material/Payment';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PeopleIcon from '@mui/icons-material/People';
import api from '../../api/axios';
import bookingService from '../../services/bookingService';
import toast from 'react-hot-toast';

const BOOKING_STATUS_LABELS = {
  pending: 'قيد المراجعة',
  accepted: 'مقبول',
  rejected: 'مرفوض',
  paid: 'مدفوع',
};

const MyBookings = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const mode = theme.palette.mode;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [editForm, setEditForm] = useState({
    booking_type: 'فردي',
    age_category: 'بالغ',
    hotel_rooms: 0,
    seats_count: 1,
    national_id: '',
    passport_number: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [payingBookingId, setPayingBookingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      // ✅ عدلنا هون — من /bookings لـ /my-bookings
      const response = await api.get('/my-bookings');
      // ✅ عدلنا هون — الباك اند بيرجع { status, data: [...] }
      setBookings(response.data.data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('فشل في تحميل الحجوزات');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const canDeleteBooking = (tripStartDate) => {
    const today = new Date();
    const startDate = new Date(tripStartDate);
    const oneDayBefore = new Date(startDate);
    oneDayBefore.setDate(oneDayBefore.getDate() - 1);
    return today <= oneDayBefore;
  };

  const handleDeleteClick = (bookingId) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!canDeleteBooking(booking.trip.start_time)) {
      toast.error('يمكن حذف الحجز قبل يوم واحد من بدء الرحلة فقط');
      return;
    }
    setSelectedBookingId(bookingId);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setSubmitting(true);
      await api.delete(`/bookings/${selectedBookingId}`);
      toast.success('تم حذف الحجز بنجاح');
      setDeleteConfirmOpen(false);
      setSelectedBookingId(null);
      fetchBookings();
    } catch (error) {
      console.error('Error deleting booking:', error);
      toast.error(error.response?.data?.message || 'فشل في حذف الحجز');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditClick = (booking) => {
    setEditingBooking(booking);
    setEditForm({
      booking_type: booking.booking_type || 'فردي',
      age_category: booking.age_category || 'بالغ',
      hotel_rooms: booking.hotel_rooms ?? 0,
      seats_count: booking.seats_count || 1,
      national_id: booking.national_id || '',
      passport_number: booking.passport_number || '',
    });
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    try {
      setSubmitting(true);
      const updateData = {
        booking_type: editForm.booking_type,
        age_category: editForm.age_category,
        hotel_rooms: Number(editForm.hotel_rooms),
        seats_count: Number(editForm.seats_count),
        national_id: editForm.national_id,
        passport_number: editForm.passport_number || undefined,
      };
      await api.put(`/bookings/${editingBooking.id}`, updateData);
      toast.success('تم تحديث الحجز بنجاح');
      setEditDialogOpen(false);
      setEditingBooking(null);
      fetchBookings();
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error(error.response?.data?.message || 'فشل في تحديث الحجز');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePay = async (booking) => {
    try {
      setPayingBookingId(booking.id);
      await bookingService.createPayment({
        booking_id: booking.id,
        payment_method: 'شام كاش',
      });
      toast.success('تم الدفع بنجاح عبر شام كاش');
      fetchBookings();
    } catch (error) {
      console.error('Error paying booking:', error);
      toast.error(error.response?.data?.message || 'فشل في إتمام الدفع');
    } finally {
      setPayingBookingId(null);
    }
  };

  const formatDate = (dateTimeStr) => {
    if (!dateTimeStr) return 'غير محدد';
    const date = new Date(dateTimeStr);
    return date.toLocaleDateString('ar-SA');
  };

  const formatPrice = (price) => {
    if (!price) return 'غير محدد';
    const numeric = parseFloat(price.toString().replace(/[^0-9.-]+/g, ''));
    if (isNaN(numeric)) return price;
    return `${numeric.toLocaleString()} ل.س`;
  };

  const getDaysUntilTrip = (tripStartDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(tripStartDate);
    startDate.setHours(0, 0, 0, 0);
    const diff = Math.floor((startDate - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontFamily: 'Cairo',
            fontWeight: 'bold',
            color: mode === 'dark' ? '#fff' : '#111',
            mb: 1,
          }}
        >
          <BookmarkIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          حجوزاتي
        </Typography>
        <Typography variant="body2" sx={{ fontFamily: 'Cairo', color: 'text.secondary' }}>
          إدارة الرحلات المحجوزة
        </Typography>
      </Box>

      {bookings.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 4,
            textAlign: 'center',
            bgcolor: 'background.paper',
            borderRadius: 3,
            border: `1px dashed ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}`,
          }}
        >
          <Typography variant="h6" sx={{ fontFamily: 'Cairo', color: 'text.secondary', mb: 2 }}>
            لا توجد حجوزات حالياً
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/home')}
            sx={{
              fontFamily: 'Cairo',
              textTransform: 'none',
              background: mode === 'dark'
                ? 'linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)'
                : 'linear-gradient(135deg, #1976d2 0%, #7209b7 100%)',
            }}
          >
            استكشف الرحلات
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {bookings.map(booking => {
            const daysUntilTrip = getDaysUntilTrip(booking.trip?.start_time);
            const canDelete = canDeleteBooking(booking.trip?.start_time);

            return (
              <Grid item xs={12} md={6} key={booking.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    bgcolor: 'background.paper',
                    border: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}`,
                    transition: '0.3s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: mode === 'dark'
                        ? '0 12px 30px rgba(0,229,255,0.15)'
                        : '0 12px 30px rgba(0,0,0,0.1)',
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                        <Typography
                          variant="h6"
                          sx={{ fontFamily: 'Cairo', fontWeight: 'bold', color: mode === 'dark' ? '#fff' : '#111', flex: 1 }}
                        >
                          {booking.trip?.trip_type || 'رحلة سياحية'}
                        </Typography>
                        <Chip
                          label={`${daysUntilTrip} يوم`}
                          size="small"
                          color={daysUntilTrip < 3 ? 'error' : daysUntilTrip < 7 ? 'warning' : 'success'}
                          sx={{ fontFamily: 'Cairo', fontWeight: 'bold' }}
                        />
                      </Box>
                      <Typography variant="caption" sx={{ fontFamily: 'Cairo', color: 'text.secondary' }}>
                        رقم الحجز: #{booking.id}
                      </Typography>
                    </Box>

                    <Stack spacing={1.5} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CalendarTodayIcon fontSize="small" color="primary" />
                        <Typography variant="body2" sx={{ fontFamily: 'Cairo' }}>
                          {formatDate(booking.trip?.start_time)} → {formatDate(booking.trip?.end_time)}
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AttachMoneyIcon fontSize="small" color="primary" />
                        <Typography variant="body2" sx={{ fontFamily: 'Cairo', fontWeight: 'bold', color: 'primary.main' }}>
                          {formatPrice(booking.booking_price)}
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PeopleIcon fontSize="small" color="primary" />
                        <Typography variant="body2" sx={{ fontFamily: 'Cairo' }}>
                          {booking.seats_count} مقعد
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" sx={{ fontFamily: 'Cairo' }}>
                          الحالة: <strong>{BOOKING_STATUS_LABELS[booking.booking_status] || booking.booking_status}</strong>
                        </Typography>
                      </Box>
                    </Stack>

                    {booking.booking_status === 'accepted' && (
                      <Alert severity="success" sx={{ fontFamily: 'Cairo', mb: 2, fontSize: '0.85rem' }}>
                        تم قبول حجزك، يمكنك الدفع الآن
                      </Alert>
                    )}

                    {!canDelete && (
                      <Alert severity="warning" sx={{ fontFamily: 'Cairo', mb: 2, fontSize: '0.85rem' }}>
                        لا يمكن حذف الحجز قبل يوم واحد من بدء الرحلة
                      </Alert>
                    )}
                  </CardContent>

                  <Box sx={{ display: 'flex', gap: 1, p: 2, flexWrap: 'wrap', borderTop: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}` }}>
                    {booking.booking_status === 'accepted' && (
                      <Button
                        variant="contained"
                        startIcon={<PaymentIcon />}
                        onClick={() => handlePay(booking)}
                        disabled={payingBookingId === booking.id}
                        fullWidth
                        sx={{ fontFamily: 'Cairo', textTransform: 'none', bgcolor: '#2e7d32', color: '#fff', '&:hover': { bgcolor: '#1b5e20' } }}
                      >
                        {payingBookingId === booking.id ? 'جاري الدفع...' : 'ادفع عبر شام كاش'}
                      </Button>
                    )}
                    <Button
                      variant="outlined"
                      startIcon={<EditIcon />}
                      onClick={() => handleEditClick(booking)}
                      fullWidth
                      sx={{ fontFamily: 'Cairo', textTransform: 'none', borderColor: mode === 'dark' ? '#00e5ff' : '#1976d2', color: mode === 'dark' ? '#00e5ff' : '#1976d2' }}
                    >
                      تعديل
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<DeleteIcon />}
                      onClick={() => handleDeleteClick(booking.id)}
                      disabled={!canDelete}
                      fullWidth
                      sx={{ fontFamily: 'Cairo', textTransform: 'none', bgcolor: canDelete ? '#f44336' : '#ccc', color: '#fff', '&:hover': { bgcolor: canDelete ? '#d32f2f' : '#ccc' } }}
                    >
                      حذف
                    </Button>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle sx={{ fontFamily: 'Cairo', fontWeight: 'bold' }}>تأكيد الحذف</DialogTitle>
        <DialogContent sx={{ fontFamily: 'Cairo', minWidth: '300px' }}>
          هل أنت متأكد من رغبتك في حذف هذا الحجز؟ لا يمكن التراجع عن هذا الإجراء.
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setDeleteConfirmOpen(false)} sx={{ fontFamily: 'Cairo' }}>إلغاء</Button>
          <Button onClick={handleConfirmDelete} variant="contained" disabled={submitting} sx={{ fontFamily: 'Cairo', bgcolor: '#f44336' }}>
            {submitting ? 'جاري الحذف...' : 'تأكيد الحذف'}
          </Button>
        </DialogActions>
      </Dialog>

      {editingBooking && (
        <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontFamily: 'Cairo', fontWeight: 'bold', fontSize: '1.3rem' }}>تعديل الحجز</DialogTitle>
          <DialogContent sx={{ pt: 2 }}>
            <Stack spacing={2}>
              <TextField
                label="نوع الحجز"
                select
                value={editForm.booking_type}
                onChange={(e) => setEditForm(prev => ({ ...prev, booking_type: e.target.value }))}
                fullWidth
                variant="outlined"
                InputLabelProps={{ sx: { fontFamily: 'Cairo' } }}
                sx={{ '& .MuiOutlinedInput-root': { fontFamily: 'Cairo' } }}
              >
                <MenuItem value="فردي">فردي</MenuItem>
                <MenuItem value="جماعي">جماعي</MenuItem>
              </TextField>
              <TextField
                label="الفئة العمرية"
                select
                value={editForm.age_category}
                onChange={(e) => setEditForm(prev => ({ ...prev, age_category: e.target.value }))}
                fullWidth
                variant="outlined"
                InputLabelProps={{ sx: { fontFamily: 'Cairo' } }}
                sx={{ '& .MuiOutlinedInput-root': { fontFamily: 'Cairo' } }}
              >
                <MenuItem value="بالغ">بالغ</MenuItem>
                <MenuItem value="طفل">طفل</MenuItem>
                <MenuItem value="كبير السن">كبير السن</MenuItem>
              </TextField>
              <TextField
                label="عدد المقاعد"
                type="number"
                value={editForm.seats_count}
                onChange={(e) => setEditForm(prev => ({ ...prev, seats_count: Math.max(1, parseInt(e.target.value) || 1) }))}
                inputProps={{ min: 1 }}
                fullWidth
                variant="outlined"
                InputLabelProps={{ sx: { fontFamily: 'Cairo' } }}
                sx={{ '& .MuiOutlinedInput-root': { fontFamily: 'Cairo' } }}
              />
              <TextField
                label="عدد غرف الفندق"
                type="number"
                value={editForm.hotel_rooms}
                onChange={(e) => setEditForm(prev => ({ ...prev, hotel_rooms: Math.max(0, parseInt(e.target.value) || 0) }))}
                inputProps={{ min: 0 }}
                fullWidth
                variant="outlined"
                InputLabelProps={{ sx: { fontFamily: 'Cairo' } }}
                sx={{ '& .MuiOutlinedInput-root': { fontFamily: 'Cairo' } }}
              />
              <TextField
                label="رقم الهوية الوطنية"
                value={editForm.national_id}
                onChange={(e) => setEditForm(prev => ({ ...prev, national_id: e.target.value }))}
                fullWidth
                variant="outlined"
                InputLabelProps={{ sx: { fontFamily: 'Cairo' } }}
                sx={{ '& .MuiOutlinedInput-root': { fontFamily: 'Cairo' } }}
              />
              <TextField
                label="رقم جواز السفر (اختياري)"
                value={editForm.passport_number}
                onChange={(e) => setEditForm(prev => ({ ...prev, passport_number: e.target.value }))}
                fullWidth
                variant="outlined"
                InputLabelProps={{ sx: { fontFamily: 'Cairo' } }}
                sx={{ '& .MuiOutlinedInput-root': { fontFamily: 'Cairo' } }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2, gap: 1 }}>
            <Button onClick={() => setEditDialogOpen(false)} sx={{ fontFamily: 'Cairo', textTransform: 'none' }}>إلغاء</Button>
            <Button
              onClick={handleEditSubmit}
              variant="contained"
              disabled={submitting}
              sx={{ fontFamily: 'Cairo', textTransform: 'none', background: mode === 'dark' ? 'linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)' : 'linear-gradient(135deg, #1976d2 0%, #7209b7 100%)' }}
            >
              {submitting ? 'جاري التحديث...' : 'حفظ التعديلات'}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Container>
  );
};

export default MyBookings;