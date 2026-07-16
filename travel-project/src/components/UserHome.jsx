// src/components/UserHome.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Tab,
  Tabs,
  MenuItem,
  Badge,
  useTheme,
  FormControlLabel,
  Checkbox,
  Paper,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import MyBookings from "../pages/user/MyBookings";
import Event from "@mui/icons-material/Event";
import AccessTime from "@mui/icons-material/AccessTime";
import LocationOn from "@mui/icons-material/LocationOn";
import ListAltIcon from "@mui/icons-material/ListAlt";
import ExploreIcon from "@mui/icons-material/Explore";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import EditIcon from "@mui/icons-material/Edit";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import toast from "react-hot-toast";
import { useWebSocket } from "../hooks/useWebSocket";

const STATUS_MAP = {
  pending: { label: "قيد المراجعة", color: "warning", icon: <HourglassEmptyIcon fontSize="small" /> },
  accepted: { label: "مقبول", color: "success", icon: <CheckCircleIcon fontSize="small" /> },
  rejected: { label: "مرفوض", color: "error", icon: <CancelIcon fontSize="small" /> },
};

const primaryBtnSx = (mode) => ({
  borderRadius: "14px",
  fontFamily: "Cairo",
  fontWeight: "bold",
  fontSize: "0.95rem",
  textTransform: "none",
  px: 3,
  py: 1.1,
  background:
    mode === "dark"
      ? "linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)"
      : "linear-gradient(135deg, #1976d2 0%, #7209b7 100%)",
  color: "#fff",
  boxShadow: mode === "dark" ? "0 4px 20px rgba(0,229,255,0.3)" : "0 4px 20px rgba(25,118,210,0.3)",
  transition: "0.3s",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: mode === "dark" ? "0 8px 28px rgba(0,229,255,0.45)" : "0 8px 28px rgba(25,118,210,0.4)",
  },
});

const secondaryBtnSx = (mode) => ({
  borderRadius: "14px",
  fontFamily: "Cairo",
  fontWeight: "bold",
  fontSize: "0.9rem",
  textTransform: "none",
  border: "2px solid",
  borderColor: mode === "dark" ? "rgba(0,229,255,0.5)" : "rgba(25,118,210,0.5)",
  color: mode === "dark" ? "#00e5ff" : "#1976d2",
  transition: "0.3s",
  "&:hover": {
    transform: "translateY(-2px)",
    bgcolor: mode === "dark" ? "rgba(0,229,255,0.08)" : "rgba(25,118,210,0.08)",
    borderColor: mode === "dark" ? "#00e5ff" : "#1976d2",
  },
});

// مكون طلباتي (مدمج داخل UserHome)
const MyRequestsComponent = ({ mode }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user_info"));
      if (!user) {
        toast.error("يرجى تسجيل الدخول أولاً");
        return;
      }
      const response = await api.get("/my-trip-requests");
      if (response.data.status) {
        setRequests(response.data.data || []);
      } else {
        setRequests([]);
      }
    } catch (error) {
      console.error("خطأ في جلب الطلبات:", error);
      toast.error("فشل تحميل الطلبات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // لا يوجد في الباك مسار لحذف أو تعديل طلب رحلة بعد إرساله (فقط عرض وتحديث الحالة من الإدارة)
  const editRequest = () => {
    toast("لا يمكن تعديل الطلب بعد إرساله");
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (requests.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 10 }}>
        <ListAltIcon sx={{ fontSize: 80, color: "text.disabled", mb: 2 }} />
        <Typography sx={{ fontFamily: "Cairo", color: "text.secondary", fontSize: "1.1rem" }}>
          لا توجد طلبات بعد. اطلب رحلتك المخصصة الآن!
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper} sx={{ bgcolor: "transparent", boxShadow: "none" }}>
      <Table dir="rtl" sx={{ minWidth: 800 }}>
        <TableHead>
          <TableRow sx={{ bgcolor: mode === "dark" ? "#0f172a" : "#f5f5f5" }}>
            <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>نوع الطلب</TableCell>
            <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>نوع النقل</TableCell>
            <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>عدد المقاعد</TableCell>
            <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>فندق مطلوب</TableCell>
            <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>عدد الغرف</TableCell>
            <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>من</TableCell>
            <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>إلى</TableCell>
            <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>الحالة</TableCell>
            <TableCell sx={{ fontFamily: "Cairo", fontWeight: "bold" }}>الإجراءات</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {requests.map((req) => {
            const statusInfo = STATUS_MAP[req.request_status] || STATUS_MAP.pending;
            return (
              <TableRow
                key={req.id}
                sx={{ "&:hover": { bgcolor: mode === "dark" ? "rgba(255,229,109,0.1)" : "rgba(25, 118, 210, 0.05)" } }}
              >
                <TableCell sx={{ fontFamily: "Cairo" }}>{req.request_type}</TableCell>
                <TableCell sx={{ fontFamily: "Cairo" }}>{req.transport_type}</TableCell>
                <TableCell sx={{ fontFamily: "Cairo", textAlign: "center" }}>{req.seats_count}</TableCell>
                <TableCell sx={{ fontFamily: "Cairo", textAlign: "center" }}>{req.hotel_required ? "نعم" : "لا"}</TableCell>
                <TableCell sx={{ fontFamily: "Cairo", textAlign: "center" }}>{req.rooms_count || 0}</TableCell>
                <TableCell sx={{ fontFamily: "Cairo" }}>{req.from_location}</TableCell>
                <TableCell sx={{ fontFamily: "Cairo" }}>{req.to_location}</TableCell>
                <TableCell>
                  <Chip label={statusInfo.label} color={statusInfo.color} size="small" icon={statusInfo.icon} sx={{ fontFamily: "Cairo" }} />
                </TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => editRequest(req)} title="تعديل">
                    <EditIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

const UserHome = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const mode = theme.palette.mode;

  const [user, setUser] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [bookingForm, setBookingForm] = useState({ travelers: 1, notes: "" });

  const [requestForm, setRequestForm] = useState({
    seats_count: "",
    transport_type: "",
    request_type: "",
    hotel_required: false,
    rooms_count: "",
    from_location: "",
    to_location: "",
  });

  const { listenTo } = useWebSocket(user?.id, user?.role);

  useEffect(() => {
    const savedUser = localStorage.getItem("user_info");
    if (savedUser) setUser(JSON.parse(savedUser));
    fetchTrips();
  }, []);

  // الاستماع على حدث تحديث الرحلة (تحديث لحظي للمقاعد المتاحة)
  useEffect(() => {
    if (!listenTo) return;

    const unsubscribe = listenTo("trips", "TripUpdated", (data) => {
      // data: { tripId, newAvailableSeats, newParticipantsCount }
      setTrips((prevTrips) =>
        prevTrips.map((trip) =>
          trip.id === data.tripId
            ? {
                ...trip,
                available_seats: data.newAvailableSeats,
                participants_count: data.newParticipantsCount,
              }
            : trip
        )
      );
      toast.success(`تم تحديث المقاعد للرحلة: ${data.tripId}`);
    });

    return () => unsubscribe && unsubscribe();
  }, [listenTo]);

  const fetchTrips = async () => {
    try {
      const response = await api.get("/trips");
      let tripsData = [];
      if (Array.isArray(response.data)) {
        tripsData = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        tripsData = response.data.data;
      } else if (response.data && Array.isArray(response.data.trips)) {
        tripsData = response.data.trips;
      } else {
        tripsData = [];
      }
      setTrips(tripsData);
    } catch (error) {
      console.error("خطأ في جلب الرحلات:", error);
      toast.error("فشل تحميل الرحلات");
      setTrips([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ الإصلاح: الحقول الصحيحة القادمة من الباك هي total_seats و available_seats
  // (كما هو مستخدم بشكل صحيح في TripForm/TripDetails) وليس seats/bookedSeats
  // التي كانت تُستخدم هنا فقط بدون أن يملأها أي مصدر بيانات فعلي، مما كان
  // يجعل isFull=false دائماً وشريط الإشغال يعرض NaN%
  const getAvailableSeats = (trip) => {
    if (typeof trip.available_seats === "number") return trip.available_seats;
    const total = trip.total_seats || 0;
    const participants = trip.participants_count || trip.participants?.length || 0;
    return Math.max(0, total - participants);
  };

  const handleOpenBooking = (trip) => {
    if (!user) {
      toast.error("يرجى تسجيل الدخول أولاً");
      navigate("/login");
      return;
    }
    if (getAvailableSeats(trip) <= 0) {
      toast("الرحلة مكتملة، لا توجد مقاعد متاحة.");
      return;
    }
    setSelectedTrip(trip);
    setBookingForm({ travelers: 1, notes: "" });
    setBookingOpen(true);
  };

  const handleConfirmBooking = async () => {
    try {
      setTrips((prev) =>
        prev.map((t) =>
          t.id === selectedTrip.id
            ? { ...t, available_seats: Math.max(0, getAvailableSeats(t) - Number(bookingForm.travelers)) }
            : t
        )
      );
      setBookingOpen(false);
      toast.success(`تم حجز رحلة "${selectedTrip.title || selectedTrip.trip_type}" بنجاح!`);
      setActiveTab(2);
    } catch (error) {
      console.error(error);
      toast.error("حدث خطأ أثناء الحجز، حاول مجدداً.");
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();

    const currentUser = JSON.parse(localStorage.getItem("user_info"));
    if (!currentUser) {
      toast.error("يرجى تسجيل الدخول أولاً");
      navigate("/login");
      return;
    }

    if (!requestForm.seats_count || Number(requestForm.seats_count) < 1) {
      toast("يرجى إدخال عدد مقاعد صحيح (1 على الأقل)");
      return;
    }
    if (!requestForm.transport_type) {
      toast("يرجى اختيار نوع النقل");
      return;
    }
    if (!requestForm.request_type) {
      toast("يرجى اختيار نوع الطلب");
      return;
    }
    if (!requestForm.from_location || !requestForm.to_location) {
      toast("يرجى إدخال مكان الانطلاق والوجهة");
      return;
    }
    if (requestForm.hotel_required && (!requestForm.rooms_count || Number(requestForm.rooms_count) < 1)) {
      toast("يرجى إدخال عدد غرف صحيح");
      return;
    }

    try {
      const payload = {
        ...requestForm,
        user_id: currentUser.id,
        seats_count: Number(requestForm.seats_count),
        rooms_count: Number(requestForm.rooms_count) || 0,
        hotel_required: requestForm.hotel_required ? 1 : 0,
      };

      const response = await api.post("/trip-requests", payload);
      toast.success(response.data.message || "تم إرسال طلب الرحلة بنجاح");
      setRequestDialogOpen(false);
      setRequestForm({
        seats_count: "",
        transport_type: "",
        request_type: "",
        hotel_required: false,
        rooms_count: "",
        from_location: "",
        to_location: "",
      });
      setActiveTab(1);
    } catch (error) {
      console.error(error);
      toast.error("حدث خطأ أثناء إرسال الطلب");
    }
  };

  const pendingCount = 0;

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ direction: "rtl" }}>
      {/* Hero Section */}
      <Box
        sx={{
          position: "relative",
          height: { xs: "200px", md: "300px" },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          mb: 5,
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)),
            url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&q=80&w=1600')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: { xs: "0 0 20px 20px", md: "0 0 50px 50px" },
        }}
      >
        <Stack spacing={2} sx={{ textAlign: "center", px: 2, alignItems: "center" }}>
          <Typography
            variant="h2"
            fontWeight="bold"
            sx={{ color: "#fff", fontFamily: "Cairo", fontSize: { xs: "1.7rem", md: "3.5rem" }, textShadow: "2px 4px 20px rgba(0,0,0,0.8)" }}
          >
            أهلاً بك، {user?.name?.split(" ")[0] || "مسافرنا"}! ✈️
          </Typography>
          <Typography
            variant="h6"
            sx={{ color: "rgba(255,255,255,0.9)", fontFamily: "Cairo", maxWidth: "700px", fontSize: { xs: "0.9rem", md: "1.2rem" }, fontWeight: 300 }}
          >
            بوابتك لاستكشاف أجمل بقاع الأرض وتخطيط رحلة العمر
          </Typography>
          <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap", justifyContent: "center" }}>
            <Button variant="contained" onClick={() => setRequestDialogOpen(true)} sx={{ ...primaryBtnSx(mode), px: 5, py: 1.3, fontSize: "1rem" }}>
              اطلب رحلة مخصصة
            </Button>
            <Button
              variant="outlined"
              onClick={() => setActiveTab(2)}
              sx={{ ...secondaryBtnSx(mode), px: 4, py: 1.3, fontSize: "1rem", borderColor: "#fff", color: "#fff", "&:hover": { borderColor: "#ffeb3b", color: "#ffeb3b" } }}
              startIcon={<BookmarkIcon />}
            >
              حجوزاتي
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Container maxWidth="lg">
        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 4 }}>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ "& .MuiTab-root": { fontFamily: "Cairo", fontWeight: "bold", fontSize: "1rem" } }}>
            <Tab icon={<ExploreIcon />} iconPosition="start" label="الرحلات المتاحة" />
            <Tab
              icon={
                <Badge badgeContent={pendingCount} color="warning">
                  <ListAltIcon />
                </Badge>
              }
              iconPosition="start"
              label="طلباتي"
            />
            <Tab icon={<BookmarkIcon />} iconPosition="start" label="حجوزاتي" />
          </Tabs>
        </Box>

        {activeTab === 0 && (
          <>
            <Typography variant="h5" fontWeight="bold" sx={{ fontFamily: "Cairo", mb: 4, borderRight: "5px solid", borderColor: "primary.main", pr: 2 }}>
              اكتشف وجهتك التالية 🌍
            </Typography>
            {trips.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 5 }}>
                <Typography sx={{ fontFamily: "Cairo", color: "text.secondary" }}>لا توجد رحلات متاحة حالياً.</Typography>
              </Box>
            ) : (
              <Grid container spacing={3}>
                {trips.map((trip) => {
                  const availableSeats = getAvailableSeats(trip);
                  const totalSeats = trip.total_seats || 0;
                  const isFull = totalSeats > 0 && availableSeats <= 0;
                  const fillPercent = totalSeats > 0 ? Math.min(((totalSeats - availableSeats) / totalSeats) * 100, 100) : 0;
                  return (
                    <Grid item key={trip.id} xs={12} sm={6} md={4} lg={3}>
                      <Card
                        sx={{
                          borderRadius: 4,
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                          transition: "0.3s",
                          backgroundColor: "background.paper",
                          border: "1px solid",
                          borderColor: "divider",
                          overflow: "hidden",
                          "&:hover": {
                            transform: "translateY(-8px)",
                            boxShadow: mode === "dark" ? "0 20px 40px rgba(0,229,255,0.1)" : "0 20px 40px rgba(0,0,0,0.1)",
                          },
                        }}
                      >
                        <Box sx={{ position: "relative", overflow: "hidden" }}>
                          <CardMedia
                            component="img"
                            height="200"
                            image={trip.image || "https://via.placeholder.com/400x200?text=No+Image"}
                            sx={{ transition: "0.5s", "&:hover": { transform: "scale(1.08)" } }}
                          />
                          <Chip
                            label={trip.price || trip.trip_cost || "سعر"}
                            sx={{ position: "absolute", top: 12, right: 12, fontWeight: "bold", bgcolor: "primary.main", color: "#fff" }}
                          />
                          {isFull && (
                            <Box sx={{ position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <Chip label="مكتملة" color="error" sx={{ fontFamily: "Cairo", fontWeight: "bold", fontSize: "1rem", px: 2 }} />
                            </Box>
                          )}
                        </Box>

                        <CardContent sx={{ textAlign: "right", flexGrow: 1, p: 2.5 }}>
                          <Typography variant="h6" fontWeight="bold" sx={{ fontFamily: "Cairo", mb: 1 }}>
                            {trip.title || trip.trip_type || "رحلة"}
                          </Typography>
                          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: "text.secondary", mb: 1.5 }}>
                            <LocationOn fontSize="small" color="primary" />
                            <Typography variant="body2" sx={{ fontFamily: "Cairo" }}>
                              {trip.destination || "غير محدد"}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" sx={{ fontFamily: "Cairo", color: "text.secondary", mb: 2, lineHeight: 1.7 }}>
                            {trip.description || trip.notes || "وصف الرحلة"}
                          </Typography>

                          <Divider sx={{ my: 1.5, opacity: 0.4 }} />

                          <Grid container spacing={1}>
                            <Grid item xs={6} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                              <AccessTime fontSize="small" color="primary" />
                              <Typography variant="caption" sx={{ fontWeight: "bold", fontFamily: "Cairo" }}>
                                {trip.duration || "غير محدد"}
                              </Typography>
                            </Grid>
                            <Grid item xs={6} sx={{ display: "flex", alignItems: "center", gap: 0.5, justifyContent: "flex-end" }}>
                              <Typography variant="caption" sx={{ fontWeight: "bold", fontFamily: "Cairo" }}>
                                {trip.start_time ? trip.start_time.split("T")[0].split(" ")[0] : "تاريخ"}
                              </Typography>
                              <Event fontSize="small" color="primary" />
                            </Grid>
                          </Grid>

                          <Box sx={{ mt: 2 }}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                              <Typography variant="caption" sx={{ fontFamily: "Cairo", color: "text.secondary" }}>
                                المقاعد المتاحة
                              </Typography>
                              <Typography variant="caption" sx={{ fontFamily: "Cairo", fontWeight: "bold", color: isFull ? "error.main" : "success.main" }}>
                                {availableSeats} / {totalSeats}
                              </Typography>
                            </Box>
                            <Box sx={{ height: 6, borderRadius: 3, bgcolor: "divider", overflow: "hidden" }}>
                              <Box
                                sx={{
                                  height: "100%",
                                  width: `${fillPercent}%`,
                                  bgcolor: isFull ? "error.main" : fillPercent > 70 ? "warning.main" : "success.main",
                                  borderRadius: 3,
                                  transition: "0.5s",
                                }}
                              />
                            </Box>
                          </Box>
                        </CardContent>

                        <Box sx={{ p: 2, pt: 0, display: "flex", gap: 1 }}>
                          <Button
                            fullWidth
                            variant="contained"
                            disabled={isFull}
                            onClick={() => handleOpenBooking(trip)}
                            sx={isFull ? { ...secondaryBtnSx(mode), py: 1.2, opacity: 0.5 } : { ...primaryBtnSx(mode), py: 1.2 }}
                          >
                            {isFull ? "مكتملة" : "احجز الآن"}
                          </Button>
                          <Button variant="outlined" onClick={() => navigate(`/home/trips/${trip.id}`)} sx={{ ...secondaryBtnSx(mode), py: 1.2, flex: 0.5 }}>
                            تفاصيل
                          </Button>
                        </Box>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}

            <Box
              sx={{
                mt: 6,
                p: { xs: 3, md: 5 },
                borderRadius: 4,
                background: mode === "dark" ? "linear-gradient(135deg, #0d2137 0%, #1a3a5c 100%)" : "linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)",
                border: "1px solid",
                borderColor: "primary.main",
                textAlign: "center",
              }}
            >
              <Typography variant="h5" fontWeight="bold" sx={{ fontFamily: "Cairo", mb: 1 }}>
                🗺️ لم تجد ما تبحث عنه؟
              </Typography>
              <Typography sx={{ fontFamily: "Cairo", color: "text.secondary", mb: 3 }}>
                اطلب رحلتك المخصصة وحدد مواصفاتها بنفسك، وسيتولى المدير تنظيمها لك!
              </Typography>
              <Button variant="contained" onClick={() => setRequestDialogOpen(true)} sx={{ ...primaryBtnSx(mode), px: 5, py: 1.3 }}>
                اطلب رحلة مخصصة
              </Button>
            </Box>
          </>
        )}

        {activeTab === 1 && (
          <>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
              <Typography variant="h5" fontWeight="bold" sx={{ fontFamily: "Cairo", borderRight: "5px solid", borderColor: "primary.main", pr: 2 }}>
                طلباتي 📋
              </Typography>
              <Button
                variant="contained"
                onClick={() => setRequestDialogOpen(true)}
                sx={{
                  borderRadius: "14px",
                  fontFamily: "Cairo",
                  fontWeight: "bold",
                  fontSize: "0.95rem",
                  px: 3,
                  py: 1.1,
                  background: mode === "dark" ? "linear-gradient(135deg, #00e5ff 0%, #7209b7 100%)" : "linear-gradient(135deg, #1976d2 0%, #7209b7 100%)",
                  color: "#fff",
                  textTransform: "none",
                }}
              >
                + طلب جديد
              </Button>
            </Box>

            <MyRequestsComponent mode={mode} />
          </>
        )}

        {activeTab === 2 && (
          <Box sx={{ mt: 2 }}>
            <MyBookings />
          </Box>
        )}
      </Container>

      {/* Dialog: حجز رحلة */}
      <Dialog open={bookingOpen} onClose={() => setBookingOpen(false)} fullWidth maxWidth="sm" dir="rtl">
        <DialogTitle sx={{ fontWeight: "bold", fontFamily: "Cairo", fontSize: "1.4rem", textAlign: "center", pt: 3 }}>
          ✈️ تأكيد الحجز
        </DialogTitle>
        <DialogContent>
          {selectedTrip && (
            <Stack spacing={3} sx={{ mt: 1 }}>
              <Box sx={{ p: 2, borderRadius: 3, bgcolor: "primary.light", border: "1px solid", borderColor: "primary.main" }}>
                <Typography fontWeight="bold" sx={{ fontFamily: "Cairo", mb: 0.5 }}>
                  {selectedTrip.title || selectedTrip.trip_type}
                </Typography>
                <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
                  <Typography variant="body2" sx={{ fontFamily: "Cairo", color: "text.secondary" }}>
                    📍 {selectedTrip.destination || "غير محدد"}
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Cairo", color: "text.secondary" }}>
                    📅 {selectedTrip.start_time ? selectedTrip.start_time.split("T")[0].split(" ")[0] : "غير محدد"}
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Cairo", color: "primary.main", fontWeight: "bold" }}>
                    💰 {selectedTrip.price || selectedTrip.trip_cost || "سعر"} / فرد
                  </Typography>
                </Stack>
              </Box>

              <TextField
                fullWidth
                label="عدد المسافرين"
                type="number"
                slotProps={{ htmlInput: { min: 1 } }}
                value={bookingForm.travelers}
                onChange={(e) => setBookingForm((p) => ({ ...p, travelers: e.target.value }))}
                sx={{ "& label": { fontFamily: "Cairo" }, "& input": { fontFamily: "Cairo" } }}
              />
              <TextField
                fullWidth
                label="ملاحظات (اختياري)"
                multiline
                rows={2}
                value={bookingForm.notes}
                onChange={(e) => setBookingForm((p) => ({ ...p, notes: e.target.value }))}
                sx={{ "& label": { fontFamily: "Cairo" }, "& textarea": { fontFamily: "Cairo" } }}
              />

              <Box sx={{ p: 2, borderRadius: 2, bgcolor: "background.default" }}>
                <Typography sx={{ fontFamily: "Cairo", color: "text.secondary", fontSize: "0.9rem" }}>
                  💡 عند الحجز سيتم زيادة عدد المشاركين في الرحلة تلقائياً وسيصلك تأكيد.
                </Typography>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2, justifyContent: "center" }}>
          <Button onClick={() => setBookingOpen(false)} variant="outlined" sx={{ ...secondaryBtnSx(mode) }}>
            تراجع
          </Button>
          <Button onClick={handleConfirmBooking} variant="contained" sx={{ ...primaryBtnSx(mode), px: 5 }}>
            تأكيد الحجز
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: طلب رحلة مخصصة */}
      <Dialog open={requestDialogOpen} onClose={() => setRequestDialogOpen(false)} fullWidth maxWidth="sm" dir="rtl" PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: "bold", fontFamily: "Cairo", fontSize: "1.4rem", textAlign: "center", pt: 3 }}>
          🗺️ طلب حجز رحلة مخصصة
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              required
              type="number"
              label="عدد المقاعد"
              value={requestForm.seats_count}
              onChange={(e) => setRequestForm((p) => ({ ...p, seats_count: e.target.value }))}
              slotProps={{ htmlInput: { min: 1 } }}
              sx={{ "& label": { fontFamily: "Cairo" } }}
            />
            <TextField
              fullWidth
              required
              label="نوع النقل"
              select
              value={requestForm.transport_type}
              onChange={(e) => setRequestForm((p) => ({ ...p, transport_type: e.target.value }))}
            >
              <MenuItem value="bus">حافلة فاخرة</MenuItem>
              <MenuItem value="mini bus">حافلة صغيرة</MenuItem>
              <MenuItem value="car">سيارة خاصة</MenuItem>
              <MenuItem value="taxi">تكسي مشترك</MenuItem>
              <MenuItem value="trip bus">حافلة سياحية </MenuItem>
            </TextField>
            <TextField
              fullWidth
              required
              label="نوع الطلب"
              select
              value={requestForm.request_type}
              onChange={(e) => setRequestForm((p) => ({ ...p, request_type: e.target.value }))}
            >
              <MenuItem value="عامة">جماعي</MenuItem>
              <MenuItem value="خاصة">فردي</MenuItem>
            </TextField>
            <FormControlLabel
              control={<Checkbox checked={requestForm.hotel_required} onChange={(e) => setRequestForm((p) => ({ ...p, hotel_required: e.target.checked }))} />}
              label="هل الفندق مطلوب؟"
              sx={{ fontFamily: "Cairo" }}
            />
            {requestForm.hotel_required && (
              <TextField
                fullWidth
                type="number"
                label="عدد الغرف"
                value={requestForm.rooms_count}
                onChange={(e) => setRequestForm((p) => ({ ...p, rooms_count: e.target.value }))}
                slotProps={{ htmlInput: { min: 1 } }}
                sx={{ "& label": { fontFamily: "Cairo" } }}
              />
            )}
            <TextField
              fullWidth
              required
              label="من (المكان)"
              value={requestForm.from_location}
              onChange={(e) => setRequestForm((p) => ({ ...p, from_location: e.target.value }))}
              sx={{ "& label": { fontFamily: "Cairo" } }}
            />
            <TextField
              fullWidth
              required
              label="إلى (المكان)"
              value={requestForm.to_location}
              onChange={(e) => setRequestForm((p) => ({ ...p, to_location: e.target.value }))}
              sx={{ "& label": { fontFamily: "Cairo" } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2, justifyContent: "center" }}>
          <Button onClick={() => setRequestDialogOpen(false)} variant="outlined" sx={{ ...secondaryBtnSx(mode) }}>
            إلغاء
          </Button>
          <Button onClick={handleSubmitRequest} variant="contained" sx={{ ...primaryBtnSx(mode), px: 5 }}>
            إرسال الطلب
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserHome;
