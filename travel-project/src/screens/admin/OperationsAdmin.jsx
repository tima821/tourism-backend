import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Box, Button, Divider, MenuItem, Stack, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import toast from "react-hot-toast";
import { bookingApi, tripApi, tripRequestApi } from "../../api/endpoints";
import { apiErrorMessage, dataOf, formatDate, formatMoney } from "../../utils/api";
import LoadingView from "../../ui/LoadingView";
import { EmptyState, ErrorState, Page } from "../../ui/Page";
import StatusChip from "../../ui/StatusChip";

export default function OperationsAdmin() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState("");
  const [request, setRequest] = useState(null);
  const [requestStatus, setRequestStatus] = useState("pending");
  const [requestBusy, setRequestBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setTrips(dataOf(await tripApi.listWithDetails())); }
    catch (requestError) { setError(apiErrorMessage(requestError, "تعذر تحميل الحجوزات التشغيلية")); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const bookings = useMemo(() => trips.flatMap((trip) => (trip.bookings || []).map((booking) => ({ ...booking, trip }))), [trips]);

  const changeBookingStatus = async (booking, status) => {
    setBusyId(booking.id);
    try {
      await bookingApi.updateStatus(booking.id, status);
      toast.success(status === "accepted" ? "تم قبول الحجز" : "تم رفض الحجز");
    } catch (requestError) {
      toast.error(apiErrorMessage(requestError, "تعذر تحديث حالة الحجز"));
    } finally {
      setBusyId(null);
      await load();
    }
  };

  const findRequest = async (event) => {
    event.preventDefault(); setRequestBusy(true); setRequest(null);
    try {
      const found = dataOf(await tripRequestApi.get(requestId), null);
      setRequest(found); setRequestStatus(found.request_status);
    } catch (requestError) { toast.error(apiErrorMessage(requestError, "تعذر العثور على الطلب")); }
    finally { setRequestBusy(false); }
  };

  const changeRequestStatus = async () => {
    setRequestBusy(true);
    try {
      const response = await tripRequestApi.updateStatus(request.id, requestStatus);
      const updated = dataOf(response, response.trip_request || null) || { ...request, request_status: requestStatus };
      setRequest(updated);
      toast.success("تم تحديث حالة الطلب");
    } catch (requestError) { toast.error(apiErrorMessage(requestError, "تعذر تحديث حالة الطلب")); }
    finally { setRequestBusy(false); }
  };

  return (
    <Page title="العمليات" description="مراجعة حجوزات الرحلات والبحث عن طلبات الرحلات الخاصة" action={<Button startIcon={<RefreshIcon />} onClick={load} disabled={loading}>تحديث الحجوزات</Button>}>
      <Alert severity="info">Laravel لا يوفر نقطة لجلب جميع طلبات الرحلات؛ لذلك تتم مراجعتها بالمعرف. قبول الطلب ينشئ رحلة جديدة، وتكرار القبول قد ينشئ رحلة مكررة.</Alert>
      <Box sx={{ p: 2.5, bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: 3 }}>
        <Typography variant="h6">مراجعة طلب رحلة</Typography>
        <Stack component="form" onSubmit={findRequest} direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: 2 }}>
          <TextField label="معرف الطلب" type="number" required value={requestId} onChange={(e) => setRequestId(e.target.value)} sx={{ maxWidth: 260 }} />
          <Button type="submit" variant="contained" startIcon={<SearchIcon />} disabled={requestBusy}>بحث</Button>
        </Stack>
        {request && <><Divider sx={{ my: 2 }} /><Stack spacing={1}>
          <Stack direction="row" justifyContent="space-between"><Typography variant="subtitle1">الطلب #{request.id}</Typography><StatusChip value={request.request_status} /></Stack>
          <Typography color="text.secondary">{request.from_location} ← {request.to_location}</Typography>
          <Typography color="text.secondary">{request.request_type} • {request.transport_type} • {request.seats_count} مقعد • {request.rooms_count} غرفة</Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ pt: 1 }}>
            <TextField select label="الحالة" value={requestStatus} onChange={(e) => setRequestStatus(e.target.value)} sx={{ minWidth: 180 }}><MenuItem value="pending">pending</MenuItem><MenuItem value="accepted">accepted</MenuItem><MenuItem value="rejected">rejected</MenuItem></TextField>
            <Button variant="contained" onClick={changeRequestStatus} disabled={requestBusy || requestStatus === request.request_status}>حفظ الحالة</Button>
          </Stack>
        </Stack></>}
      </Box>

      <Typography variant="h5">كل الحجوزات</Typography>
      {error && <ErrorState message={error} onRetry={load} />}
      {loading ? <LoadingView /> : bookings.length === 0 ? <EmptyState title="لا توجد حجوزات ضمن الرحلات" /> : (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 2 }}>
          {bookings.map((booking) => (
            <Box key={booking.id} sx={{ p: 2.5, bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: 3 }}>
              <Stack direction="row" justifyContent="space-between"><Typography variant="h6">حجز #{booking.id}</Typography><StatusChip value={booking.booking_status} /></Stack>
              <Typography color="text.secondary" sx={{ mt: 1 }}>المستخدم #{booking.user_id} • الرحلة #{booking.trip_id} ({booking.trip.trip_type})</Typography>
              <Typography color="text.secondary">{booking.seats_count} مقعد • {booking.hotel_rooms} غرفة • {booking.booking_type}</Typography>
              <Typography color="primary.main" fontWeight={700}>{formatMoney(booking.booking_price)} ل.س</Typography>
              <Typography variant="caption" color="text.secondary">{formatDate(booking.created_at)}</Typography>
              <Stack direction="row" gap={1} sx={{ mt: 2 }}>
                <Button size="small" variant="contained" color="success" disabled={busyId === booking.id || booking.booking_status === "paid"} onClick={() => changeBookingStatus(booking, "accepted")}>قبول</Button>
                <Button size="small" variant="outlined" color="error" disabled={busyId === booking.id || booking.booking_status === "paid"} onClick={() => changeBookingStatus(booking, "rejected")}>رفض</Button>
              </Stack>
            </Box>
          ))}
        </Box>
      )}
    </Page>
  );
}
