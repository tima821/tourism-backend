import { Grid, Paper, Typography, Box, useTheme, Alert } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import BookOnlineIcon from '@mui/icons-material/BookOnline';
import useTransportManager from '../../hooks/useTransportManager';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const TransportDashboard = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const { notifications, bookings, loading, error } = useTransportManager();

  if (loading) return <LoadingSpinner size="lg" text="جاري التحميل..." />;
  if (error) return <Alert severity="error">{error}</Alert>;

  const pendingNotifications = notifications.filter(n => n.status === 'pending').length;

  return (
    <Box sx={{ direction: 'rtl' }}>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 4, fontFamily: 'Cairo' }}>لوحة تحكم شركة النقل</Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ p: 3, textAlign: 'center', borderRadius: 3, border: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}`, bgcolor: 'background.paper' }}>
            <NotificationsIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
            <Typography variant="h4" fontWeight="bold">{pendingNotifications}</Typography>
            <Typography>إشعارات جديدة</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ p: 3, textAlign: 'center', borderRadius: 3, border: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}`, bgcolor: 'background.paper' }}>
            <BookOnlineIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
            <Typography variant="h4" fontWeight="bold">{bookings.length}</Typography>
            <Typography>إجمالي الحجوزات</Typography>
          </Paper>
        </Grid>
      </Grid>
      <Typography variant="h6" sx={{ mb: 2, fontFamily: 'Cairo' }}>آخر الإشعارات</Typography>
      {pendingNotifications === 0 && <Typography>لا توجد إشعارات جديدة</Typography>}
    </Box>
  );
};

export default TransportDashboard;