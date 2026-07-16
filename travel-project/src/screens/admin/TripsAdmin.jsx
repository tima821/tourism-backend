import { useCallback, useEffect, useState } from "react";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  MenuItem, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import toast from "react-hot-toast";
import { tripApi } from "../../api/endpoints";
import { apiErrorMessage, dataOf, formatDate, formatMoney, fromDateTimeLocal, toDateTimeLocal } from "../../utils/api";
import LoadingView from "../../ui/LoadingView";
import { EmptyState, ErrorState, Page } from "../../ui/Page";
import ConfirmDialog from "../../ui/ConfirmDialog";

const blank = {
  trip_type: "عامة", start_time: "", end_time: "", booking_start_date: "",
  booking_end_date: "", available_seats: 1, total_seats: 1, trip_cost: 0,
};

const normalize = (trip) => ({
  ...trip,
  start_time: toDateTimeLocal(trip.start_time),
  end_time: toDateTimeLocal(trip.end_time),
  booking_start_date: toDateTimeLocal(trip.booking_start_date),
  booking_end_date: toDateTimeLocal(trip.booking_end_date),
});

const payloadOf = (form) => ({
  trip_type: form.trip_type,
  start_time: fromDateTimeLocal(form.start_time),
  end_time: fromDateTimeLocal(form.end_time),
  booking_start_date: fromDateTimeLocal(form.booking_start_date),
  booking_end_date: fromDateTimeLocal(form.booking_end_date),
  available_seats: Number(form.available_seats),
  total_seats: Number(form.total_seats),
  trip_cost: Number(form.trip_cost),
});

export default function TripsAdmin() {
  const [trips, setTrips] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setTrips(dataOf(await tripApi.list())); }
    catch (requestError) { setError(apiErrorMessage(requestError, "تعذر تحميل الرحلات")); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async (event) => {
    event.preventDefault(); setBusy(true);
    try {
      if (editing) await tripApi.update(editing.id, payloadOf(form));
      else await tripApi.create(payloadOf(form));
      toast.success(editing ? "تم تعديل الرحلة" : "تم إنشاء الرحلة");
      setOpen(false); setEditing(null); setForm(blank); await load();
    } catch (requestError) { toast.error(apiErrorMessage(requestError, "تعذر حفظ الرحلة")); }
    finally { setBusy(false); }
  };

  const inspect = async (id) => {
    try { setDetail(dataOf(await tripApi.get(id), null)); }
    catch (requestError) { toast.error(apiErrorMessage(requestError, "تعذر تحميل تفاصيل الرحلة")); }
  };

  const remove = async () => {
    setBusy(true);
    try { await tripApi.remove(deleting.id); toast.success("تم حذف الرحلة"); setDeleting(null); await load(); }
    catch (requestError) { toast.error(apiErrorMessage(requestError, "تعذر حذف الرحلة")); }
    finally { setBusy(false); }
  };

  const fields = [
    ["start_time", "بداية الرحلة"], ["end_time", "نهاية الرحلة"],
    ["booking_start_date", "بداية الحجز"], ["booking_end_date", "نهاية الحجز"],
  ];

  return (
    <Page title="إدارة الرحلات" description="إنشاء الرحلات وتعديلها وعرض بياناتها الكاملة" action={<Button variant="contained" startIcon={<AddIcon />} onClick={() => { setEditing(null); setForm(blank); setOpen(true); }}>رحلة جديدة</Button>}>
      <Alert severity="warning">زرّا قبول ورفض الرحلة غير متاحين مؤقتاً لأن تنفيذهما الحالي في Laravel يحاول تحديث حقل status غير موجود. بقية عمليات الرحلات مفعلة.</Alert>
      {error && <ErrorState message={error} onRetry={load} />}
      {loading ? <LoadingView /> : trips.length === 0 ? <EmptyState title="لا توجد رحلات" /> : (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 2 }}>
          {trips.map((trip) => (
            <Box key={trip.id} sx={{ p: 2.5, bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: 3 }}>
              <Stack direction="row" justifyContent="space-between"><Typography variant="h6">رحلة #{trip.id}</Typography><Typography color="primary.main" fontWeight={700}>{trip.trip_type}</Typography></Stack>
              <Typography color="text.secondary" sx={{ mt: 1 }}>الانطلاق: {formatDate(trip.start_time)}</Typography>
              <Typography color="text.secondary">المقاعد: {trip.available_seats} / {trip.total_seats}</Typography>
              <Typography variant="h6" sx={{ mt: 1 }}>{formatMoney(trip.trip_cost)} ل.س</Typography>
              <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 2 }}>
                <Button size="small" startIcon={<VisibilityIcon />} onClick={() => inspect(trip.id)}>تفاصيل</Button>
                <Button size="small" startIcon={<EditIcon />} onClick={() => { setEditing(trip); setForm(normalize(trip)); setOpen(true); }}>تعديل</Button>
                <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={() => setDeleting(trip)}>حذف</Button>
                <Tooltip title="معطل حتى إصلاح حقل status في Laravel"><span><Button size="small" disabled>قبول / رفض</Button></span></Tooltip>
              </Stack>
            </Box>
          ))}
        </Box>
      )}

      <Dialog open={open} onClose={() => !busy && setOpen(false)} maxWidth="sm" fullWidth>
        <Stack component="form" onSubmit={submit}>
          <DialogTitle>{editing ? `تعديل الرحلة #${editing.id}` : "إنشاء رحلة"}</DialogTitle>
          <DialogContent dividers><Stack spacing={2} sx={{ pt: 1 }}>
            <TextField select label="نوع الرحلة" required value={form.trip_type} onChange={(e) => setForm({ ...form, trip_type: e.target.value })}><MenuItem value="عامة">عامة</MenuItem><MenuItem value="خاصة">خاصة</MenuItem></TextField>
            {fields.map(([name, label]) => <TextField key={name} label={label} type="datetime-local" required slotProps={{ inputLabel: { shrink: true } }} value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />)}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField label="إجمالي المقاعد" type="number" required slotProps={{ htmlInput: { min: 1 } }} value={form.total_seats} onChange={(e) => setForm({ ...form, total_seats: e.target.value })} />
              <TextField label="المقاعد المتاحة" type="number" required slotProps={{ htmlInput: { min: 0 } }} value={form.available_seats} onChange={(e) => setForm({ ...form, available_seats: e.target.value })} />
            </Stack>
            <TextField label="تكلفة الرحلة" type="number" required slotProps={{ htmlInput: { min: 0, step: "0.01" } }} value={form.trip_cost} onChange={(e) => setForm({ ...form, trip_cost: e.target.value })} />
          </Stack></DialogContent>
          <DialogActions sx={{ p: 2 }}><Button onClick={() => setOpen(false)}>إلغاء</Button><Button type="submit" variant="contained" disabled={busy}>{busy ? "جارٍ الحفظ…" : "حفظ"}</Button></DialogActions>
        </Stack>
      </Dialog>

      <Dialog open={Boolean(detail)} onClose={() => setDetail(null)} maxWidth="sm" fullWidth><DialogTitle>تفاصيل الرحلة #{detail?.id}</DialogTitle><DialogContent dividers>{detail && <Stack spacing={1}><Typography>النوع: {detail.trip_type}</Typography><Typography>بداية الرحلة: {formatDate(detail.start_time)}</Typography><Typography>نهاية الرحلة: {formatDate(detail.end_time)}</Typography><Typography>نافذة الحجز: {formatDate(detail.booking_start_date)} — {formatDate(detail.booking_end_date)}</Typography><Typography>المقاعد: {detail.available_seats} / {detail.total_seats}</Typography><Typography>التكلفة: {formatMoney(detail.trip_cost)} ل.س</Typography></Stack>}</DialogContent><DialogActions><Button onClick={() => setDetail(null)}>إغلاق</Button></DialogActions></Dialog>
      <ConfirmDialog open={Boolean(deleting)} title="حذف الرحلة" message="سيحذف Laravel الحجوزات المرتبطة بهذه الرحلة أيضاً. هل تريد المتابعة؟" busy={busy} onClose={() => setDeleting(null)} onConfirm={remove} confirmLabel="حذف" />
    </Page>
  );
}
