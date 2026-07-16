import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Grid, Box, useTheme, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import useTransports from '../../hooks/useTransports';

const TransportForm = ({ transport, onClose, onSuccess }) => {
  const theme = useTheme(); const mode = theme.palette.mode;
  const { createTransport, updateTransport } = useTransports();
  const isEditing = Boolean(transport);

  // الباك (TransportDataValidator) يقبل فقط company_name / company_account / user_id
  const [formData, setFormData] = useState({
    company_name: '',
    company_account: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (transport) {
      setFormData({
        company_name: transport.company_name || '',
        company_account: transport.company_account || '',
      });
    }
  }, [transport]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.company_name?.trim()) newErrors.company_name = 'اسم الشركة مطلوب';
    if (!formData.company_account?.trim()) newErrors.company_account = 'الحساب مطلوب';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      // الباك يتطلب user_id (مالك/مدير الشركة) عند الإنشاء والتعديل؛ نستخدم حساب الأدمن الحالي
      const adminInfo = JSON.parse(localStorage.getItem('admin_info') || '{}');
      const payload = {
        company_name: formData.company_name,
        company_account: formData.company_account,
        user_id: transport?.user_id || adminInfo.id,
      };

      if (isEditing) await updateTransport(transport.id, payload);
      else await createTransport(payload);
      onSuccess?.(); onClose();
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth dir="rtl" slotProps={{ paper: { sx: { borderRadius: 4, bgcolor: 'background.paper', border: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}` } } }}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}`, fontFamily: 'Cairo', fontWeight: 'bold' }}>
        {isEditing ? 'تعديل شركة نقل' : 'إضافة شركة نقل'}
        <IconButton onClick={onClose}><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}><TextField fullWidth name="company_name" label="اسم الشركة *" value={formData.company_name} onChange={handleChange} error={!!errors.company_name} helperText={errors.company_name} required /></Grid>
            <Grid size={{ xs: 12 }}><TextField fullWidth name="company_account" label="اسم الحساب *" value={formData.company_account} onChange={handleChange} error={!!errors.company_account} helperText={errors.company_account} required /></Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2, borderTop: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}` }}>
        <Button onClick={onClose} variant="outlined">إلغاء</Button>
        <Button onClick={handleSubmit} disabled={loading} variant="contained" sx={{ background: mode === 'dark' ? 'linear-gradient(135deg, #00e5ff, #7209b7)' : 'linear-gradient(135deg, #1976d2, #7209b7)' }}>{loading ? 'جاري...' : (isEditing ? 'تحديث' : 'إضافة')}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default TransportForm;
