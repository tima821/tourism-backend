import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PaymentsIcon from "@mui/icons-material/Payments";
import toast from "react-hot-toast";
import { bookingApi, paymentApi, tripApi } from "../api/endpoints";
import { apiErrorMessage, dataOf, formatDate, formatMoney } from "../utils/api";
import LoadingView from "../ui/LoadingView";
import { EmptyState, ErrorState, Page } from "../ui/Page";
import StatusChip from "../ui/StatusChip";
import ConfirmDialog from "../ui/ConfirmDialog";

const blankForm = {
  trip_id: "",
  booking_type: "فردي",
  age_category: "بالغ",
  hotel_rooms: 0,
  seats_count: 1,
  national_id: "",
  passport_number: "",
};

export default function Bookings() {
  const [params, setParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [trips, setTrips] = useState([]);
  const [types, setTypes] = useState(["فردي", "جماعي"]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(blankForm);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [bookingResponse, tripResponse, typeResponse] = await Promise.all([bookingApi.mine(), tripApi.list(), bookingApi.types()]);
      setBookings(dataOf(bookingResponse));
      setTrips(dataOf(tripResponse));
      setTypes(dataOf(typeResponse, ["فردي", "جماعي"]));
    } catch (requestError) { setError(apiErrorMessage(requestError, "تعذر تحميل الحجوزات")); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const tripId = params.get("trip");
    if (tripId) {
      setForm((current) => ({ ...current, trip_id: tripId }));
      setOpen(true);
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const tripById = useMemo(() => Object.fromEntries(trips.map((trip) => [String(trip.id), trip])), [trips]);

  const create = async (event) => {
    event.preventDefault(); setBusy(true);
    try {
      await bookingApi.create({
        ...form,
        trip_id: Number(form.trip_id),
        hotel_rooms: Number(form.hotel_rooms),
        seats_count: Number(form.seats_count),
        passport_number: form.passport_number || null,
      });
      toast.success("تم إنشاء الحجز"); setOpen(false); setForm(blankForm); await load();
    } catch (requestError) { toast.error(apiErrorMessage(requestError, "تعذر إنشاء الحجز")); }
    finally { setBusy(false); }
  };

  const saveEdit = async (event) => {
    event.preventDefault(); setBusy(true);
    try {
      await bookingApi.update(editing.id, {
        booking_type: editing.booking_type,
        age_category: editing.age_category,
        hotel_rooms: Number(editing.hotel_rooms),
        seats_count: Number(editing.seats_count),
        national_id: editing.national_id,
        passport_number: editing.passport_number || null,
      });
      toast.success("تم تعديل الحجز"); setEditing(null); await load();
    } catch (requestError) { toast.error(apiErrorMessage(requestError, "تعذر تعديل الحجز")); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    setBusy(true);
    try { await bookingApi.remove(deleting.id); toast.success("تم حذف الحجز"); setDeleting(null); await load(); }
    catch (requestError) { toast.error(apiErrorMessage(requestError, "تعذر حذف الحجز")); }
    finally { setBusy(false); }
  };

  const pay = async (booking) => {
    setBusy(true);
    try {
      const response = await paymentApi.pay(booking.id);
      toast.success(`تم الدفع. رقم العملية: ${response.data?.transaction_id}`);
      await load();
    } catch (requestError) { toast.error(apiErrorMessage(requestError, "تعذر إتمام الدفع")); }
    finally { setBusy(false); }
  };

  const formFields = (value, setter, includeTrip = false) => (
    <Stack spacing={2} sx={{ pt: 1 }}>
      {includeTrip && <TextField select label="الرحلة" required value={value.trip_id} onChange={(e) => setter({ ...value, trip_id: e.target.value })}>{trips.map((trip) => <MenuItem key={trip.id} value={String(trip.id)}>#{trip.id} • {trip.trip_type} • {formatDate(trip.start_time)} • {formatMoney(trip.trip_cost)} ل.س</MenuItem>)}</TextField>}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField select label="نوع الحجز" value={value.booking_type} onChange={(e) => setter({ ...value, booking_type: e.target.value })}>{types.map((type) => <MenuItem key={type} value={type}>{type}</MenuItem>)}</TextField>
        <TextField label="الفئة العمرية" required value={value.age_category} onChange={(e) => setter({ ...value, age_category: e.target.value })} />
      </Stack>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField label="عدد المقاعد" type="number" required inputProps={{ min: includeTrip ? 1 : undefined }} value={value.seats_count} onChange={(e) => setter({ ...value, seats_count: e.target.value })} />
        <TextField label="غرف الفندق" type="number" required inputProps={{ min: includeTrip ? 0 : undefined }} value={value.hotel_rooms} onChange={(e) => setter({ ...value, hotel_rooms: e.target.value })} />
      </Stack>
      <TextField label="الرقم الوطني" required value={value.national_id} onChange={(e) => setter({ ...value, national_id: e.target.value })} />
      <TextField label="رقم جواز السفر (اختياري)" value={value.passport_number || ""} onChange={(e) => setter({ ...value, passport_number: e.target.value })} />
    </Stack>
  );

  return (
    <Page title="حجوزاتي" description="أنشئ حجوزاتك وعدّلها وادفع بعد القبول" action={<Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>حجز جديد</Button>}>
      <Alert severity="info">سعر الحجز ينسخه الخادم من تكلفة الرحلة مرة واحدة ولا يضربه بعدد المقاعد. لا تخصم الحجوزات المقاعد المتاحة في Laravel الحالي.</Alert>
      {error && <ErrorState message={error} onRetry={load} />}
      {loading ? <LoadingView /> : bookings.length === 0 ? <EmptyState title="لا توجد حجوزات" action={<Button variant="contained" onClick={() => setOpen(true)}>إنشاء أول حجز</Button>} /> : (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))", gap: 2 }}>
          {bookings.map((booking) => {
            const trip = booking.trip || tripById[String(booking.trip_id)];
            return (
              <Box key={booking.id} sx={{ border: 1, borderColor: "divider", borderRadius: 3, p: 2.5, bgcolor: "background.paper" }}>
                <Stack direction="row" justifyContent="space-between"><Typography variant="h6">حجز #{booking.id}</Typography><StatusChip value={booking.booking_status} /></Stack>
                <Typography color="text.secondary" sx={{ mt: 1 }}>رحلة #{booking.trip_id} • {trip?.trip_type || "—"}</Typography>
                <Typography color="text.secondary">{booking.booking_type} • {booking.seats_count} مقعد • {booking.hotel_rooms} غرفة</Typography>
                <Typography variant="h6" color="primary.main" sx={{ mt: 1 }}>{formatMoney(booking.booking_price)} ل.س</Typography>
                <Typography variant="caption" color="text.secondary">{formatDate(booking.created_at)}</Typography>
                <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 2 }}>
                  <Button size="small" startIcon={<EditIcon />} onClick={() => setEditing({ ...booking })}>تعديل</Button>
                  <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={() => setDeleting(booking)}>حذف</Button>
                  {booking.booking_status === "accepted" && <Button size="small" variant="contained" color="success" startIcon={<PaymentsIcon />} disabled={busy} onClick={() => pay(booking)}>الدفع بشام كاش</Button>}
                </Stack>
              </Box>
            );
          })}
        </Box>
      )}

      <Dialog open={open} onClose={() => !busy && setOpen(false)} maxWidth="sm"><Stack component="form" onSubmit={create}><DialogTitle>حجز رحلة</DialogTitle><DialogContent dividers>{formFields(form, setForm, true)}</DialogContent><DialogActions sx={{ p: 2 }}><Button onClick={() => setOpen(false)}>إلغاء</Button><Button type="submit" variant="contained" disabled={busy || !form.trip_id}>{busy ? "جارٍ الحفظ…" : "إنشاء الحجز"}</Button></DialogActions></Stack></Dialog>
      <Dialog open={Boolean(editing)} onClose={() => !busy && setEditing(null)} maxWidth="sm"><Stack component="form" onSubmit={saveEdit}><DialogTitle>تعديل الحجز #{editing?.id}</DialogTitle><DialogContent dividers>{editing && formFields(editing, setEditing)}</DialogContent><DialogActions sx={{ p: 2 }}><Button onClick={() => setEditing(null)}>إلغاء</Button><Button type="submit" variant="contained" disabled={busy}>{busy ? "جارٍ الحفظ…" : "حفظ"}</Button></DialogActions></Stack></Dialog>
      <ConfirmDialog open={Boolean(deleting)} title="حذف الحجز" message="لا يمكن حذف الحجز المدفوع أو الحجز الذي تبدأ رحلته خلال 24 ساعة. هل تريد المتابعة؟" busy={busy} onClose={() => setDeleting(null)} onConfirm={remove} confirmLabel="حذف" />
    </Page>
  );
}
