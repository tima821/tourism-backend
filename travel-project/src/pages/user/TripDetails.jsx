// src/pages/user/TripDetails.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Box,
  Typography,
  Button,
  Card,
  CardMedia,
  CardContent,
  Grid,
  Stack,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  useTheme,
} from "@mui/material";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import PeopleIcon from "@mui/icons-material/People";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
// ✅ الإصلاح: هذا الاستيراد كان مفقوداً بالكامل، وكانت الدالة fetchTripDetails
// تستخدم api.get(...) مباشرة => "ReferenceError: api is not defined" عند فتح
// أي صفحة تفاصيل رحلة (/home/trips/:id)
import api from "../../api/axios";
import bookingService from "../../services/bookingService";
import toast from "react-hot-toast";

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const mode = theme.palette.mode;

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    booking_type: "فردي",
    age_category: "بالغ",
    hotel_rooms: 0,
    seats_count: 1,
    national_id: "",
    passport_number: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTripDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchTripDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/trips/${id}`);
      // ⚠️ لاحظ نفس ملاحظة الشكل العام لبيانات الباك: إذا كان الرد يأتي
      // بصيغة { data: {...} } فقد تحتاج لاستخدام response.data.data بدل response.data
      setTrip(response.data.data || response.data);
    } catch (error) {
      console.error("Error fetching trip details:", error);
      toast.error("فشل في تحميل تفاصيل الرحلة");
    } finally {
      setLoading(false);
    }
  };

  const validateBookingForm = () => {
    if (!bookingForm.national_id || bookingForm.national_id.trim() === "") {
      toast.error("يرجى إدخال رقم الهوية الوطنية");
      return false;
    }
    if (!bookingForm.seats_count || bookingForm.seats_count < 1) {
      toast.error("عدد المقاعد يجب أن يكون 1 على الأقل");
      return false;
    }
    if (bookingForm.hotel_rooms === "" || bookingForm.hotel_rooms < 0) {
      toast.error("عدد غرف الفندق غير صحيح");
      return false;
    }
    return true;
  };

  const handleBookingSubmit = async () => {
    if (!validateBookingForm()) return;
    try {
      setSubmitting(true);
      const bookingData = {
        trip_id: Number(id),
        booking_type: bookingForm.booking_type,
        age_category: bookingForm.age_category,
        hotel_rooms: Number(bookingForm.hotel_rooms),
        seats_count: Number(bookingForm.seats_count),
        national_id: bookingForm.national_id.trim(),
        passport_number: bookingForm.passport_number.trim() || undefined,
      };
      await bookingService.createBooking(bookingData);
      toast.success("تم إرسال الحجز بنجاح! سيصلك إشعار عند قبوله لتتمكن من الدفع");
      setBookingDialogOpen(false);
      navigate("/my-bookings");
    } catch (error) {
      console.error("Error booking trip:", error);
      toast.error(error.response?.data?.message || "فشل في إتمام الحجز");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookingChange = (field, value) => {
    setBookingForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const formatDate = (dateTimeStr) => {
    if (!dateTimeStr) return "غير محدد";
    return dateTimeStr.split(" ")[0];
  };

  const formatPrice = (price) => {
    if (!price) return "غير محدد";
    const numeric = parseFloat(price.toString().replace(/[^0-9.-]+/g, ""));
    if (isNaN(numeric)) return price;
    return `${numeric.toLocaleString()} ل.س`;
  };

  if (loading) {
    return (
      <Container sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
        <CircularProgress />
      </Container>
    );
  }

  if (!trip) {
    return (
      <Container>
        <Box sx={{ py: 4 }}>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/home")} sx={{ mb: 2 }}>
            رجوع
          </Button>
          <Alert severity="error">الرحلة غير موجودة</Alert>
        </Box>
      </Container>
    );
  }

  // ✅ ملاحظة: هذا الحساب صحيح فعلياً (على عكس UserHome.jsx الذي كان يستخدم
  // حقولاً غير موجودة trip.seats / trip.bookedSeats)
  const availableSeats = trip.available_seats ?? Math.max(0, (trip.total_seats || 0) - (trip.participants_count || 0));

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/home")}
        sx={{ mb: 3, textTransform: "none", fontFamily: "Cairo" }}
      >
        رجوع للرحلات
      </Button>

      <Card
        sx={{
          borderRadius: 4,
          overflow: "hidden",
          bgcolor: "background.paper",
          border: `1px solid ${mode === "dark" ? "#132f4c" : "#e0e0e0"}`,
        }}
      >
        {trip.image_url && (
          <CardMedia
            component="img"
            height="300"
            image={trip.image_url}
            alt={trip.trip_type}
            sx={{ objectFit: "cover" }}
            onError={(e) => {
              e.target.src = "https://via.placeholder.com/800x300?text=No+Image";
            }}
          />
        )}

        <CardContent sx={{ p: 4 }}>
          <Box sx={{ mb: 3 }}>
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontFamily: "Cairo",
                fontWeight: "bold",
                mb: 2,
                color: mode === "dark" ? "#fff" : "#111",
              }}
            >
              {trip.trip_type || "رحلة سياحية"}
            </Typography>
          </Box>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
                <LocationOnIcon color="primary" />
                <Box>
                  <Typography variant="caption" sx={{ fontFamily: "Cairo", color: "text.secondary" }}>
                    الوجهة
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    {trip.destination || "غير محددة"}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
                <CalendarTodayIcon color="primary" />
                <Box>
                  <Typography variant="caption" sx={{ fontFamily: "Cairo", color: "text.secondary" }}>
                    التاريخ
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    {formatDate(trip.start_time)} إلى {formatDate(trip.end_time)}
                  </Typography>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
                <AttachMoneyIcon color="primary" />
                <Box>
                  <Typography variant="caption" sx={{ fontFamily: "Cairo", color: "text.secondary" }}>
                    السعر
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Cairo",
                      fontWeight: "bold",
                      color: "primary.main",
                      fontSize: "1.1rem",
                    }}
                  >
                    {formatPrice(trip.trip_cost)}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <PeopleIcon color="primary" />
                <Box>
                  <Typography variant="caption" sx={{ fontFamily: "Cairo", color: "text.secondary" }}>
                    المقاعد المتاحة
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>
                    {availableSeats} / {trip.total_seats}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>

          {trip.notes && (
            <Box
              sx={{
                p: 2,
                mb: 3,
                bgcolor: mode === "dark" ? "rgba(0,229,255,0.05)" : "rgba(25,118,210,0.05)",
                borderRadius: 2,
                border: `1px solid ${mode === "dark" ? "rgba(0,229,255,0.1)" : "rgba(25,118,210,0.1)"}`,
              }}
            >
              <Typography variant="caption" sx={{ fontFamily: "Cairo", color: "text.secondary", display: "block", mb: 1 }}>
                ملاحظات إضافية
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: "Cairo" }}>
                {trip.notes}
              </Typography>
            </Box>
          )}

          <Box sx={{ display: "flex", gap: 2, pt: 2, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              startIcon={<BookmarkIcon />}
              onClick={() => setBookingDialogOpen(true)}
              disabled={availableSeats === 0}
              sx={{
                fontFamily: "Cairo",
                fontWeight: "bold",
                textTransform: "none",
                py: 1.5,
                flex: 1,
                background:
                  mode === "dark"
                    ? "linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)"
                    : "linear-gradient(135deg, #1976d2 0%, #7209b7 100%)",
                color: "#fff",
                borderRadius: 2,
              }}
            >
              {availableSeats === 0 ? "لا توجد مقاعد متاحة" : "احجز الآن"}
            </Button>
          </Box>

          <Alert severity="info" sx={{ mt: 2, fontFamily: "Cairo" }}>
            الدفع عبر شام كاش يصبح متاحاً من صفحة "حجوزاتي" بعد قبول الحجز من الإدارة
          </Alert>
        </CardContent>
      </Card>

      <Dialog
        open={bookingDialogOpen}
        onClose={() => setBookingDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, bgcolor: "background.paper" } }}
      >
        <DialogTitle sx={{ fontFamily: "Cairo", fontWeight: "bold", fontSize: "1.3rem" }}>
          إتمام الحجز
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2}>
            <TextField
              label="نوع الحجز"
              select
              value={bookingForm.booking_type}
              onChange={(e) => handleBookingChange("booking_type", e.target.value)}
              fullWidth
              variant="outlined"
              InputLabelProps={{ sx: { fontFamily: "Cairo" } }}
              sx={{ "& .MuiOutlinedInput-root": { fontFamily: "Cairo" } }}
            >
              <MenuItem value="فردي">فردي</MenuItem>
              <MenuItem value="جماعي">جماعي</MenuItem>
            </TextField>
            <TextField
              label="الفئة العمرية"
              select
              value={bookingForm.age_category}
              onChange={(e) => handleBookingChange("age_category", e.target.value)}
              fullWidth
              variant="outlined"
              InputLabelProps={{ sx: { fontFamily: "Cairo" } }}
              sx={{ "& .MuiOutlinedInput-root": { fontFamily: "Cairo" } }}
            >
              <MenuItem value="بالغ">بالغ</MenuItem>
              <MenuItem value="طفل">طفل</MenuItem>
              <MenuItem value="كبير السن">كبير السن</MenuItem>
            </TextField>
            <TextField
              label="عدد المقاعد"
              type="number"
              value={bookingForm.seats_count}
              onChange={(e) =>
                handleBookingChange("seats_count", Math.max(1, parseInt(e.target.value) || 1))
              }
              inputProps={{ min: 1, max: availableSeats }}
              fullWidth
              variant="outlined"
              InputLabelProps={{ sx: { fontFamily: "Cairo" } }}
              sx={{ "& .MuiOutlinedInput-root": { fontFamily: "Cairo" } }}
            />
            <TextField
              label="عدد غرف الفندق"
              type="number"
              value={bookingForm.hotel_rooms}
              onChange={(e) =>
                handleBookingChange("hotel_rooms", Math.max(0, parseInt(e.target.value) || 0))
              }
              inputProps={{ min: 0 }}
              fullWidth
              variant="outlined"
              helperText="أدخل 0 إذا كنت لا تحتاج غرف فندقية"
              InputLabelProps={{ sx: { fontFamily: "Cairo" } }}
              sx={{ "& .MuiOutlinedInput-root": { fontFamily: "Cairo" } }}
            />
            <TextField
              label="رقم الهوية الوطنية"
              value={bookingForm.national_id}
              onChange={(e) => handleBookingChange("national_id", e.target.value)}
              fullWidth
              required
              variant="outlined"
              InputLabelProps={{ sx: { fontFamily: "Cairo" } }}
              sx={{ "& .MuiOutlinedInput-root": { fontFamily: "Cairo" } }}
            />
            <TextField
              label="رقم جواز السفر (اختياري)"
              value={bookingForm.passport_number}
              onChange={(e) => handleBookingChange("passport_number", e.target.value)}
              fullWidth
              variant="outlined"
              InputLabelProps={{ sx: { fontFamily: "Cairo" } }}
              sx={{ "& .MuiOutlinedInput-root": { fontFamily: "Cairo" } }}
            />
            <Alert severity="info" sx={{ fontFamily: "Cairo" }}>
              السعر الإجمالي: {formatPrice((trip.trip_cost || 0) * (Number(bookingForm.seats_count) || 1))}
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setBookingDialogOpen(false)} sx={{ fontFamily: "Cairo", textTransform: "none" }}>
            إلغاء
          </Button>
          <Button
            onClick={handleBookingSubmit}
            variant="contained"
            disabled={submitting}
            sx={{
              fontFamily: "Cairo",
              textTransform: "none",
              background:
                mode === "dark"
                  ? "linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)"
                  : "linear-gradient(135deg, #1976d2 0%, #7209b7 100%)",
            }}
          >
            {submitting ? <CircularProgress size={20} sx={{ mr: 1 }} /> : null}
            {submitting ? "جاري الحجز..." : "تأكيد الحجز"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default TripDetails;




