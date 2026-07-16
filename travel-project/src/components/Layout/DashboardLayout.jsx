import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';
import Sidebar from '../dashboard/Sidebar';
import Header from '../dashboard/Header';
import { useAuth } from '../../contexts/AuthContext';
import { useApp } from '../../contexts/AppContext';

const DashboardLayout = () => {
  const { user } = useAuth();
  const { mode, toggleTheme } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleDrawerToggle = () => {
    setDrawerOpen((prev) => !prev);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: mode === 'dark' ? '#050c14' : '#f4f6f8' }}>
      <Sidebar open={drawerOpen} onClose={handleDrawerToggle} />
      <Box component="main" sx={{ flexGrow: 1, width: '100%', maxWidth: '100%', minWidth: 0, p: 0 }}>
        <Header
          user={user}
          toggleTheme={toggleTheme}
          mode={mode}
          onDrawerToggle={handleDrawerToggle}
          drawerOpen={drawerOpen}
        />
        <Box sx={{ width: '100%', maxWidth: '100%', p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardLayout;