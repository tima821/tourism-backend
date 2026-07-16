//تم تبديله لدعم ال tabel مع ملف HotelTableRow.jsx
// src/pages/admin/HotelsManagement.jsx
import { useState } from 'react';
import { Box, Container, Typography, Button, Paper, Pagination, Stack, useTheme, TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import FilterListIcon from '@mui/icons-material/FilterList';
import useHotels from '../../hooks/useHotels';
import HotelTableRow from '../../components/dashboard/HotelTableRow';
import HotelForm from '../../components/dashboard/HotelForm';
import DeleteConfirmModal from '../../components/dashboard/DeleteConfirmModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const primaryBtnSx = (mode) => ({ borderRadius: '14px', fontFamily: 'Cairo', fontWeight: 'bold', fontSize: '0.95rem', textTransform: 'none', px: 3, py: 1.1, background: mode === 'dark' ? 'linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)' : 'linear-gradient(135deg, #1976d2 0%, #7209b7 100%)', color: '#fff', boxShadow: mode === 'dark' ? '0 4px 20px rgba(0,229,255,0.3)' : '0 4px 20px rgba(25,118,210,0.3)', transition: '0.3s', '&:hover': { transform: 'translateY(-2px)' } });
const secondaryBtnSx = (mode) => ({ borderRadius: '14px', fontFamily: 'Cairo', fontWeight: 'bold', fontSize: '0.9rem', textTransform: 'none', border: '2px solid', borderColor: mode === 'dark' ? 'rgba(0,229,255,0.5)' : 'rgba(25,118,210,0.5)', color: mode === 'dark' ? '#00e5ff' : '#1976d2', transition: '0.3s', '&:hover': { transform: 'translateY(-2px)' } });

const HotelsManagement = () => {
  const theme = useTheme(); const mode = theme.palette.mode;
  const { hotels, loading, pagination, deleteHotel, toggleStatus, changePage } = useHotels();
  const [showForm, setShowForm] = useState(false); const [editingHotel, setEditingHotel] = useState(null); const [deletingHotel, setDeletingHotel] = useState(null);

  const handleAdd = () => { setEditingHotel(null); setShowForm(true); };
  const handleEdit = (hotel) => { setEditingHotel(hotel); setShowForm(true); };
  const handleDelete = async () => { if (deletingHotel) { await deleteHotel(deletingHotel.id); setDeletingHotel(null); } };
  const handleCloseForm = () => { setShowForm(false); setEditingHotel(null); };

  if (loading && hotels.length === 0) return <LoadingSpinner size="lg" text="جاري تحميل الفنادق..." />;

  return (
    <Container maxWidth="xl" sx={{ py: 4, direction: 'rtl' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Box><Typography variant="h4" fontWeight="bold" sx={{ fontFamily: 'Cairo' }}>إدارة الفنادق</Typography><Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Cairo' }}>إضافة، تعديل، وحذف الفنادق</Typography></Box>
        <Stack direction="row" spacing={2}><Button variant="outlined" startIcon={<FilterListIcon />} sx={secondaryBtnSx(mode)}>فلترة</Button><Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd} sx={primaryBtnSx(mode)}>فندق جديد</Button></Stack>
      </Box>
      {hotels.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 4 }}><Typography variant="h2" sx={{ fontSize: '3rem' }}>🏨</Typography><Typography variant="h6">لا توجد فنادق</Typography><Button variant="contained" onClick={handleAdd}>أضف أول فندق</Button></Paper>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ borderRadius: 3, overflowX: 'auto' }}>
            <Table>
              <TableHead sx={{ bgcolor: mode === 'dark' ? '#132f4c' : '#f5f5f5' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>اسم الفندق</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>الحساب</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>الموقع</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>المدير المسؤول</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {hotels.map((hotel) => (
                  <HotelTableRow key={hotel.id} hotel={hotel} onEdit={() => handleEdit(hotel)} onDelete={() => setDeletingHotel(hotel)} onToggleStatus={() => toggleStatus(hotel)} />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {pagination.pages > 1 && (<Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}><Pagination count={pagination.pages} page={pagination.page} onChange={(_, p) => changePage(p)} color="primary" /></Box>)}
        </>
      )}
      {showForm && <HotelForm hotel={editingHotel} onClose={handleCloseForm} onSuccess={handleCloseForm} />}
      {deletingHotel && <DeleteConfirmModal title="حذف الفندق" message={`هل أنت متأكد من حذف فندق "${deletingHotel.hotel_name}"؟`} onConfirm={handleDelete} onCancel={() => setDeletingHotel(null)} />}
    </Container>
  );
};

export default HotelsManagement;


//لدعم ال cards 
// import { useState } from 'react';
// import { Box, Container, Typography, Grid, Button, Paper, Pagination, Stack, useTheme } from '@mui/material';
// import AddIcon from '@mui/icons-material/Add';
// import FilterListIcon from '@mui/icons-material/FilterList';
// import useHotels from '../../hooks/useHotels';
// import HotelCard from '../../components/dashboard/HotelCard';
// import HotelForm from '../../components/dashboard/HotelForm';
// import DeleteConfirmModal from '../../components/dashboard/DeleteConfirmModal';
// import LoadingSpinner from '../../components/common/LoadingSpinner';

// const primaryBtnSx = (mode) => ({ borderRadius: '14px', fontFamily: 'Cairo', fontWeight: 'bold', fontSize: '0.95rem', textTransform: 'none', px: 3, py: 1.1, background: mode === 'dark' ? 'linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)' : 'linear-gradient(135deg, #1976d2 0%, #7209b7 100%)', color: '#fff', boxShadow: mode === 'dark' ? '0 4px 20px rgba(0,229,255,0.3)' : '0 4px 20px rgba(25,118,210,0.3)', transition: '0.3s', '&:hover': { transform: 'translateY(-2px)', boxShadow: mode === 'dark' ? '0 8px 28px rgba(0,229,255,0.45)' : '0 8px 28px rgba(25,118,210,0.4)' } });
// const secondaryBtnSx = (mode) => ({ borderRadius: '14px', fontFamily: 'Cairo', fontWeight: 'bold', fontSize: '0.9rem', textTransform: 'none', border: '2px solid', borderColor: mode === 'dark' ? 'rgba(0,229,255,0.5)' : 'rgba(25,118,210,0.5)', color: mode === 'dark' ? '#00e5ff' : '#1976d2', transition: '0.3s', '&:hover': { transform: 'translateY(-2px)', bgcolor: mode === 'dark' ? 'rgba(0,229,255,0.08)' : 'rgba(25,118,210,0.08)', borderColor: mode === 'dark' ? '#00e5ff' : '#1976d2' } });

// const HotelsManagement = () => {
//   const theme = useTheme(); const mode = theme.palette.mode;
//   const { hotels, loading, pagination, deleteHotel, toggleStatus, changePage } = useHotels();
//   const [showForm, setShowForm] = useState(false); const [editingHotel, setEditingHotel] = useState(null); const [deletingHotel, setDeletingHotel] = useState(null);

//   const handleAdd = () => { setEditingHotel(null); setShowForm(true); };
//   const handleEdit = (hotel) => { setEditingHotel(hotel); setShowForm(true); };
//   const handleDelete = async () => { if (deletingHotel) { await deleteHotel(deletingHotel.id); setDeletingHotel(null); } };
//   const handleCloseForm = () => { setShowForm(false); setEditingHotel(null); };

//   if (loading && hotels.length === 0) return <Box sx={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><LoadingSpinner size="lg" text="جاري تحميل الفنادق..." /></Box>;

//   return (
//     <Container maxWidth="xl" sx={{ py: 4, direction: 'rtl' }}>
//       <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, gap: 2, mb: 4 }}>
//         <Box><Typography variant="h4" fontWeight="bold" sx={{ fontFamily: 'Cairo', color: mode === 'dark' ? '#fff' : '#111' }}>إدارة الفنادق</Typography><Typography variant="body2" sx={{ fontFamily: 'Cairo', color: 'text.secondary', mt: 0.5 }}>إضافة، تعديل، وحذف الفنادق</Typography></Box>
//         <Stack direction="row" spacing={2}><Button variant="outlined" startIcon={<FilterListIcon />} sx={secondaryBtnSx(mode)}>فلترة</Button><Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd} sx={primaryBtnSx(mode)}>فندق جديد</Button></Stack>
//       </Box>
//       {hotels.length === 0 ? (
//         <Paper elevation={0} sx={{ p: 6, textAlign: 'center', borderRadius: '20px', border: '1px solid', borderColor: 'divider' }}>
//           <Typography variant="h2" sx={{ fontSize: '4rem', mb: 2 }}>🏨</Typography><Typography variant="h6" fontWeight="bold" sx={{ fontFamily: 'Cairo', mb: 1 }}>لا توجد فنادق</Typography><Typography variant="body2" sx={{ fontFamily: 'Cairo', color: 'text.secondary', mb: 3 }}>لم يتم إضافة أي فنادق بعد</Typography>
//           <Button variant="contained" onClick={handleAdd} sx={primaryBtnSx(mode)}>أضف أول فندق</Button>
//         </Paper>
//       ) : (
//         <Grid container spacing={3}>
//           {hotels.map(hotel => (
//             <Grid size={{ xs: 12, sm: 6, md: 4 }} key={hotel.id}>
//               <HotelCard hotel={hotel} onEdit={() => handleEdit(hotel)} onDelete={() => setDeletingHotel(hotel)} onToggleStatus={() => toggleStatus(hotel.id)} />
//             </Grid>
//           ))}
//         </Grid>
//       )}
//       {pagination.pages > 1 && (<Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><Pagination count={pagination.pages} page={pagination.page} onChange={(_, page) => changePage(page)} color="primary" sx={{ '& .MuiPaginationItem-root': { fontFamily: 'Cairo', fontWeight: 'bold', borderRadius: '12px' } }} /></Box>)}
//       {showForm && <HotelForm hotel={editingHotel} onClose={handleCloseForm} onSuccess={handleCloseForm} />}
//       {deletingHotel && <DeleteConfirmModal title="حذف الفندق" message={`هل أنت متأكد من حذف فندق "${deletingHotel.hotel_name}"؟`} onConfirm={handleDelete} onCancel={() => setDeletingHotel(null)} />}
//     </Container>
//   );
// };

// export default HotelsManagement;