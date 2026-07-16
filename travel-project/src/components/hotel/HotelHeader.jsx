import { Box, Typography, Avatar, IconButton, useTheme } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useApp } from '../../contexts/AppContext';

const HotelHeader = ({ hotel }) => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const navigate = useNavigate();
  const { toggleSidebar, toggleTheme } = useApp();

  const handleLogout = () => {
    localStorage.removeItem('hotel_token');
    localStorage.removeItem('hotel_info');
    toast.success('تم تسجيل الخروج');
    navigate('/login'); // ✅ التوجيه إلى صفحة الدخول العامة
  };

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderBottom: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}`,
        px: 3,
        py: 1.5,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      {/* الجهة اليمنى (في RTL) – زر القائمة + اسم الفندق */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <IconButton onClick={toggleSidebar} color="inherit">
          <MenuIcon />
        </IconButton>
        <Typography variant="body1" sx={{ fontFamily: 'Cairo' }}>
          {hotel?.name || 'مدير الفندق'}
        </Typography>
        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
          {hotel?.name?.charAt(0) || 'ف'}
        </Avatar>
      </Box>

      {/* الجهة اليسرى (في RTL) – أزرار الثيم والخروج */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton onClick={toggleTheme} color="inherit">
          {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
        </IconButton>
        <IconButton onClick={handleLogout} color="error">
          <LogoutIcon />
        </IconButton>
      </Box>
    </Box>
  );
};

export default HotelHeader;