import { Box, Typography, Avatar, IconButton, useTheme } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useApp } from '../../contexts/AppContext';
import { useAuth } from '../../contexts/AuthContext'; // إذا كان موجودًا

const TransportManagerHeader = ({ company }) => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const navigate = useNavigate();
  const { toggleSidebar, toggleTheme } = useApp();
  const { logout } = useAuth();

  const handleLogout = () => {
    if (logout) {
      logout();
    } else {
      localStorage.removeItem('transport_token');
      localStorage.removeItem('transport_info');
    }
    toast.success('تم تسجيل الخروج');
    navigate('/login');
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
      {/* الجهة اليمنى (في RTL) - اسم الشركة والصورة وزر القائمة */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {/* ✅ زر القائمة أصبح هنا (على اليمين) */}
        <IconButton onClick={toggleSidebar} color="inherit">
          <MenuIcon />
        </IconButton>
        <Typography variant="body1" sx={{ fontFamily: 'Cairo' }}>
          {company?.name || 'شركة النقل'}
        </Typography>
        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
          {company?.name?.charAt(0) || 'ن'}
        </Avatar>
      </Box>

      {/* الجهة اليسرى - أزرار الثيم والخروج */}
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

export default TransportManagerHeader;






// import LogoutIcon from '@mui/icons-material/Logout';
// import MenuIcon from '@mui/icons-material/Menu';
// import Brightness4Icon from '@mui/icons-material/Brightness4';
// import Brightness7Icon from '@mui/icons-material/Brightness7';
// import { useNavigate } from 'react-router-dom';
// import toast from 'react-hot-toast';
// import { useApp } from '../../contexts/AppContext';
// import { useAuth } from '../../contexts/AuthContext'; // إذا كنت تستخدم AuthContext

// const TransportManagerHeader = ({ company }) => {
//   const theme = useTheme();
//   const mode = theme.palette.mode;
//   const navigate = useNavigate();
//   const { toggleSidebar, toggleTheme } = useApp(); // من AppContext
//   const { logout } = useAuth(); // إذا كان لديك logout من AuthContext

//   const handleLogout = () => {
//     // استخدام logout من AuthContext إن وجد، وإلا ننظف التخزين المحلي
//     if (logout) {
//       logout();
//     } else {
//       localStorage.removeItem('transport_token');
//       localStorage.removeItem('transport_info');
//     }
//     toast.success('تم تسجيل الخروج');
//     navigate('/login'); // ← التغيير الأهم: التوجيه إلى صفحة الدخول العامة
//   };

//   return (
//     <Box
//       sx={{
//         bgcolor: 'background.paper',
//         borderBottom: `1px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}`,
//         px: 3,
//         py: 1.5,
//         display: 'flex',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//       }}
//     >
//       {/* الجهة اليمنى (في الـ RTL) - اسم الشركة والصورة */}
//       <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
//         <Typography variant="body1" sx={{ fontFamily: 'Cairo' }}>
//           {company?.name || 'شركة النقل'}
//         </Typography>
//         <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
//           {company?.name?.charAt(0) || 'ن'}
//         </Avatar>
//       </Box>

//       {/* الجهة اليسرى - الأزرار */}
//       <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//         {/* زر طي/فتح الـ Sidebar */}
//         <IconButton onClick={toggleSidebar} color="inherit">
//           <MenuIcon />
//         </IconButton>

//         {/* زر تبديل الثيم */}
//         <IconButton onClick={toggleTheme} color="inherit">
//           {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
//         </IconButton>

//         {/* زر الخروج */}
//         <IconButton onClick={handleLogout} color="error">
//           <LogoutIcon />
//         </IconButton>
//       </Box>
//     </Box>
//   );
// };

// export default TransportManagerHeader;




