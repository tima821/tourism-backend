import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import toast from "react-hot-toast";
import { lodgingApi, transitApi, travelPathApi } from "../../api/endpoints";
import { useAuth } from "../../contexts/AuthContext";
import { apiErrorMessage, dataOf } from "../../utils/api";
import LoadingView from "../../ui/LoadingView";
import { EmptyState, ErrorState, Page } from "../../ui/Page";
import ConfirmDialog from "../../ui/ConfirmDialog";

const configurations = {
  lodgings: {
    title: "أماكن الإقامة",
    singular: "مكان إقامة",
    api: lodgingApi,
    primary: "hotel_name",
    secondary: "location",
    fields: [
      ["hotel_name", "اسم الفندق", "text"],
      ["hotel_account", "حساب الفندق", "text"],
      ["location", "الموقع", "text"],
      ["hotel_status", "حالة الفندق", "text"],
      ["user_id", "معرف المستخدم المدير", "number"],
    ],
    warning:
      "إن فشل الإنشاء أو التعديل بخطأ 500، فالسبب هو أن Validator الفندق موجود في ملف Consola.php بدلاً من المسار الذي يستدعيه Controller في Laravel.",
  },
  transit: {
    title: "شركات النقل",
    singular: "شركة نقل",
    api: transitApi,
    primary: "company_name",
    secondary: "company_account",
    fields: [
      ["company_name", "اسم الشركة", "text"],
      ["company_account", "حساب الشركة", "text"],
      ["user_id", "معرف المستخدم المدير", "number"],
    ],
    warning:
      "قد يرفض Laravel تعديل الشركة عند إبقاء company_account كما هو، لأن قاعدة unique الحالية لا تستثني السجل الجاري تعديله.",
  },
  paths: {
    title: "مسارات السفر",
    singular: "مسار سفر",
    api: travelPathApi,
    primary: "start_location",
    secondary: "end_location",
    fields: [
      ["start_location", "نقطة الانطلاق", "text"],
      ["end_location", "نقطة الوصول", "text"],
    ],
    warning: "حذف المسار يحذف نقاط التوقف التابعة له في Laravel.",
  },
};

export default function EntityAdmin({ kind }) {
  const config = configurations[kind];
  const { user } = useAuth();
  const emptyForm = useMemo(
    () =>
      Object.fromEntries(
        config.fields.map(([name]) => [
          name,
          name === "user_id" ? user?.id || "" : "",
        ]),
      ),
    [config, user?.id],
  );
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(emptyForm);
    setEditing(null);
    setOpen(false);
  }, [emptyForm, kind]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems(dataOf(await config.api.list()));
    } catch (requestError) {
      setError(apiErrorMessage(requestError, `تعذر تحميل ${config.title}`));
    } finally {
      setLoading(false);
    }
  }, [config]);
  useEffect(() => {
    load();
  }, [load]);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        key === "user_id" ? Number(value) : value,
      ]),
    );
    try {
      if (editing) await config.api.update(editing.id, payload);
      else await config.api.create(payload);
      toast.success(editing ? "تم حفظ التعديل" : "تم الإنشاء بنجاح");
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
      await load();
    } catch (requestError) {
      toast.error(apiErrorMessage(requestError, `تعذر حفظ ${config.singular}`));
    } finally {
      setBusy(false);
    }
  };

  const inspect = async (id) => {
    try {
      setDetail(dataOf(await config.api.get(id), null));
    } catch (requestError) {
      toast.error(apiErrorMessage(requestError, "تعذر تحميل التفاصيل"));
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await config.api.remove(deleting.id);
      toast.success("تم الحذف");
      setDeleting(null);
      await load();
    } catch (requestError) {
      toast.error(apiErrorMessage(requestError, "تعذر الحذف"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page
      title={`إدارة ${config.title}`}
      description={`جميع عمليات إنشاء وعرض وتعديل وحذف ${config.title}`}
      action={
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditing(null);
            setForm(emptyForm);
            setOpen(true);
          }}
        >
          إضافة {config.singular}
        </Button>
      }
    >
      <Alert severity="warning">{config.warning}</Alert>
      {error && <ErrorState message={error} onRetry={load} />}
      {loading ? (
        <LoadingView />
      ) : items.length === 0 ? (
        <EmptyState title={`لا توجد بيانات في ${config.title}`} />
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: 2,
          }}
        >
          {items.map((item) => (
            <Box
              key={item.id}
              sx={{
                p: 2.5,
                bgcolor: "background.paper",
                border: 1,
                borderColor: "divider",
                borderRadius: 3,
              }}
            >
              <Typography variant="h6">{item[config.primary]}</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {item[config.secondary]}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                المعرف: {item.id}
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 2 }}>
                <Button
                  size="small"
                  startIcon={<VisibilityIcon />}
                  onClick={() => inspect(item.id)}
                >
                  تفاصيل
                </Button>
                <Button
                  size="small"
                  startIcon={<EditIcon />}
                  onClick={() => {
                    setEditing(item);
                    setForm(
                      Object.fromEntries(
                        config.fields.map(([name]) => [name, item[name] ?? ""]),
                      ),
                    );
                    setOpen(true);
                  }}
                >
                  تعديل
                </Button>
                <Button
                  size="small"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={() => setDeleting(item)}
                >
                  حذف
                </Button>
              </Stack>
            </Box>
          ))}
        </Box>
      )}

      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <Stack component="form" onSubmit={submit}>
          <DialogTitle>
            {editing
              ? `تعديل ${config.singular} #${editing.id}`
              : `إضافة ${config.singular}`}
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {config.fields.map(([name, label, type]) => (
                <TextField
                  key={name}
                  label={label}
                  type={type}
                  required
                  value={form[name] ?? ""}
                  onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                />
              ))}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpen(false)}>إلغاء</Button>
            <Button type="submit" variant="contained" disabled={busy}>
              {busy ? "جارٍ الحفظ…" : "حفظ"}
            </Button>
          </DialogActions>
        </Stack>
      </Dialog>
      <Dialog
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          تفاصيل {config.singular} #{detail?.id}
        </DialogTitle>
        <DialogContent dividers>
          {detail && (
            <Stack spacing={1}>
              {config.fields.map(([name, label]) => (
                <Typography key={name}>
                  <strong>{label}:</strong> {String(detail[name] ?? "—")}
                </Typography>
              ))}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetail(null)}>إغلاق</Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={Boolean(deleting)}
        title={`حذف ${config.singular}`}
        message={`هل تريد حذف ${deleting?.[config.primary] || config.singular}؟ لا يمكن التراجع عن العملية.`}
        busy={busy}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        confirmLabel="حذف"
      />
    </Page>
  );
}
