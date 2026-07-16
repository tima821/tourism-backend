import { Card, CardContent, Typography, Box, Chip, Button, useTheme, Stack } from '@mui/material';
// ✅ الإصلاح: alpha() كانت مستخدمة أدناه (بند الملاحظات) لكنها غير مستوردة إطلاقاً
// => "ReferenceError: alpha is not defined" في اللحظة التي يملك فيها الطلب notes
import { alpha } from '@mui/material/styles';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import PersonIcon from '@mui/icons-material/Person';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EventIcon from '@mui/icons-material/Event';
import PeopleIcon from '@mui/icons-material/People';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import HotelIcon from '@mui/icons-material/Hotel';

const RequestCard = ({ request, onApprove, onReject }) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'approved': return 'success';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'قيد المراجعة';
      case 'approved': return 'مقبول';
      case 'rejected': return 'مرفوض';
      default: return status;
    }
  };

  return (
    <Card sx={{ borderRadius: 4, bgcolor: 'background.paper', border: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}`, transition: '0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 } }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6" sx={{ fontFamily: 'Cairo', fontWeight: 'bold' }}>طلب رحلة #{request.id}</Typography>
          <Chip label={getStatusText(request.status)} color={getStatusColor(request.status)} size="small" sx={{ fontFamily: 'Cairo' }} />
        </Box>

        <Stack spacing={1} sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><PersonIcon fontSize="small" color="primary" /><Typography variant="body2">المستخدم: {request.user_name || `ID: ${request.user_id}`}</Typography></Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><LocationOnIcon fontSize="small" color="primary" /><Typography variant="body2">الوجهة: {request.destination || 'غير محدد'}</Typography></Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><EventIcon fontSize="small" color="primary" /><Typography variant="body2">التاريخ: {request.date || request.trip_date || 'غير محدد'}</Typography></Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><PeopleIcon fontSize="small" color="primary" /><Typography variant="body2">عدد المسافرين: {request.seats_count || request.travelers || 1}</Typography></Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><AttachMoneyIcon fontSize="small" color="primary" /><Typography variant="body2">الميزانية: {request.budget || request.estimated_cost || 'غير محدد'}</Typography></Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><DirectionsBusIcon fontSize="small" color="primary" /><Typography variant="body2">وسيلة النقل: {request.transport_type || 'غير محدد'}</Typography></Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><HotelIcon fontSize="small" color="primary" /><Typography variant="body2">فندق مطلوب: {request.hotel_required ? 'نعم' : 'لا'}</Typography></Box>
        </Stack>

        {request.notes && (
          <Box sx={{ mb: 2, p: 1, bgcolor: alpha(theme.palette.primary.main, 0.05), borderRadius: 2 }}>
            <Typography variant="body2" sx={{ fontFamily: 'Cairo' }}>📝 ملاحظات: {request.notes}</Typography>
          </Box>
        )}

        {request.status === 'pending' && (
          <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
            <Button fullWidth variant="contained" color="success" startIcon={<CheckCircleIcon />} onClick={() => onApprove(request.id)} sx={{ fontFamily: 'Cairo' }}>قبول</Button>
            <Button fullWidth variant="outlined" color="error" startIcon={<CancelIcon />} onClick={() => {
              const reason = prompt('أدخل سبب الرفض (اختياري):');
              onReject(request.id, reason);
            }} sx={{ fontFamily: 'Cairo' }}>رفض</Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default RequestCard;
