//لدعم الجداول مع ملف ال TransportTableRow.jsx
// src/pages/admin/TransportsManagement.jsx
import { useState } from 'react';
import { Box, Container, Typography, Button, Paper, Pagination, Stack, useTheme, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Alert } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import FilterListIcon from '@mui/icons-material/FilterList';
import useTransports from '../../hooks/useTransports';
import TransportTableRow from '../../components/dashboard/TransportTableRow';
import TransportForm from '../../components/dashboard/TransportForm';
import DeleteConfirmModal from '../../components/dashboard/DeleteConfirmModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const primaryBtnSx = (mode) => ({ borderRadius: '14px', fontFamily: 'Cairo', fontWeight: 'bold', fontSize: '0.95rem', textTransform: 'none', px: 3, py: 1.1, background: mode === 'dark' ? 'linear-gradient(135deg, #00e5ff, #7209b7)' : 'linear-gradient(135deg, #1976d2, #7209b7)', color: '#fff' });
const secondaryBtnSx = (mode) => ({ borderRadius: '14px', fontFamily: 'Cairo', fontWeight: 'bold', fontSize: '0.9rem', textTransform: 'none', border: '2px solid', borderColor: mode === 'dark' ? '#00e5ff' : '#1976d2', color: mode === 'dark' ? '#00e5ff' : '#1976d2' });

const TransportsManagement = () => {
  const theme = useTheme(); const mode = theme.palette.mode;
  const { transports, loading, error, pagination, deleteTransport, changePage } = useTransports();
  const [showForm, setShowForm] = useState(false); const [editing, setEditing] = useState(null); const [deleting, setDeleting] = useState(null);

  if (loading && !transports.length) return <LoadingSpinner size="lg" text="جاري التحميل..." />;
  if (error && !transports.length) return <Alert severity="error">{error}</Alert>;

  return (
    <Container maxWidth="xl" sx={{ py: 4, direction: 'rtl' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Box><Typography variant="h4" fontWeight="bold">إدارة شركات النقل</Typography><Typography variant="body2" color="text.secondary">إضافة، تعديل، وحذف شركات النقل</Typography></Box>
        <Stack direction="row" spacing={2}><Button variant="outlined" startIcon={<FilterListIcon />} sx={secondaryBtnSx(mode)}>فلترة</Button><Button variant="contained" startIcon={<AddIcon />} onClick={() => { setEditing(null); setShowForm(true); }} sx={primaryBtnSx(mode)}>شركة جديدة</Button></Stack>
      </Box>
      {transports.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 4 }}><Typography variant="h2" sx={{ fontSize: '3rem' }}>🚛</Typography><Typography variant="h6">لا توجد شركات نقل</Typography><Button variant="contained" sx={{ mt: 2 }} onClick={() => setShowForm(true)}>أضف أول شركة</Button></Paper>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ borderRadius: 3, overflowX: 'auto' }}>
            <Table>
              <TableHead sx={{ bgcolor: mode === 'dark' ? '#132f4c' : '#f5f5f5' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>اسم الشركة</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>الحساب</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>المدير المسؤول</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontFamily: 'Cairo' }}>الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transports.map(t => <TransportTableRow key={t.id} transport={t} onEdit={() => { setEditing(t); setShowForm(true); }} onDelete={() => setDeleting(t)} />)}
              </TableBody>
            </Table>
          </TableContainer>
          {pagination.pages > 1 && <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}><Pagination count={pagination.pages} page={pagination.page} onChange={(_, p) => changePage(p)} color="primary" /></Box>}
        </>
      )}
      {showForm && <TransportForm transport={editing} onClose={() => setShowForm(false)} onSuccess={() => setShowForm(false)} />}
      {deleting && <DeleteConfirmModal title="حذف الشركة" message={`هل تريد حذف "${deleting.company_name}"؟`} onConfirm={async () => { await deleteTransport(deleting.id); setDeleting(null); }} onCancel={() => setDeleting(null)} />}
    </Container>
  );
};
export default TransportsManagement;





//لدعم ال card 
// import { useState } from 'react';
// import { Box, Container, Typography, Grid, Button, Paper, Pagination, Stack, useTheme, Alert } from '@mui/material';
// import AddIcon from '@mui/icons-material/Add';
// import FilterListIcon from '@mui/icons-material/FilterList';
// import useTransports from '../../hooks/useTransports';
// import TransportCard from '../../components/dashboard/TransportTableRow';
// import TransportForm from '../../components/dashboard/TransportForm';
// import DeleteConfirmModal from '../../components/dashboard/DeleteConfirmModal';
// import LoadingSpinner from '../../components/common/LoadingSpinner';

// const primaryBtnSx = (mode) => ({ borderRadius: '14px', fontFamily: 'Cairo', fontWeight: 'bold', fontSize: '0.95rem', textTransform: 'none', px: 3, py: 1.1, background: mode === 'dark' ? 'linear-gradient(135deg, #00e5ff, #7209b7)' : 'linear-gradient(135deg, #1976d2, #7209b7)', color: '#fff' });
// const secondaryBtnSx = (mode) => ({ borderRadius: '14px', fontFamily: 'Cairo', fontWeight: 'bold', fontSize: '0.9rem', textTransform: 'none', border: '2px solid', borderColor: mode === 'dark' ? '#00e5ff' : '#1976d2', color: mode === 'dark' ? '#00e5ff' : '#1976d2' });

// const TransportsManagement = () => {
//   const theme = useTheme(); const mode = theme.palette.mode;
//   const { transports, loading, error, pagination, transportTypes, deleteTransport, toggleStatus, changePage } = useTransports();
//   const [showForm, setShowForm] = useState(false); const [editing, setEditing] = useState(null); const [deleting, setDeleting] = useState(null);

//   if (loading && !transports.length) return <LoadingSpinner size="lg" text="جاري التحميل..." />;
//   if (error && !transports.length) return <Alert severity="error">{error}</Alert>;

//   return (
//     <Container maxWidth="xl" sx={{ py: 4, direction: 'rtl' }}>
//       <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
//         <Box><Typography variant="h4" fontWeight="bold">إدارة شركات النقل</Typography><Typography variant="body2" color="text.secondary">إضافة، تعديل، وحذف شركات النقل</Typography></Box>
//         <Stack direction="row" spacing={2}><Button variant="outlined" startIcon={<FilterListIcon />} sx={secondaryBtnSx(mode)}>فلترة</Button><Button variant="contained" startIcon={<AddIcon />} onClick={() => { setEditing(null); setShowForm(true); }} sx={primaryBtnSx(mode)}>شركة جديدة</Button></Stack>
//       </Box>
//       {transports.length === 0 ? (
//         <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 4 }}><Typography variant="h2" sx={{ fontSize: '3rem' }}>🚛</Typography><Typography variant="h6">لا توجد شركات نقل</Typography><Button variant="contained" sx={{ mt: 2 }} onClick={() => setShowForm(true)}>أضف أول شركة</Button></Paper>
//       ) : (
//         <Grid container spacing={3}>
//           {transports.map(t => (
//             <Grid size={{ xs: 12, sm: 6, md: 4 }} key={t.id}>
//               <TransportCard transport={t} transportTypes={transportTypes} onEdit={() => { setEditing(t); setShowForm(true); }} onDelete={() => setDeleting(t)} onToggleStatus={() => toggleStatus(t.id)} />
//             </Grid>
//           ))}
//         </Grid>
//       )}
//       {pagination.pages > 1 && <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><Pagination count={pagination.pages} page={pagination.page} onChange={(_, p) => changePage(p)} color="primary" /></Box>}
//       {showForm && <TransportForm transport={editing} onClose={() => setShowForm(false)} onSuccess={() => setShowForm(false)} />}
//       {deleting && <DeleteConfirmModal title="حذف الشركة" message={`هل تريد حذف "${deleting.name}"؟`} onConfirm={async () => { await deleteTransport(deleting.id); setDeleting(null); }} onCancel={() => setDeleting(null)} />}
//     </Container>
//   );
// };

// export default TransportsManagement;