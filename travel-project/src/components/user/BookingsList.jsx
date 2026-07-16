//src/components/user/BookingsList.jsx
import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  useTheme,
  Box,
  TextField,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import useBookings from "../../hooks/useBookings";
import BookingForm from "./BookingForm";

const BookingsList = ({ tripId = null, onRefresh }) => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const { bookings, loading, fetchAllBookings, fetchTripBookings, deleteBooking } = useBookings();

  const [showForm, setShowForm] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [filters, setFilters] = useState({ booking_type: "", age_category: "" });

  // جلب البيانات عند تحميل المكون أو تغيير tripId
  useEffect(() => {
    const loadBookings = async () => {
      try {
        if (tripId) {
          await fetchTripBookings(tripId);
        } else {
          await fetchAllBookings();
        }
      } catch (error) {
        console.error("خطأ في جلب الحجوزات:", error);
      }
    };

    loadBookings();
  }, [tripId, fetchAllBookings, fetchTripBookings]);

  const filteredBookings = bookings.filter((booking) => {
    if (tripId && booking.trip_id !== tripId) return false;
    if (filters.booking_type && booking.booking_type !== filters.booking_type) return false;
    if (filters.age_category && booking.age_category !== filters.age_category) return false;
    return true;
  });

  const handleEdit = (booking) => {
    setEditingBooking(booking);
    setShowForm(true);
  };

  const handleDelete = async () => {
    if (deleteConfirm) {
      try {
        await deleteBooking(deleteConfirm);
        setDeleteConfirm(null);
        onRefresh?.();
      } catch (error) {
        console.error("خطأ في حذف الحجز:", error);
      }
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingBooking(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    // إعادة تحميل البيانات
    if (tripId) {
      fetchTripBookings(tripId);
    } else {
      fetchAllBookings();
    }
    onRefresh?.();
  };

  const getBookingTypeColor = (type) => {
    return type === "فردي" ? "primary" : "secondary";
  };

  const getAgeCategoryColor = (category) => {
    const colors = {
      بالغ: "info",
      طفل: "success",
      "كبير السن": "warning",
    };
    return colors[category] || "default";
  };

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: mode === "dark" ? "0 8px 24px rgba(0,0,0,0.4)" : "0 2px 8px rgba(0,0,0,0.1)",
        bgcolor: mode === "dark" ? "#1e293b" : "#fff",
        border: `1px solid ${mode === "dark" ? "#334155" : "#e0e0e0"}`,
      }}
    >
      <CardHeader
        title="الحجوزات"
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingBooking(null);
              setShowForm(true);
            }}
            sx={{
              background:
                mode === "dark"
                  ? "linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)"
                  : "linear-gradient(135deg, #1976d2 0%, #7209b7 100%)",
              fontFamily: "Cairo",
            }}
          >
            إضافة حجز
          </Button>
        }
        sx={{ fontFamily: "Cairo", fontWeight: "bold" }}
      />

      {/* التصفية */}
      <Box sx={{ px: 2, pb: 2, display: "flex", gap: 2, flexWrap: "wrap" }}>
        <TextField
          select
          size="small"
          label="نوع الحجز"
          value={filters.booking_type}
          onChange={(e) => setFilters({ ...filters, booking_type: e.target.value })}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">الكل</MenuItem>
          <MenuItem value="فردي">فردي</MenuItem>
          <MenuItem value="جماعي">جماعي</MenuItem>
        </TextField>

        <TextField
          select
          size="small"
          label="فئة العمر"
          value={filters.age_category}
          onChange={(e) => setFilters({ ...filters, age_category: e.target.value })}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">الكل</MenuItem>
          <MenuItem value="بالغ">بالغ</MenuItem>
          <MenuItem value="طفل">طفل</MenuItem>
          <MenuItem value="كبير السن">كبير السن</MenuItem>
        </TextField>
      </Box>

      <CardContent sx={{ p: 0 }}>
        {loading ? (
          <Box sx={{ p: 4, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <CircularProgress />
          </Box>
        ) : filteredBookings.length === 0 ? (
          <Box sx={{ p: 2, textAlign: "center", color: "text.secondary", fontFamily: "Cairo" }}>
            لا توجد حجوزات
          </Box>
        ) : (
          <TableContainer component={Paper} sx={{ bgcolor: "transparent" }}>
            <Table dir="rtl">
              <TableHead>
                <TableRow sx={{ bgcolor: mode === "dark" ? "#0f172a" : "#f5f5f5" }}>
                  <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    رقم الحجز
                  </TableCell>
                  <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    رقم الرحلة
                  </TableCell>
                  <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    النوع
                  </TableCell>
                  <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    فئة العمر
                  </TableCell>
                  <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    الغرف
                  </TableCell>
                  <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    المقاعد
                  </TableCell>
                  <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    الهوية الوطنية
                  </TableCell>
                  <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    جواز السفر
                  </TableCell>
                  <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    الإجراءات
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBookings.map((booking) => (
                  <TableRow
                    key={booking.id}
                    sx={{
                      "&:hover": {
                        bgcolor: mode === "dark" ? "rgba(255,229,109,0.1)" : "rgba(25, 118, 210, 0.05)",
                      },
                    }}
                  >
                    <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                      #{booking.id}
                    </TableCell>
                    <TableCell sx={{ fontFamily: "Cairo" }}>{booking.trip_id}</TableCell>
                    <TableCell>
                      <Chip
                        label={booking.booking_type}
                        color={booking.booking_type === "فردي" ? "primary" : "secondary"}
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={booking.age_category}
                        color={
                          booking.age_category === "بالغ"
                            ? "info"
                            : booking.age_category === "طفل"
                            ? "success"
                            : "warning"
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    <TableCell sx={{ fontFamily: "Cairo", textAlign: "center" }}>
                      {booking.hotel_rooms}
                    </TableCell>
                    <TableCell sx={{ fontFamily: "Cairo", textAlign: "center" }}>
                      {booking.seats_count}
                    </TableCell>
                    <TableCell sx={{ fontFamily: "monospace", fontSize: "0.85rem" }}>
                      {booking.national_id}
                    </TableCell>
                    <TableCell sx={{ fontFamily: "monospace", fontSize: "0.85rem" }}>
                      {booking.passport_number}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleEdit(booking)}
                        title="تعديل"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteConfirm(booking.id)}
                        title="حذف"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>

      {/* نموذج الحجز */}
      {showForm && (
        <BookingForm
          tripId={tripId}
          booking={editingBooking}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}

      {/* تأكيد الحذف */}
      <Dialog open={Boolean(deleteConfirm)} onClose={() => setDeleteConfirm(null)}>
        <DialogTitle sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>تأكيد الحذف</DialogTitle>
        <DialogContent sx={{ fontFamily: "Cairo" }}>
          هل تريد فعلاً حذف هذا الحجز؟ هذا الإجراء لا يمكن التراجع عنه.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirm(null)} sx={{ fontFamily: "Cairo" }}>
            إلغاء
          </Button>
          <Button
            onClick={handleDelete}
            color="error"
            variant="contained"
            sx={{ fontFamily: "Cairo" }}
          >
            حذف نهائياً
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
};

export default BookingsList;
