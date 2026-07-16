import { Outlet } from 'react-router-dom';
import { Box, useTheme } from '@mui/material';
import HotelSidebar from '../hotel/HotelSidebar';
import HotelHeader from '../hotel/HotelHeader';

const HotelDashboardLayout = () => {
  const theme = useTheme();
  const hotelInfo = JSON.parse(localStorage.getItem('hotel_info') || '{}');

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: theme.palette.background.default }}>
      <HotelSidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1, // ✅ يشغل كامل العرض بدون أي هامش
          width: '100%',
        }}
      >
        <HotelHeader hotel={hotelInfo} />
        <Box sx={{ p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default HotelDashboardLayout;