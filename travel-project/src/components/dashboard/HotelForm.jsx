import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Grid, Box, useTheme, IconButton, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import useHotels from '../../hooks/useHotels';

const HotelForm = ({ hotel, onClose, onSuccess }) => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const { createHotel, updateHotel } = useHotels();
  const isEditing = Boolean(hotel);

  const [formData, setFormData] = useState({
    hotel_name: '', hotel_account: '', location: '', hotel_status: 'active'
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (hotel) {
      setFormData({
        hotel_name: hotel.hotel_name || '',
        hotel_account: hotel.hotel_account || '',
        location: hotel.location || '',
        hotel_status: hotel.hotel_status || 'active',
      });
    }
  }, [hotel]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.hotel_name.trim()) newErrors.hotel_name = 'اسم الفندق مطلوب';
    if (!formData.hotel_account.trim()) newErrors.hotel_account = 'حساب الفندق مطلوب';
    if (!formData.location.trim()) newErrors.location = 'الموقع مطلوب';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      // الباك يتطلب user_id (مالك/مدير الفندق)؛ نستخدم حساب الأدمن الحالي كما في TransportForm
      const adminInfo = JSON.parse(localStorage.getItem('admin_info') || '{}');
      const payload = { ...formData, user_id: hotel?.user_id || adminInfo.id };
      if (isEditing) await updateHotel(hotel.id, payload);
      else await createHotel(payload);
      onSuccess?.();
      onClose();
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth dir="rtl" slotProps={{ paper: { sx: { borderRadius: 4, bgcolor: 'background.paper', border: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}` } } }}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}`, fontFamily: 'Cairo', fontWeight: 'bold' }}>
        {isEditing ? 'تعديل الفندق' : 'إضافة فندق جديد'}
        <IconButton onClick={onClose} size="small"><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}><TextField fullWidth name="hotel_name" label="اسم الفندق *" value={formData.hotel_name} onChange={handleChange} error={!!errors.hotel_name} helperText={errors.hotel_name} required /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth name="hotel_account" label="حساب الفندق *" value={formData.hotel_account} onChange={handleChange} error={!!errors.hotel_account} helperText={errors.hotel_account} required /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth name="location" label="الموقع *" value={formData.location} onChange={handleChange} error={!!errors.location} helperText={errors.location} required /></Grid>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth><InputLabel sx={{ fontFamily: 'Cairo' }}>الحالة</InputLabel>
                <Select name="hotel_status" value={formData.hotel_status} onChange={handleChange} label="الحالة" sx={{ fontFamily: 'Cairo' }}>
                  <MenuItem value="active" sx={{ fontFamily: 'Cairo' }}>نشط</MenuItem><MenuItem value="inactive" sx={{ fontFamily: 'Cairo' }}>معطل</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2, gap: 1, borderTop: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}` }}>
        <Button onClick={onClose} variant="outlined" sx={{ fontFamily: 'Cairo', borderRadius: 2, borderColor: mode === 'dark' ? '#00e5ff' : '#1976d2', color: mode === 'dark' ? '#00e5ff' : '#1976d2' }}>إلغاء</Button>
        <Button onClick={handleSubmit} disabled={loading} variant="contained" sx={{ fontFamily: 'Cairo', fontWeight: 'bold', background: mode === 'dark' ? 'linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)' : 'linear-gradient(135deg, #1976d2 0%, #7209b7 100%)', color: '#fff', borderRadius: 2, px: 4 }}>
          {loading ? 'جاري الحفظ...' : (isEditing ? 'تحديث' : 'إضافة')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default HotelForm;
