import { Outlet } from 'react-router-dom';
import { Box, useTheme } from '@mui/material';
import TransportManagerSidebar from '../transport/TransportManagerSidebar';
import TransportManagerHeader from '../transport/TransportManagerHeader';
import { useApp } from '../../contexts/AppContext';

const TransportDashboardLayout = () => {
  const theme = useTheme();
  const companyInfo = JSON.parse(localStorage.getItem('transport_info') || '{}');

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: theme.palette.background.default }}>
      {/* الـ Sidebar الآن يظهر فوق المحتوى ولا يزيحه */}
      <TransportManagerSidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: '100%',
          maxWidth: '100%',
          overflowX: 'hidden',
        }}
      >
        <TransportManagerHeader company={companyInfo} />
        <Box sx={{ p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default TransportDashboardLayout;