// src/pages/admin/UserRequestsDetails.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box, Container, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Button, useTheme, Alert
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import requestService from "../../services/requestService";
import api from "../../api/axios";
import toast from "react-hot-toast";

const UserRequestsDetails = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [requests, setRequests] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [userRes, requestsRes] = await Promise.all([
          api.get(`/users/${userId}`),
          requestService.getUserRequests(userId),
        ]);
        setUser(userRes.data.data);
        setRequests(requestsRes.data.data || []);
      } catch (err) {
        setError("فشل تحميل البيانات");
        toast.error("فشل تحميل البيانات");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId]);

  const statusConfig = {
    pending: { label: "قيد المراجعة", color: "warning" },
    approved: { label: "مقبول", color: "success" },
    rejected: { label: "مرفوض", color: "error" },
  };

  if (loading) return <Typography>جاري التحميل...</Typography>;

  return (
    <Container maxWidth="xl" sx={{ py: 4, direction: "rtl" }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>
        العودة
      </Button>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>
        طلبات المستخدم
      </Typography>
      {user && (
        <Typography variant="h6" sx={{ mb: 3, color: "text.secondary" }}>
          {user.username} - {user.email}
        </Typography>
      )}

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper} sx={{ borderRadius: 3, overflowX: "auto" }}>
        <Table>
          <TableHead sx={{ bgcolor: mode === "dark" ? "#132f4c" : "#f5f5f5" }}>
            <TableRow>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>المعرف</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>عدد المقاعد</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>وسيلة النقل</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>نوع الطلب</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>فندق مطلوب</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>عدد الغرف</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>من</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>إلى</TableCell>
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>الحالة</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {requests.map((req) => (
              <TableRow key={req.id} hover>
                <TableCell>{req.id}</TableCell>
                <TableCell>{req.seats_count}</TableCell>
                <TableCell>{req.transport_type}</TableCell>
                <TableCell>{req.request_type}</TableCell>
                <TableCell>{req.hotel_required ? "نعم" : "لا"}</TableCell>
                <TableCell>{req.rooms_count || 0}</TableCell>
                <TableCell>{req.from_location || "-"}</TableCell>
                <TableCell>{req.to_location || "-"}</TableCell>
                <TableCell>
                  <Chip
                    label={statusConfig[req.request_status]?.label || req.request_status}
                    color={statusConfig[req.request_status]?.color || "default"}
                    size="small"
                    sx={{ fontFamily: "Cairo" }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default UserRequestsDetails;