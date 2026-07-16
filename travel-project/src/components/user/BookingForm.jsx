//src/components/user/BookingForm.jsx 
import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  Box,
  useTheme,
  IconButton,
  Alert,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import bookingService from "../../services/bookingService";

const BookingForm = ({ tripId, booking, onClose, onSuccess }) => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const isEditing = Boolean(booking);

  const [formData, setFormData] = useState({
    trip_id: booking?.trip_id || tripId || "",
    booking_type: booking?.booking_type || "فردي",
    age_category: booking?.age_category || "بالغ",
    hotel_rooms: booking?.hotel_rooms || "",
    seats_count: booking?.seats_count || "",
    national_id: booking?.national_id || "",
    passport_number: booking?.passport_number || "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // التحقق من أن الأرقام ليست سالبة
    if (["hotel_rooms", "seats_count"].includes(name) && value && parseFloat(value) < 0) {
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(""); // مسح الخطأ عند التغيير
  };

  const validateForm = () => {
    if (!formData.trip_id) {
      setError("يرجى تحديد رقم الرحلة");
      return false;
    }
    if (!formData.booking_type) {
      setError("يرجى تحديد نوع الحجز");
      return false;
    }
    if (!formData.age_category) {
      setError("يرجى تحديد فئة العمر");
      return false;
    }
    if (!formData.hotel_rooms || formData.hotel_rooms <= 0) {
      setError("عدد الغرف يجب أن يكون أكبر من 0");
      return false;
    }
    if (!formData.seats_count || formData.seats_count <= 0) {
      setError("عدد المقاعد يجب أن يكون أكبر من 0");
      return false;
    }
    if (!formData.national_id || formData.national_id.trim() === "") {
      setError("يرجى إدخال رقم الهوية الوطنية");
      return false;
    }
    if (!formData.passport_number || formData.passport_number.trim() === "") {
      setError("يرجى إدخال رقم جواز السفر");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const payload = {
      trip_id: Number(formData.trip_id),
      booking_type: formData.booking_type,
      age_category: formData.age_category,
      hotel_rooms: Number(formData.hotel_rooms),
      seats_count: Number(formData.seats_count),
      national_id: formData.national_id.trim(),
      passport_number: formData.passport_number.trim(),
    };

    console.log("🚀 بيانات الحجز المرسلة:", payload);

    setLoading(true);
    try {
      if (isEditing) {
        console.log(`📝 تحديث الحجز #${booking.id}`);
        await bookingService.updateBooking(booking.id, payload);
        setSuccess(true);
      } else {
        console.log("✅ إنشاء حجز جديد");
        await bookingService.createBooking(payload);
        setSuccess(true);
      }

      setTimeout(() => {
        onSuccess?.();
      }, 800);
    } catch (err) {
      console.error("❌ خطأ:", err);
      let errorMessage = "حدث خطأ غير متوقع";

      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.errors) {
        const errors = err.response.data.errors;
        errorMessage = Object.entries(errors)
          .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(", ") : msgs}`)
          .join("; ");
      } else if (typeof err.response?.data === 'string') {
        errorMessage = err.response.data;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="md"
      fullWidth
      dir="rtl"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 4,
            bgcolor: "background.paper",
            border: `1px solid ${mode === "dark" ? "#132f4c" : "#e0e0e0"}`,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${mode === "dark" ? "#132f4c" : "#e0e0e0"}`,
          fontFamily: "Cairo",
          fontWeight: "bold",
          fontSize: "1.3rem",
        }}
      >
        {isEditing ? `تعديل الحجز #${booking.id}` : "إضافة حجز جديد"}
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2, fontFamily: "Cairo", whiteSpace: "pre-wrap" }}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 2, fontFamily: "Cairo" }}>
            {isEditing ? "تم تحديث الحجز بنجاح ✓" : "تم إنشاء الحجز بنجاح ✓"}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2.5}>
            {/* معرف الرحلة */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="trip_id"
                label="رقم الرحلة"
                type="number"
                value={formData.trip_id}
                onChange={handleChange}
                disabled={isEditing}
                slotProps={{ htmlInput: { min: 1 } }}
                required
                helperText={isEditing ? "لا يمكن تغيير رقم الرحلة" : "أدخل رقم الرحلة"}
              />
            </Grid>

            {/* نوع الحجز */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="booking_type"
                label="نوع الحجز"
                select
                value={formData.booking_type}
                onChange={handleChange}
                required
              >
                <MenuItem value="فردي">فردي</MenuItem>
                <MenuItem value="جماعي">جماعي</MenuItem>
              </TextField>
            </Grid>

            {/* فئة العمر */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="age_category"
                label="فئة العمر"
                select
                value={formData.age_category}
                onChange={handleChange}
                required
              >
                <MenuItem value="بالغ">بالغ</MenuItem>
                <MenuItem value="طفل">طفل</MenuItem>
                <MenuItem value="كبير السن">كبير السن</MenuItem>
              </TextField>
            </Grid>

            {/* عدد الغرف */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="hotel_rooms"
                label="عدد الغرف الفندقية"
                type="number"
                value={formData.hotel_rooms}
                onChange={handleChange}
                slotProps={{ htmlInput: { min: 1 } }}
                required
                helperText="الحد الأدنى: 1 غرفة"
              />
            </Grid>

            {/* عدد المقاعد */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="seats_count"
                label="عدد المقاعد"
                type="number"
                value={formData.seats_count}
                onChange={handleChange}
                slotProps={{ htmlInput: { min: 1 } }}
                required
                helperText="الحد الأدنى: 1 مقعد"
              />
            </Grid>

            {/* رقم الهوية الوطنية */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="national_id"
                label="رقم الهوية الوطنية"
                value={formData.national_id}
                onChange={handleChange}
                required
                helperText="مثال: 1234567599"
                placeholder="أدخل رقم الهوية الوطنية"
              />
            </Grid>

            {/* رقم جواز السفر */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="passport_number"
                label="رقم جواز السفر"
                value={formData.passport_number}
                onChange={handleChange}
                required
                helperText="مثال: AB283456"
                placeholder="أدخل رقم جواز السفر"
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions
        sx={{
          p: 2,
          gap: 1,
          borderTop: `1px solid ${mode === "dark" ? "#132f4c" : "#e0e0e0"}`,
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          disabled={loading}
          sx={{
            fontFamily: "Cairo",
            borderRadius: 2,
            borderColor: mode === "dark" ? "#00e5ff" : "#1976d2",
            color: mode === "dark" ? "#00e5ff" : "#1976d2",
          }}
        >
          إلغاء
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={loading || success}
          variant="contained"
          sx={{
            fontFamily: "Cairo",
            fontWeight: "bold",
            background:
              mode === "dark"
                ? "linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)"
                : "linear-gradient(135deg, #1976d2 0%, #7209b7 100%)",
            color: "#fff",
            borderRadius: 2,
            px: 4,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          {loading && <CircularProgress size={20} sx={{ color: "#fff" }} />}
          {loading ? "جاري..." : isEditing ? "حفظ التعديلات" : "إضافة الحجز"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BookingForm;

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="md"
      fullWidth
      dir="rtl"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 4,
            bgcolor: "background.paper",
            border: `1px solid ${mode === "dark" ? "#132f4c" : "#e0e0e0"}`,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${mode === "dark" ? "#132f4c" : "#e0e0e0"}`,
          fontFamily: "Cairo",
          fontWeight: "bold",
        }}
      >
        {isEditing ? "تعديل الحجز" : "إضافة حجز جديد"}
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2, fontFamily: "Cairo", whiteSpace: "pre-wrap" }}>
            {error}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2.5}>
            {/* معرف الرحلة */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="trip_id"
                label="رقم الرحلة"
                type="number"
                value={formData.trip_id}
                onChange={handleChange}
                disabled={isEditing}
                slotProps={{ htmlInput: { min: 1 } }}
                required
              />
            </Grid>

            {/* نوع الحجز */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="booking_type"
                label="نوع الحجز"
                select
                value={formData.booking_type}
                onChange={handleChange}
                required
              >
                <MenuItem value="فردي">فردي</MenuItem>
                <MenuItem value="جماعي">جماعي</MenuItem>
              </TextField>
            </Grid>

            {/* فئة العمر */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="age_category"
                label="فئة العمر"
                select
                value={formData.age_category}
                onChange={handleChange}
                required
              >
                <MenuItem value="بالغ">بالغ</MenuItem>
                <MenuItem value="طفل">طفل</MenuItem>
                <MenuItem value="كبير السن">كبير السن</MenuItem>
              </TextField>
            </Grid>

            {/* عدد الغرف */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="hotel_rooms"
                label="عدد الغرف الفندقية"
                type="number"
                value={formData.hotel_rooms}
                onChange={handleChange}
                slotProps={{ htmlInput: { min: 1 } }}
                required
              />
            </Grid>

            {/* عدد المقاعد */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="seats_count"
                label="عدد المقاعد"
                type="number"
                value={formData.seats_count}
                onChange={handleChange}
                slotProps={{ htmlInput: { min: 1 } }}
                required
              />
            </Grid>

            {/* رقم الهوية الوطنية */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="national_id"
                label="رقم الهوية الوطنية"
                value={formData.national_id}
                onChange={handleChange}
                required
                helperText="أدخل رقم الهوية الوطنية"
              />
            </Grid>

            {/* رقم جواز السفر */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="passport_number"
                label="رقم جواز السفر"
                value={formData.passport_number}
                onChange={handleChange}
                required
                helperText="أدخل رقم جواز السفر"
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions
        sx={{
          p: 2,
          gap: 1,
          borderTop: `1px solid ${mode === "dark" ? "#132f4c" : "#e0e0e0"}`,
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            fontFamily: "Cairo",
            borderRadius: 2,
            borderColor: mode === "dark" ? "#00e5ff" : "#1976d2",
            color: mode === "dark" ? "#00e5ff" : "#1976d2",
          }}
        >
          إلغاء
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={loading}
          variant="contained"
          sx={{
            fontFamily: "Cairo",
            fontWeight: "bold",
            background:
              mode === "dark"
                ? "linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)"
                : "linear-gradient(135deg, #1976d2 0%, #7209b7 100%)",
            color: "#fff",
            borderRadius: 2,
            px: 4,
          }}
        >
          {loading ? "جاري الحفظ..." : isEditing ? "حفظ التعديلات" : "إضافة الحجز"}
        </Button>
      </DialogActions>
    </Dialog>
  );


export default BookingForm;
