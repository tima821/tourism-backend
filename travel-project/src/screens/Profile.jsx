import { useCallback, useEffect, useState } from "react";
import { Alert, Avatar, Box, Card, CardContent, Chip, Divider, Stack, Typography } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import { accountApi, API_BASE_URL } from "../api/endpoints";
import { apiErrorMessage, formatDate } from "../utils/api";
import LoadingView from "../ui/LoadingView";
import { ErrorState, Page } from "../ui/Page";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [rawUser, setRawUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [profileResponse, userResponse] = await Promise.all([accountApi.profile(), accountApi.user()]);
      setProfile(profileResponse);
      setRawUser(userResponse);
    } catch (requestError) { setError(apiErrorMessage(requestError, "تعذر تحميل الملف الشخصي")); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (loading) return <LoadingView />;
  if (error) return <Page title="الملف الشخصي"><ErrorState message={error} onRetry={load} /></Page>;
  const user = profile?.user || rawUser || {};
  const rows = [
    ["اسم المستخدم", user.username], ["البريد الإلكتروني", user.email], ["رقم الهاتف", user.phone || "—"],
    ["نوع الحساب", profile?.role || user.user_type], ["حالة الحساب", user.status],
    ["تاريخ الإنشاء", formatDate(user.created_at)], ["آخر تحديث", formatDate(user.updated_at)],
  ];

  return (
    <Page title="الملف الشخصي" description="بيانات الجلسة من /profile و /user">
      <Card><CardContent sx={{ p: { xs: 3, md: 4 } }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={3} alignItems={{ xs: "flex-start", sm: "center" }}>
          <Avatar sx={{ width: 80, height: 80, bgcolor: "primary.main" }}><PersonIcon fontSize="large" /></Avatar>
          <Box><Typography variant="h5">{user.username}</Typography><Typography color="text.secondary">{user.email}</Typography><Chip label={user.status === "active" ? "حساب نشط" : user.status} color={user.status === "active" ? "success" : "warning"} size="small" sx={{ mt: 1 }} /></Box>
        </Stack>
        <Divider sx={{ my: 3 }} />
        <Stack spacing={1.7}>{rows.map(([label, value]) => <Stack key={label} direction="row" justifyContent="space-between" gap={2}><Typography color="text.secondary">{label}</Typography><Typography fontWeight={700}>{String(value ?? "—")}</Typography></Stack>)}</Stack>
      </CardContent></Card>
      <Alert severity="info">عنوان API الحالي: {API_BASE_URL}</Alert>
      <Alert severity="warning">لا تعرض الواجهة حقول رمز التحقق التي يكشفها نموذج User حالياً. يجب إخفاؤها في Laravel أيضاً.</Alert>
    </Page>
  );
}
