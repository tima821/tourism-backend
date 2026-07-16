// src/pages/admin/UserRequests.jsx
import { useState, useEffect } from "react";
import {
  Box, Container, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Button, useTheme, Alert
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import VisibilityIcon from "@mui/icons-material/Visibility";
import requestService from "../../services/requestService";
import toast from "react-hot-toast";

const UserRequests = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rejectDialog, setRejectDialog] = useState({ open: false, id: null });
  const [rejectReason, setRejectReason] = useState("");

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await requestService.getAllRequests({ status: 'pending' });
      setRequests(res.data.data || []);
    } catch (err) {
      setError("فشل تحميل الطلبات");
      toast.error("فشل تحميل الطلبات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (id) => {
    try {
      await requestService.updateRequestStatus(id, 'approved');
      toast.success("تم قبول الطلب");
      fetchRequests();
    } catch (err) {
      toast.error("فشل قبول الطلب");
    }
  };

  const handleReject = async () => {
    try {
      await requestService.updateRequestStatus(rejectDialog.id, 'rejected', rejectReason);
      toast.success("تم رفض الطلب");
      setRejectDialog({ open: false, id: null });
      setRejectReason("");
      fetchRequests();
    } catch (err) {
      toast.error("فشل رفض الطلب");
    }
  };

  const statusConfig = {
    pending: { label: "قيد المراجعة", color: "warning" },
    approved: { label: "مقبول", color: "success" },
    rejected: { label: "مرفوض", color: "error" },
  };

  if (loading) return <Typography>جاري التحميل...</Typography>;

  return (
    <Container maxWidth="xl" sx={{ py: 4, direction: "rtl" }}>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 4 }}>
        طلبات المستخدمين
      </Typography>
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
              <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>الإجراءات</TableCell>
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
                <TableCell>
                  <Stack direction="row" spacing={1}>
                    {req.request_status === "pending" && (
                      <>
                        <IconButton color="success" onClick={() => handleApprove(req.id)}>
                          <CheckCircleIcon />
                        </IconButton>
                        <IconButton color="error" onClick={() => setRejectDialog({ open: true, id: req.id })}>
                          <CancelIcon />
                        </IconButton>
                      </>
                    )}
                    <IconButton color="info"><VisibilityIcon /></IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog
        open={rejectDialog.open}
        onClose={() => setRejectDialog({ open: false, id: null })}
        maxWidth="sm"
        fullWidth
        dir="rtl"
      >
        <DialogTitle sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>رفض الطلب</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="سبب الرفض (اختياري)"
            multiline
            rows={2}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialog({ open: false, id: null })}>إلغاء</Button>
          <Button onClick={handleReject} variant="contained" color="error">تأكيد الرفض</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default UserRequests;