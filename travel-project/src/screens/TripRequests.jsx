import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import toast from "react-hot-toast";
import { tripRequestApi } from "../api/endpoints";
import { apiErrorMessage, dataOf, formatDate } from "../utils/api";
import LoadingView from "../ui/LoadingView";
import { EmptyState, ErrorState, Page } from "../ui/Page";
import StatusChip from "../ui/StatusChip";

const initialForm = {
  seats_count: 1,
  transport_type: "حافلة",
  request_type: "خاصة",
  hotel_required: false,
  rooms_count: "",
  from_location: "",
  to_location: "",
};

export default function TripRequests() {
  const [requests, setRequests] = useState([]);
  const [types, setTypes] = useState(["خاصة", "عامة"]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [mine, typeResponse] = await Promise.all([tripRequestApi.mine(), tripRequestApi.types()]);
      setRequests(dataOf(mine));
      setTypes(dataOf(typeResponse, ["خاصة", "عامة"]));
    } catch (requestError) { setError(apiErrorMessage(requestError, "تعذر تحميل الطلبات")); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async (event) => {
    event.preventDefault(); setSaving(true);
    const payload = {
      ...form,
      seats_count: Number(form.seats_count),
      hotel_required: Boolean(form.hotel_required),
      ...(form.hotel_required ? { rooms_count: Number(form.rooms_count) } : {}),
    };
    if (!payload.hotel_required) delete payload.rooms_count;
    try {
      await tripRequestApi.create(payload);
      toast.success("تم إرسال طلب الرحلة");
      setForm(initialForm); setOpen(false); await load();
    } catch (requestError) { toast.error(apiErrorMessage(requestError, "تعذر إنشاء الطلب")); }
    finally { setSaving(false); }
  };

  const show = async (id) => {
    setDetailLoading(true); setDetail({});
    try { setDetail(dataOf(await tripRequestApi.get(id), {})); }
    catch (requestError) { toast.error(apiErrorMessage(requestError, "تعذر تحميل الطلب")); setDetail(null); }
    finally { setDetailLoading(false); }
  };

  return (
    <Page title="طلبات الرحلات" description="أنشئ طلب رحلة خاصة أو عامة وتابع حالته" action={<Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>طلب جديد</Button>}>
      <Alert severity="warning">تعديل وحذف الطلب مسجلان في Laravel لكنهما معطلان حالياً لأن دالتي controller غير موجودتين؛ لذلك لا تعرض الواجهة أزراراً ترسل طلبات ستنتهي بـ 500.</Alert>
      {error && <ErrorState message={error} onRetry={load} />}
      {loading ? <LoadingView /> : requests.length === 0 ? <EmptyState title="لم تنشئ طلبات بعد" description="ابدأ بطلب رحلة يناسب احتياجاتك." action={<Button variant="contained" onClick={() => setOpen(true)}>إنشاء طلب</Button>} /> : (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 2 }}>
          {requests.map((request) => (
            <Box key={request.id} sx={{ border: 1, borderColor: "divider", borderRadius: 3, p: 2.5, bgcolor: "background.paper" }}>
              <Stack direction="row" justifyContent="space-between"><Typography variant="h6">{request.from_location} ← {request.to_location}</Typography><StatusChip value={request.request_status} /></Stack>
              <Typography color="text.secondary" sx={{ mt: 1 }}>النوع: {request.request_type} • {request.transport_type}</Typography>
              <Typography color="text.secondary">المقاعد: {request.seats_count} • الفندق: {request.hotel_required ? `${request.rooms_count || 0} غرفة` : "غير مطلوب"}</Typography>
              <Typography variant="caption" color="text.secondary">{formatDate(request.created_at)}</Typography>
              <Button startIcon={<VisibilityIcon />} sx={{ mt: 1 }} onClick={() => show(request.id)}>عرض التفاصيل</Button>
            </Box>
          ))}
        </Box>
      )}

      <Dialog open={open} onClose={() => !saving && setOpen(false)} maxWidth="sm">
        <Stack component="form" onSubmit={submit}>
          <DialogTitle>طلب رحلة جديد</DialogTitle>
          <DialogContent dividers><Stack spacing={2} sx={{ pt: 1 }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField label="من" required value={form.from_location} onChange={(e) => setForm({ ...form, from_location: e.target.value })} />
              <TextField label="إلى" required value={form.to_location} onChange={(e) => setForm({ ...form, to_location: e.target.value })} />
            </Stack>
            <TextField select label="نوع الطلب" value={form.request_type} onChange={(e) => setForm({ ...form, request_type: e.target.value })}>{types.map((type) => <MenuItem key={type} value={type}>{type}</MenuItem>)}</TextField>
            <TextField label="وسيلة النقل" required value={form.transport_type} onChange={(e) => setForm({ ...form, transport_type: e.target.value })} />
            <TextField label="عدد المقاعد" type="number" required inputProps={{ min: 1 }} value={form.seats_count} onChange={(e) => setForm({ ...form, seats_count: e.target.value })} />
            <FormControlLabel control={<Switch checked={form.hotel_required} onChange={(e) => setForm({ ...form, hotel_required: e.target.checked, rooms_count: e.target.checked ? form.rooms_count : "" })} />} label="أحتاج إلى فندق" />
            {form.hotel_required && <TextField label="عدد الغرف" type="number" required inputProps={{ min: 1 }} value={form.rooms_count} onChange={(e) => setForm({ ...form, rooms_count: e.target.value })} />}
          </Stack></DialogContent>
          <DialogActions sx={{ p: 2 }}><Button onClick={() => setOpen(false)} disabled={saving}>إلغاء</Button><Button type="submit" variant="contained" disabled={saving}>{saving ? "جارٍ الإرسال…" : "إرسال الطلب"}</Button></DialogActions>
        </Stack>
      </Dialog>

      <Dialog open={Boolean(detail)} onClose={() => !detailLoading && setDetail(null)} maxWidth="sm">
        <DialogTitle>تفاصيل طلب الرحلة</DialogTitle>
        <DialogContent dividers>{detailLoading ? <LoadingView minHeight={200} /> : detail && <Stack spacing={1.5}>{Object.entries(detail).filter(([key]) => !["created_at", "updated_at"].includes(key)).map(([key, value]) => <Stack key={key} direction="row" justifyContent="space-between" gap={2}><Typography color="text.secondary">{key}</Typography><Typography fontWeight={700}>{typeof value === "boolean" ? (value ? "نعم" : "لا") : String(value ?? "—")}</Typography></Stack>)}</Stack>}</DialogContent>
        <DialogActions><Button onClick={() => setDetail(null)}>إغلاق</Button></DialogActions>
      </Dialog>
    </Page>
  );
}
