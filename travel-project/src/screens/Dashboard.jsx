import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, Card, CardContent, Stack, Typography } from "@mui/material";
import FlightIcon from "@mui/icons-material/Flight";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import LuggageIcon from "@mui/icons-material/Luggage";
import PaymentsIcon from "@mui/icons-material/Payments";
import HotelIcon from "@mui/icons-material/Hotel";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import { bookingApi, lodgingApi, paymentApi, transitApi, tripApi, tripRequestApi } from "../api/endpoints";
import { useAuth } from "../contexts/AuthContext";
import { apiErrorMessage, dataOf } from "../utils/api";
import LoadingView from "../ui/LoadingView";
import { Page } from "../ui/Page";

export default function Dashboard() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [warning, setWarning] = useState("");
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true); setWarning("");
    const calls = isAdmin
      ? [tripApi.list(), lodgingApi.list(), transitApi.list(), tripApi.listWithDetails()]
      : [tripApi.list(), tripRequestApi.mine(), bookingApi.mine(), paymentApi.mine()];
    const results = await Promise.allSettled(calls);
    const counts = results.map((result) => result.status === "fulfilled" ? dataOf(result.value).length : 0);
    const failed = results.find((result) => result.status === "rejected");
    if (failed) setWarning(apiErrorMessage(failed.reason, "تعذر تحميل بعض الإحصاءات"));
    setStats(isAdmin ? [
      ["الرحلات", counts[0], <FlightIcon key="a" />, "/app/admin/trips"],
      ["الفنادق", counts[1], <HotelIcon key="b" />, "/app/admin/lodgings"],
      ["شركات النقل", counts[2], <DirectionsBusIcon key="c" />, "/app/admin/transit-providers"],
      ["الحجوزات الظاهرة", results[3].status === "fulfilled" ? dataOf(results[3].value).reduce((sum, trip) => sum + (trip.bookings?.length || 0), 0) : 0, <LuggageIcon key="d" />, "/app/admin/operations"],
    ] : [
      ["الرحلات المتاحة", counts[0], <FlightIcon key="a" />, "/"],
      ["طلباتي", counts[1], <ReceiptLongIcon key="b" />, "/app/trip-requests"],
      ["حجوزاتي", counts[2], <LuggageIcon key="c" />, "/app/bookings"],
      ["مدفوعاتي", counts[3], <PaymentsIcon key="d" />, "/app/payments"],
    ]);
    setLoading(false);
  }, [isAdmin]);

  useEffect(() => { load(); }, [load]);

  return (
    <Page title={`مرحباً ${user?.username || "بك"}`} description={isAdmin ? "نظرة تشغيلية على موارد النظام" : "تابع رحلاتك وحجوزاتك من مكان واحد"}>
      {warning && <Alert severity="warning">{warning}</Alert>}
      {loading ? <LoadingView /> : (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 2 }}>
          {stats.map(([label, value, icon, path]) => (
            <Card key={label}>
              <CardContent>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Box><Typography color="text.secondary">{label}</Typography><Typography variant="h3" sx={{ mt: 1 }}>{value}</Typography></Box>
                  <Box sx={{ width: 52, height: 52, borderRadius: 3, bgcolor: "primary.main", color: "primary.contrastText", display: "grid", placeItems: "center" }}>{icon}</Box>
                </Stack>
                <Button sx={{ mt: 2 }} onClick={() => navigate(path)}>فتح الصفحة</Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
      <Alert severity={isAdmin ? "warning" : "info"}>
        {isAdmin
          ? "تنبيه أمني: Laravel الحالي لا يفرض أدواراً على مسارات الإدارة. إخفاء الواجهة ليس بديلاً عن سياسات الخادم."
          : "يمكنك إنشاء طلب رحلة خاصة أو عامة، أو حجز رحلة منشورة، ثم الدفع بعد قبول الحجز."}
      </Alert>
    </Page>
  );
}
