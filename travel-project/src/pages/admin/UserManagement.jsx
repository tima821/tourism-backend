// src/pages/admin/UserManagement.jsx
import { useState, useEffect } from "react";
import {
  Box, Container, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Avatar,
  Button, useTheme, Alert
} from "@mui/material";
import BlockIcon from "@mui/icons-material/Block";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import VisibilityIcon from "@mui/icons-material/Visibility";
import requestService from "../../services/requestService";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const UserManagement = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await requestService.getAllUsers({ role: "user" });
      setUsers(res.data.data || []);
    } catch (err) {
      setError("فشل تحميل المستخدمين");
      toast.error("فشل تحميل المستخدمين");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    try {
      await requestService.toggleUserStatus(userId, newStatus);
      toast.success(`تم ${newStatus === "active" ? "تفعيل" : "تعطيل"} المستخدم`);
      fetchUsers();
    } catch (err) {
      toast.error("فشل تغيير حالة المستخدم");
    }
  };

  const viewUserRequests = (userId) => {
    navigate(`/dashboard/user-requests/${userId}`);
  };

  if (loading) return <Typography>جاري التحميل...</Typography>;

  return (
    <Container maxWidth="xl" sx={{ py: 4, direction: "rtl" }}>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 4 }}>
        إدارة المستخدمين
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper} sx={{ borderRadius: 3, overflowX: "auto" }}>
        <Table>
          <TableHead sx={{ bgcolor: mode === "dark" ? "#132f4c" : "#f5f5f5" }}>
            <TableRow>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>المعرف</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>اسم المستخدم</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>البريد الإلكتروني</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>رقم الهاتف</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>الحالة</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>الإجراءات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} hover>
                <TableCell>{user.id}</TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main" }}>
                      {user.username?.charAt(0) || "U"}
                    </Avatar>
                    {user.username}
                  </Box>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.phone || "-"}</TableCell>
                <TableCell>
                  <Chip
                    label={user.status === "active" ? "نشط" : "معطل"}
                    color={user.status === "active" ? "success" : "error"}
                    size="small"
                    sx={{ fontFamily: "Cairo" }}
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <IconButton color="info" onClick={() => viewUserRequests(user.id)}>
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton
                      color={user.status === "active" ? "warning" : "success"}
                      onClick={() => handleToggleStatus(user.id, user.status)}
                    >
                      {user.status === "active" ? <BlockIcon /> : <CheckCircleIcon />}
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default UserManagement;