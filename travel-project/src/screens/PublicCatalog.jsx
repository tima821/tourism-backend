import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Toolbar,
  Typography,
} from "@mui/material";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import HotelIcon from "@mui/icons-material/Hotel";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import RouteIcon from "@mui/icons-material/Route";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LoginIcon from "@mui/icons-material/Login";
import DashboardIcon from "@mui/icons-material/Dashboard";
import { lodgingApi, transitApi, travelPathApi, tripApi } from "../api/endpoints";
import { useAuth } from "../contexts/AuthContext";
import { apiErrorMessage, dataOf, formatDate, formatMoney } from "../utils/api";
import LoadingView from "../ui/LoadingView";
import { EmptyState, ErrorState } from "../ui/Page";
import StatusChip from "../ui/StatusChip";

const tabs = [
  ["trips", "الرحلات", <FlightTakeoffIcon key="trip" />],
  ["lodgings", "الفنادق", <HotelIcon key="hotel" />],
  ["transit", "شركات النقل", <DirectionsBusIcon key="bus" />],
  ["paths", "مسارات السفر", <RouteIcon key="route" />],
];

export default function PublicCatalog({ mode, onToggleMode }) {
  const [tab, setTab] = useState("trips");
  const [data, setData] = useState({ trips: [], lodgings: [], transit: [], paths: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const results = await Promise.allSettled([
      tripApi.list(), lodgingApi.list(), transitApi.list(), travelPathApi.list(),
    ]);
    const failed = results.find((result) => result.status === "rejected");
    setData({
      trips: results[0].status === "fulfilled" ? dataOf(results[0].value) : [],
      lodgings: results[1].status === "fulfilled" ? dataOf(results[1].value) : [],
      transit: results[2].status === "fulfilled" ? dataOf(results[2].value) : [],
      paths: results[3].status === "fulfilled" ? dataOf(results[3].value) : [],
    });
    if (failed) setError(apiErrorMessage(failed.reason, "تعذر تحميل بعض بيانات الدليل"));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const currentItems = data[tab];
  const currentTitle = useMemo(() => tabs.find(([key]) => key === tab)?.[1], [tab]);

  const openDetail = async (kind, id) => {
    const clients = { trips: tripApi, lodgings: lodgingApi, transit: transitApi, paths: travelPathApi };
    setDetailLoading(true);
    try {
      const response = await clients[kind].get(id);
      setDetail({ kind, item: dataOf(response, {}) });
    } catch (requestError) {
      setError(apiErrorMessage(requestError, "تعذر تحميل التفاصيل"));
    } finally { setDetailLoading(false); }
  };

  const renderCard = (item) => {
    if (tab === "trips") {
      return (
        <Card key={item.id} sx={{ display: "flex", flexDirection: "column" }}>
          <CardContent sx={{ flexGrow: 1 }}>
            <Stack direction="row" justifyContent="space-between" gap={1}>
              <Typography variant="h6">رحلة {item.trip_type}</Typography>
              <Chip label={`${item.available_seats} مقعد`} size="small" color="primary" variant="outlined" />
            </Stack>
            <Typography color="text.secondary" sx={{ mt: 2 }}>الانطلاق: {formatDate(item.start_time)}</Typography>
            <Typography color="text.secondary">النهاية: {formatDate(item.end_time)}</Typography>
            <Typography variant="h6" color="primary.main" sx={{ mt: 2 }}>{formatMoney(item.trip_cost)} ل.س</Typography>
          </CardContent>
          <CardActions>
            <Button onClick={() => openDetail("trips", item.id)}>التفاصيل</Button>
            <Button variant="contained" onClick={() => navigate(isAuthenticated ? `/app/bookings?trip=${item.id}` : "/login", { state: { from: `/app/bookings?trip=${item.id}` } })}>احجز الآن</Button>
          </CardActions>
        </Card>
      );
    }
    if (tab === "lodgings") {
      return (
        <Card key={item.id}><CardContent><Typography variant="h6">{item.hotel_name}</Typography><Typography color="text.secondary">{item.location}</Typography><Box sx={{ mt: 2 }}><StatusChip value={item.hotel_status} /></Box></CardContent><CardActions><Button onClick={() => openDetail("lodgings", item.id)}>التفاصيل</Button></CardActions></Card>
      );
    }
    if (tab === "transit") {
      return (
        <Card key={item.id}><CardContent><Typography variant="h6">{item.company_name}</Typography><Typography color="text.secondary">الحساب: {item.company_account}</Typography></CardContent><CardActions><Button onClick={() => openDetail("transit", item.id)}>التفاصيل</Button></CardActions></Card>
      );
    }
    return (
      <Card key={item.id}><CardContent><Typography variant="h6">{item.start_location} ← {item.end_location}</Typography><Typography color="text.secondary">مسار سفر رقم {item.id}</Typography></CardContent><CardActions><Button onClick={() => openDetail("paths", item.id)}>التفاصيل</Button></CardActions></Card>
    );
  };

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Container maxWidth="xl"><Toolbar disableGutters sx={{ gap: 1 }}>
          <FlightTakeoffIcon color="primary" /><Typography variant="h6" sx={{ flexGrow: 1 }}>دليل السياحة</Typography>
          <IconButton onClick={onToggleMode}>{mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}</IconButton>
          {isAuthenticated ? <Button startIcon={<DashboardIcon />} variant="contained" onClick={() => navigate("/app")}>لوحة التحكم</Button> : <Button startIcon={<LoginIcon />} variant="contained" onClick={() => navigate("/login")}>دخول</Button>}
        </Toolbar></Container>
      </AppBar>

      <Box className="hero-grid" sx={{ py: { xs: 7, md: 11 }, borderBottom: 1, borderColor: "divider" }}>
        <Container maxWidth="lg"><Stack spacing={2} maxWidth={760}>
          <Chip label="السياحة أسهل مع بيانات موحدة" color="primary" sx={{ alignSelf: "flex-start" }} />
          <Typography variant="h2" sx={{ fontSize: { xs: "2.4rem", md: "4.2rem" } }}>اختر وجهتك، واحجز رحلتك بثقة</Typography>
          <Typography variant="h6" color="text.secondary" fontWeight={400}>استعرض الرحلات والفنادق وشركات النقل ومسارات السفر المتاحة مباشرة من منصة السياحة.</Typography>
        </Stack></Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: 5 }}>
        {error && <Box sx={{ mb: 3 }}><ErrorState message={error} onRetry={load} /></Box>}
        <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 3 }}>
          {tabs.map(([key, label, icon]) => <Tab key={key} value={key} label={label} icon={icon} iconPosition="start" />)}
        </Tabs>
        <Typography variant="h4" sx={{ mb: 3 }}>{currentTitle}</Typography>
        {loading ? <LoadingView /> : currentItems.length === 0 ? <EmptyState title={`لا توجد ${currentTitle} حالياً`} /> : (
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 2.5 }}>{currentItems.map(renderCard)}</Box>
        )}
      </Container>

      <Dialog open={Boolean(detail) || detailLoading} onClose={() => !detailLoading && setDetail(null)} maxWidth="sm">
        <DialogTitle>تفاصيل {detail ? tabs.find(([key]) => key === detail.kind)?.[1] : "العنصر"}</DialogTitle>
        <DialogContent dividers>
          {detailLoading ? <LoadingView minHeight={220} /> : detail && <DetailContent kind={detail.kind} item={detail.item} />}
        </DialogContent>
        <DialogActions><Button onClick={() => setDetail(null)}>إغلاق</Button></DialogActions>
      </Dialog>
    </Box>
  );
}

function DetailContent({ kind, item }) {
  const excluded = new Set(["creator_account", "registrant_account", "bookings", "verification_code", "verification_code_expires_at"]);
  const labels = {
    id: "المعرف", trip_type: "نوع الرحلة", start_time: "الانطلاق", end_time: "النهاية",
    booking_start_date: "بدء الحجز", booking_end_date: "انتهاء الحجز", available_seats: "المقاعد المتاحة",
    total_seats: "إجمالي المقاعد", trip_cost: "التكلفة", hotel_name: "الفندق", hotel_account: "حساب الفندق",
    location: "الموقع", hotel_status: "الحالة", company_name: "شركة النقل", company_account: "حساب الشركة",
    start_location: "نقطة الانطلاق", end_location: "الوجهة", user_id: "معرف المسؤول",
  };
  return (
    <Stack spacing={1.5}>
      {Object.entries(item).filter(([key]) => !excluded.has(key) && !key.endsWith("_at")).map(([key, value]) => (
        <Stack key={key} direction="row" justifyContent="space-between" gap={2}><Typography color="text.secondary">{labels[key] || key}</Typography><Typography fontWeight={700}>{key === "trip_cost" ? `${formatMoney(value)} ل.س` : String(value ?? "—")}</Typography></Stack>
      ))}
      {kind === "trips" && <Alert severity="info">عدد الحجوزات المرتبطة: {item.bookings?.length || 0}</Alert>}
    </Stack>
  );
}
