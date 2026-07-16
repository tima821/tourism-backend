// src/components/dashboard/Sidebar.jsx
import { NavLink } from "react-router-dom";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  useTheme,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import HotelIcon from "@mui/icons-material/Hotel";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import PeopleIcon from "@mui/icons-material/People";
import AssignmentIcon from "@mui/icons-material/Assignment";

const DRAWER_WIDTH = 260;

const menuItems = [
  { path: "/dashboard", name: "لوحة التحكم", icon: DashboardIcon },
  { path: "/dashboard/trips", name: "إدارة الرحلات", icon: CalendarMonthIcon },
  { path: "/dashboard/requests", name: "طلبات المستخدمين", icon: AssignmentIcon },
  { path: "/dashboard/users", name: "إدارة المستخدمين", icon: PeopleIcon },
  { path: "/dashboard/hotels", name: "إدارة الفنادق", icon: HotelIcon },
  { path: "/dashboard/transport", name: "شركات النقل", icon: LocalShippingIcon },
];

const Sidebar = ({ open, onClose }) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const drawerContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", bgcolor: mode === "dark" ? "#0a1929" : "#1976d2", color: "#fff" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 64,
          borderBottom: `1px solid ${mode === "dark" ? "#132f4c" : "rgba(255,255,255,0.2)"}`,
          flexShrink: 0,
        }}
      >
        <Typography variant="h6" sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
          سياحة دليلي
        </Typography>
      </Box>
      <List sx={{ mt: 2, flex: 1, overflowY: "auto" }}>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/dashboard"}
            style={{ textDecoration: "none" }}
          >
            {({ isActive }) => (
              <ListItemButton
                sx={{
                  py: 1.5,
                  px: 2.5,
                  justifyContent: "flex-start",
                  bgcolor: isActive ? (mode === "dark" ? "#0b3b5c" : "#1565c0") : "transparent",
                  borderRight: isActive ? `4px solid ${mode === "dark" ? "#00e5ff" : "#ffeb3b"}` : "none",
                  "&:hover": { bgcolor: mode === "dark" ? "#0d3b5e" : "#1e88e5" },
                }}
                onClick={onClose} // إغلاق الـ Drawer عند النقر على أي عنصر
              >
                <ListItemIcon sx={{ color: "#fff", minWidth: 40 }}>
                  <item.icon />
                </ListItemIcon>
                <ListItemText
                  primary={item.name}
                  sx={{
                    "& .MuiTypography-root": {
                      fontFamily: "Cairo",
                      fontWeight: isActive ? "bold" : "normal",
                      fontSize: "0.95rem",
                    },
                  }}
                />
              </ListItemButton>
            )}
          </NavLink>
        ))}
      </List>
    </Box>
  );

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{
        "& .MuiDrawer-paper": {
          width: DRAWER_WIDTH,
          bgcolor: mode === "dark" ? "#0a1929" : "#1976d2",
          color: "#fff",
          borderLeft: "none",
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;