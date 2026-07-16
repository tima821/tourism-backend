import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ExploreIcon from "@mui/icons-material/Explore";
import LuggageIcon from "@mui/icons-material/Luggage";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import PaymentsIcon from "@mui/icons-material/Payments";
import FlightIcon from "@mui/icons-material/Flight";
import HotelIcon from "@mui/icons-material/Hotel";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import RouteIcon from "@mui/icons-material/Route";
import RuleIcon from "@mui/icons-material/Rule";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import { useAuth } from "../contexts/AuthContext";

const drawerWidth = 270;

export default function AppShell({ mode, onToggleMode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up("lg"));
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();

  const links = [
    { to: "/app", label: "نظرة عامة", icon: <DashboardIcon /> },
    { to: "/", label: "استكشاف الرحلات", icon: <ExploreIcon /> },
    { to: "/app/trip-requests", label: "طلبات الرحلات", icon: <ReceiptLongIcon /> },
    { to: "/app/bookings", label: "حجوزاتي", icon: <LuggageIcon /> },
    { to: "/app/payments", label: "مدفوعاتي", icon: <PaymentsIcon /> },
  ];
  const adminLinks = [
    { to: "/app/admin/trips", label: "إدارة الرحلات", icon: <FlightIcon /> },
    { to: "/app/admin/lodgings", label: "إدارة الفنادق", icon: <HotelIcon /> },
    { to: "/app/admin/transit-providers", label: "شركات النقل", icon: <DirectionsBusIcon /> },
    { to: "/app/admin/travel-paths", label: "مسارات السفر", icon: <RouteIcon /> },
    { to: "/app/admin/operations", label: "الطلبات والحجوزات", icon: <RuleIcon /> },
  ];

  const renderLinks = (items) => items.map((item) => (
    <ListItemButton
      key={item.to}
      component={NavLink}
      to={item.to}
      end={item.to === "/app"}
      onClick={() => setMobileOpen(false)}
      sx={{
        borderRadius: 2,
        mx: 1,
        mb: 0.5,
        "&.active": { bgcolor: "primary.main", color: "primary.contrastText" },
        "&.active .MuiListItemIcon-root": { color: "inherit" },
      }}
    >
      <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
      <ListItemText primary={item.label} />
    </ListItemButton>
  ));

  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Toolbar sx={{ gap: 1.5 }}>
        <Avatar sx={{ bgcolor: "primary.main" }}><FlightIcon /></Avatar>
        <Box>
          <Typography fontWeight={800}>دليل السياحة</Typography>
          <Typography variant="caption" color="text.secondary">لوحة الخدمات</Typography>
        </Box>
      </Toolbar>
      <Divider />
      <List sx={{ py: 2 }}>{renderLinks(links)}</List>
      {isAdmin && (
        <>
          <Divider><Typography variant="caption">الإدارة</Typography></Divider>
          <List>{renderLinks(adminLinks)}</List>
        </>
      )}
      <Box sx={{ flexGrow: 1 }} />
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          صلاحيات الإدارة في الواجهة لا تغني عن حماية Laravel.
        </Typography>
      </Box>
    </Box>
  );

  const handleLogout = async () => {
    setAnchorEl(null);
    await logout();
    navigate("/login");
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{ width: { lg: `calc(100% - ${drawerWidth}px)` }, mr: { lg: `${drawerWidth}px` }, borderBottom: 1, borderColor: "divider" }}
      >
        <Toolbar>
          {!desktop && <IconButton onClick={() => setMobileOpen(true)} sx={{ ml: 1 }}><MenuIcon /></IconButton>}
          <Typography sx={{ flexGrow: 1 }} fontWeight={800}>مرحباً، {user?.username || "المستخدم"}</Typography>
          <Tooltip title={mode === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}>
            <IconButton onClick={onToggleMode}>{mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}</IconButton>
          </Tooltip>
          <IconButton onClick={(event) => setAnchorEl(event.currentTarget)}><Avatar sx={{ width: 34, height: 34 }}>{user?.username?.[0] || "م"}</Avatar></IconButton>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            <MenuItem onClick={() => { setAnchorEl(null); navigate("/app/profile"); }}><PersonIcon sx={{ ml: 1 }} />الملف الشخصي</MenuItem>
            <MenuItem onClick={handleLogout}><LogoutIcon sx={{ ml: 1 }} />تسجيل الخروج</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { lg: drawerWidth }, flexShrink: { lg: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }} sx={{ display: { xs: "block", lg: "none" }, "& .MuiDrawer-paper": { width: drawerWidth } }}>{drawer}</Drawer>
        <Drawer variant="permanent" open sx={{ display: { xs: "none", lg: "block" }, "& .MuiDrawer-paper": { width: drawerWidth } }}>{drawer}</Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, width: { lg: `calc(100% - ${drawerWidth}px)` }, minWidth: 0 }}>
        <Toolbar />
        <Box sx={{ p: { xs: 2, md: 3.5 }, maxWidth: 1500, mx: "auto" }}><Outlet /></Box>
      </Box>
    </Box>
  );
}
