// src/pages/hotel/HotelNotifications.jsx
import { useState } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, useTheme, Chip } from '@mui/material';
import useHotelManager from '../../hooks/useHotelManager';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const HotelNotifications = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const { notifications, loading, respondToBooking } = useHotelManager();
  const [rejectDialog, setRejectDialog] = useState({ open: false, bookingId: null });
  const [rejectReason, setRejectReason] = useState('');

    // ✅ MODIFIED: معالجة القبول التنافسي (409 Conflict)
  const handleAccept = async (bookingId) => {
    try {
      await respondToBooking(bookingId, 'accepted');
      toast.success('تم قبول الحجز بنجاح');
      // إزالة الإشعار من القائمة لأنه لم يعد معلقاً
      // يمكنك إعادة جلب القائمة، لكن الأفضل تحديثها محلياً
      // await fetchNotifications();
    } catch (err) {
      // ✅ NEW: التحقق من حالة 409 (تم قبوله من قبل شركة أخرى)
      if (err.response?.status === 409) {
        toast.error('تم حجز هذه الخدمة بالفعل من قبل شركة أخرى.');
        // إزالة الإشعار من الواجهة لأنه لم يعد صالحاً
        // يمكنك استدعاء fetchNotifications لتحديث القائمة
        // await fetchNotifications();
      } else {
        toast.error('فشل قبول الحجز');
      }
    }
  };
  const handleRejectOpen = (bookingId) => {
    setRejectDialog({ open: true, bookingId });
  };
  const handleRejectConfirm = async () => {
    try {
      await respondToBooking(rejectDialog.bookingId, 'rejected', rejectReason);
      toast.success('تم رفض الحجز');
      setRejectDialog({ open: false, bookingId: null, rejectReason: '' });
      setRejectReason('');
      // await fetchNotifications();
    } catch (err) {
      toast.error('فشل رفض الحجز');
    }
  };

  if (loading) return <LoadingSpinner size="lg" text="جاري التحميل..." />;

  return (
    <Box sx={{ direction: 'rtl' }}>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 4, fontFamily: 'Cairo' }}>الإشعارات</Typography>
      <TableContainer component={Paper} sx={{ borderRadius: 3, overflowX: 'auto' }}>
        <Table>
          <TableHead sx={{ bgcolor: mode === 'dark' ? '#132f4c' : '#f5f5f5' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>المعرف</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>عدد الغرف</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>المدة</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>التكلفة</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>الوقت</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>الحالة</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>الإجراءات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {notifications.map((notif) => (
              <TableRow key={notif.id}>
                <TableCell>{notif.id}</TableCell>
                <TableCell>{notif.rooms_count}</TableCell>
                <TableCell>{notif.duration}</TableCell>
                <TableCell>{notif.cost}</TableCell>
                <TableCell>{new Date(notif.created_at).toLocaleString()}</TableCell>
                <TableCell><Chip label={notif.status === 'pending' ? 'قيد الانتظار' : 'تم الرد'} color={notif.status === 'pending' ? 'warning' : 'success'} size="small" /></TableCell>
                <TableCell>
                  {notif.status === 'pending' && (
                    <>
                      <Button size="small" color="success" onClick={() => handleAccept(notif.id)} sx={{ ml: 1 }}>قبول</Button>
                      <Button size="small" color="error" onClick={() => handleRejectOpen(notif.id)}>رفض</Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {notifications.length === 0 && <TableRow><TableCell colSpan={7} sx={{ textAlign: 'center' }}>لا توجد إشعارات</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={rejectDialog.open} onClose={() => setRejectDialog({ open: false, bookingId: null })} dir="rtl" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Cairo' }}>سبب الرفض (اختياري)</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline rows={2} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialog({ open: false, bookingId: null })}>إلغاء</Button>
          <Button onClick={handleRejectConfirm} variant="contained" color="error">تأكيد الرفض</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default HotelNotifications;