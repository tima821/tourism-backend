import { NavLink } from 'react-router-dom';
import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, Box, Typography, useTheme } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import NotificationsIcon from '@mui/icons-material/Notifications';
import BookOnlineIcon from '@mui/icons-material/BookOnline';
import { useApp } from '../../contexts/AppContext';

const drawerWidth = 260;

const menuItems = [
  { path: '/hotel-dashboard', name: 'لوحة التحكم', icon: DashboardIcon },
  { path: '/hotel-dashboard/notifications', name: 'الإشعارات', icon: NotificationsIcon },
  { path: '/hotel-dashboard/bookings', name: 'الحجوزات', icon: BookOnlineIcon },
];

const HotelSidebar = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const { sidebarOpen, toggleSidebar } = useApp(); // ✅ جلب الحالة والدالة

  return (
    <Drawer
      variant="temporary" // ✅ تظهر فوق المحتوى ولا تزيحه
      anchor="right"
      open={sidebarOpen}
      onClose={toggleSidebar} // ✅ إغلاق عند النقر خارج الـ Drawer
      sx={{
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          bgcolor: mode === 'dark' ? '#0a1929' : '#1976d2',
          color: '#fff',
          borderLeft: 'none',
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 64,
          borderBottom: `1px solid ${mode === 'dark' ? '#132f4c' : 'rgba(255,255,255,0.2)'}`,
        }}
      >
        <Typography variant="h6" sx={{ fontFamily: 'Cairo', fontWeight: 'bold' }}>
          لوحة الفندق
        </Typography>
      </Box>
      <List sx={{ mt: 2 }}>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            style={{ textDecoration: 'none' }}
            onClick={toggleSidebar} // ✅ إغلاق الـ Drawer عند اختيار صفحة
          >
            {({ isActive }) => (
              <ListItemButton
                sx={{
                  py: 1.5,
                  px: 2.5,
                  bgcolor: isActive ? (mode === 'dark' ? '#0b3b5c' : '#1565c0') : 'transparent',
                  borderRight: isActive ? `4px solid ${mode === 'dark' ? '#00e5ff' : '#ffeb3b'}` : 'none',
                  '&:hover': { bgcolor: mode === 'dark' ? '#0d3b5e' : '#1e88e5' },
                }}
              >
                <ListItemIcon sx={{ color: '#fff', minWidth: 40 }}>
                  <item.icon />
                </ListItemIcon>
                <ListItemText
                  primary={item.name}
                  sx={{
                    '& .MuiTypography-root': {
                      fontFamily: 'Cairo',
                      fontWeight: isActive ? 'bold' : 'normal',
                      fontSize: '0.95rem',
                    },
                  }}
                />
              </ListItemButton>
            )}
          </NavLink>
        ))}
      </List>
    </Drawer>
  );
};

export default HotelSidebar;