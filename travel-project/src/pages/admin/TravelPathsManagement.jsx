// src/pages/admin/TravelPathsManagement.jsx
import { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Pagination,
  Stack,
  useTheme,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import useTravelPaths from '../../hooks/useTravelPaths';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import DeleteConfirmModal from '../../components/dashboard/DeleteConfirmModal';
import toast from 'react-hot-toast';

const TravelPathsManagement = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const { paths, loading, pagination, createPath, updatePath, deletePath, changePage } = useTravelPaths();
  const [openDialog, setOpenDialog] = useState(false);
  const [editingPath, setEditingPath] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', start_location: '', end_location: '' });
  const [deletingId, setDeletingId] = useState(null);

  const handleOpenDialog = (path = null) => {
    if (path) {
      setEditingPath(path);
      setFormData({ name: path.name, description: path.description || '', start_location: path.start_location || '', end_location: path.end_location || '' });
    } else {
      setEditingPath(null);
      setFormData({ name: '', description: '', start_location: '', end_location: '' });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingPath(null);
  };

  const handleSubmit = async () => {
    try {
      if (editingPath) {
        await updatePath(editingPath.id, formData);
      } else {
        await createPath(formData);
      }
      handleCloseDialog();
    } catch (error) {
      // handled in hook
    }
  };

  const handleDelete = async () => {
    if (deletingId) {
      await deletePath(deletingId);
      setDeletingId(null);
    }
  };

  if (loading && paths.length === 0) return <LoadingSpinner size="lg" text="جاري تحميل المسارات..." />;

  return (
    <Container maxWidth="xl" sx={{ py: 4, direction: 'rtl' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" sx={{ fontFamily: 'Cairo' }}>إدارة المسارات السياحية</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Cairo' }}>إضافة، تعديل، وحذف المسارات</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()} sx={{ fontFamily: 'Cairo' }}>
          مسار جديد
        </Button>
      </Box>

      {paths.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <Typography variant="h6">لا توجد مسارات</Typography>
        </Paper>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
            <Table>
              <TableHead sx={{ bgcolor: mode === 'dark' ? '#132f4c' : '#f5f5f5' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>#</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>الاسم</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>الوصف</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>نقطة البداية</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>نقطة النهاية</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paths.map((path, index) => (
                  <TableRow key={path.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{path.name}</TableCell>
                    <TableCell>{path.description || '-'}</TableCell>
                    <TableCell>{path.start_location || '-'}</TableCell>
                    <TableCell>{path.end_location || '-'}</TableCell>
                    <TableCell>
                      <IconButton color="primary" onClick={() => handleOpenDialog(path)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" onClick={() => setDeletingId(path.id)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {pagination.pages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Pagination count={pagination.pages} page={pagination.page} onChange={(_, p) => changePage(p)} color="primary" />
            </Box>
          )}
        </>
      )}

      {/* Dialog إنشاء/تعديل */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth dir="rtl">
        <DialogTitle sx={{ fontFamily: 'Cairo', fontWeight: 'bold' }}>
          {editingPath ? 'تعديل المسار' : 'إضافة مسار جديد'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="اسم المسار" fullWidth value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            <TextField label="الوصف" fullWidth multiline rows={2} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            <TextField label="نقطة البداية" fullWidth value={formData.start_location} onChange={(e) => setFormData({ ...formData, start_location: e.target.value })} />
            <TextField label="نقطة النهاية" fullWidth value={formData.end_location} onChange={(e) => setFormData({ ...formData, end_location: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>إلغاء</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ fontFamily: 'Cairo' }}>
            {editingPath ? 'تحديث' : 'إضافة'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* حذف */}
      {deletingId && (
        <DeleteConfirmModal
          title="حذف المسار"
          message="هل أنت متأكد من حذف هذا المسار؟"
          onConfirm={handleDelete}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </Container>
  );
};

export default TravelPathsManagement;