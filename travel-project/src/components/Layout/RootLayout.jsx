// src/components/Layout/RootLayout.jsx
import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Container,
  Box,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Button,
  Typography,
  useTheme,
  useMediaQuery,
  Avatar,
  Tooltip,
  Menu,
  MenuItem,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import ListAltIcon from "@mui/icons-material/ListAlt";
import { useAuth } from "../../contexts/AuthContext";
import { useApp } from '../../contexts/AppContext'; // 🔹 استيراد

const RootLayout = () => {
   const { mode, toggleTheme } = useApp(); // ✅ الحصول من السياق
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));

  const handleLogout = () => {
    logout();
    navigate("/login");
    setIsMenuOpen(false);
    setAnchorEl(null);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // قائمة روابط المستخدم (بدون الرئيسية والرحلات)
  const menuItems = [
    ...(user
      ? [
          { path: "/my-bookings", label: "حجوزاتي", icon: <BookmarkIcon /> },
          { label: "تسجيل خروج", action: handleLogout, icon: <LogoutIcon /> },
        ]
      : [{ path: "/login", label: "دخول", icon: <PersonIcon /> }]),
  ];

  const drawerContent = (
    <Box sx={{ width: 250, pt: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "flex-start", px: 2, mb: 2 }}>
        <IconButton onClick={() => setIsMenuOpen(false)}>
          <CloseIcon />
        </IconButton>
      </Box>
      <List>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.label}
            onClick={() => {
              if (item.action) {
                item.action();
              } else {
                navigate(item.path);
                setIsMenuOpen(false);
              }
            }}
            component={item.action ? "button" : NavLink}
            to={item.path}
            sx={{
              fontFamily: "Cairo",
              "&.active": {
                bgcolor: "primary.main",
                color: "primary.contrastText",
                "& .MuiListItemText-primary": { fontWeight: "bold" },
              },
            }}
          >
            <Box sx={{ ml: 1, display: "flex", alignItems: "center", gap: 1 }}>
              {item.icon}
              <ListItemText primary={item.label} sx={{ fontFamily: "Cairo" }} />
            </Box>
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh", direction: "rtl" }}>
      <AppBar
        position="sticky"
        sx={{
          bgcolor: "primary.main",
          backgroundImage: "linear-gradient(135deg, #1976d2, #0d47a1)",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar sx={{ justifyContent: "space-between", px: { xs: 1, sm: 2 } }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <FlightTakeoffIcon sx={{ fontSize: 28 }} />
              <Typography variant="h6" sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                سياحة دليلي
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {/* زر تبديل الثيم */}
              <Tooltip title={mode === "dark" ? "الوضع النهاري" : "الوضع الليلي"}>
                <IconButton
                  onClick={toggleTheme}
                  sx={{
                    color: "#fff",
                    "&:hover": { color: "#ffeb3b" },
                  }}
                >
                  {mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
                </IconButton>
              </Tooltip>

              {isMobile ? (
                <IconButton color="inherit" onClick={() => setIsMenuOpen(true)} edge="start">
                  <MenuIcon />
                </IconButton>
              ) : (
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  {menuItems.map((item) => (
                    <Button
                      key={item.label}
                      component={item.action ? "button" : NavLink}
                      to={item.path}
                      onClick={item.action}
                      sx={{
                        color: "#fff",
                        fontFamily: "Cairo",
                        "&:hover": { color: "#ffeb3b" },
                        "&.active": { color: "#ffeb3b", fontWeight: "bold" },
                      }}
                    >
                      {item.icon && <Box sx={{ display: "inline-flex", ml: 0.5 }}>{item.icon}</Box>}
                      {item.label}
                    </Button>
                  ))}
                  {user && (
                    <Tooltip title="الملف الشخصي">
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          bgcolor: "secondary.main",
                          fontSize: "0.9rem",
                          fontWeight: "bold",
                          cursor: "pointer",
                        }}
                        onClick={handleMenuOpen}
                      >
                        {user.name?.charAt(0) || "م"}
                      </Avatar>
                    </Tooltip>
                  )}
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                    transformOrigin={{ vertical: "top", horizontal: "center" }}
                  >
                    <MenuItem onClick={() => { handleMenuClose(); navigate("/my-bookings"); }}>
                      <BookmarkIcon sx={{ ml: 1 }} /> حجوزاتي
                    </MenuItem>
                    <MenuItem onClick={() => { handleMenuClose(); navigate("/home"); }}>
                      <FlightTakeoffIcon sx={{ ml: 1 }} /> الرئيسية
                    </MenuItem>
                    <MenuItem onClick={handleLogout}>
                      <LogoutIcon sx={{ ml: 1 }} /> تسجيل خروج
                    </MenuItem>
                  </Menu>
                </Box>
              )}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer anchor="right" open={isMenuOpen} onClose={() => setIsMenuOpen(false)}>
        {drawerContent}
      </Drawer>

      <Container component="main" sx={{ flex: 1, py: 4, px: { xs: 2, sm: 3 } }}>
        <Outlet />
      </Container>

      <Box
        component="footer"
        sx={{
          bgcolor: theme.palette.mode === "dark" ? "#0a1929" : "#1e293b",
          color: "#fff",
          py: 3,
          mt: "auto",
        }}
      >
        <Container maxWidth="lg">
          <Typography  sx={{textAlign:"center", fontFamily: "Cairo", fontSize: "0.9rem" }}>
            © 2024 سياحة دليلي - جميع الحقوق محفوظة
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default RootLayout;