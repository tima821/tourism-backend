import { useState } from "react";
import { Link as RouterLink, Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import KeyIcon from "@mui/icons-material/Key";
import toast from "react-hot-toast";
import { accountApi } from "../api/endpoints";
import { useAuth } from "../contexts/AuthContext";
import { apiErrorMessage } from "../utils/api";

export function AuthPageLayout() {
  return (
    <Box className="hero-grid" sx={{ minHeight: "100vh", display: "grid", placeItems: "center", py: 5 }}>
      <Container maxWidth="sm">
        <Stack alignItems="center" spacing={2} sx={{ mb: 3 }}>
          <Avatar sx={{ width: 56, height: 56, bgcolor: "primary.main" }}><FlightTakeoffIcon /></Avatar>
          <Box textAlign="center">
            <Typography variant="h4">دليل السياحة</Typography>
            <Typography color="text.secondary">رحلتك تبدأ من هنا</Typography>
          </Box>
        </Stack>
        <Card><CardContent sx={{ p: { xs: 3, sm: 4 } }}><Outlet /></CardContent></Card>
        <Typography textAlign="center" variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          <Link component={RouterLink} to="/">العودة إلى دليل الرحلات</Link>
        </Typography>
      </Container>
    </Box>
  );
}

function SubmitButton({ loading, children }) {
  return <Button type="submit" size="large" variant="contained" disabled={loading}>{loading ? "جارٍ الإرسال…" : children}</Button>;
}

export function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await login(form.email, form.password);
      toast.success("تم تسجيل الدخول بنجاح");
      navigate(location.state?.from || (response.role === "admin" ? "/app/admin/trips" : "/app"), { replace: true });
    } catch (requestError) {
      setError(apiErrorMessage(requestError, "تعذر تسجيل الدخول"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack component="form" onSubmit={submit} spacing={2.5}>
      <Stack alignItems="center" spacing={1}><Avatar sx={{ bgcolor: "primary.main" }}><LockOutlinedIcon /></Avatar><Typography variant="h5">تسجيل الدخول</Typography></Stack>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField label="البريد الإلكتروني" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
      <TextField label="كلمة المرور" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" />
      <SubmitButton loading={loading}>دخول</SubmitButton>
      <Stack direction="row" justifyContent="space-between"><Link component={RouterLink} to="/forgot-password">نسيت كلمة المرور؟</Link><Link component={RouterLink} to="/register">إنشاء حساب</Link></Stack>
    </Stack>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ username: "", email: "", phone: "", password: "", password_confirmation: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await accountApi.register({ ...form, phone: form.phone || null });
      toast.success("تم إنشاء الحساب. فعّل البريد قبل الدخول.");
      navigate(`/verify-account?email=${encodeURIComponent(form.email)}`);
    } catch (requestError) {
      setError(apiErrorMessage(requestError, "تعذر إنشاء الحساب"));
    } finally {
      setLoading(false);
    }
  };

  const field = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  return (
    <Stack component="form" onSubmit={submit} spacing={2}>
      <Stack alignItems="center" spacing={1}><Avatar sx={{ bgcolor: "secondary.main" }}><PersonAddAltIcon /></Avatar><Typography variant="h5">إنشاء حساب</Typography></Stack>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField label="اسم المستخدم" required {...field("username")} />
      <TextField label="البريد الإلكتروني" type="email" required {...field("email")} />
      <TextField label="رقم الهاتف (اختياري)" {...field("phone")} />
      <TextField label="كلمة المرور" type="password" required helperText="8 أحرف على الأقل" {...field("password")} />
      <TextField label="تأكيد كلمة المرور" type="password" required {...field("password_confirmation")} />
      <SubmitButton loading={loading}>إنشاء الحساب</SubmitButton>
      <Divider>أو</Divider>
      <Link component={RouterLink} to="/login" textAlign="center">لديك حساب؟ سجّل الدخول</Link>
    </Stack>
  );
}

export function VerifyAccountPage() {
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") || "");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError("");
    try {
      await accountApi.verifyAccount({ email, code });
      toast.success("تم تفعيل الحساب");
      navigate("/login", { replace: true });
    } catch (requestError) { setError(apiErrorMessage(requestError, "تعذر التحقق")); }
    finally { setLoading(false); }
  };

  return (
    <Stack component="form" onSubmit={submit} spacing={2.5}>
      <Stack alignItems="center" spacing={1}><Avatar sx={{ bgcolor: "success.main" }}><MarkEmailReadIcon /></Avatar><Typography variant="h5">تفعيل الحساب</Typography></Stack>
      <Alert severity="info">نسخة Laravel الحالية تستخدم الرمز التجريبي <strong>123456</strong> ولا ترسل البريد بعد.</Alert>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField label="البريد الإلكتروني" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <TextField label="رمز التحقق" required inputProps={{ inputMode: "numeric" }} value={code} onChange={(e) => setCode(e.target.value)} />
      <SubmitButton loading={loading}>تفعيل الحساب</SubmitButton>
    </Stack>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError("");
    try { await accountApi.forgotPassword({ email }); toast.success("تم إنشاء رمز إعادة التعيين"); navigate(`/verify-code?email=${encodeURIComponent(email)}`); }
    catch (requestError) { setError(apiErrorMessage(requestError, "تعذر إرسال الرمز")); }
    finally { setLoading(false); }
  };
  return (
    <Stack component="form" onSubmit={submit} spacing={2.5}>
      <Typography variant="h5">نسيت كلمة المرور</Typography>
      <Typography color="text.secondary">أدخل البريد المسجل لإنشاء رمز صالح لمدة 15 دقيقة.</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField label="البريد الإلكتروني" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <SubmitButton loading={loading}>إنشاء الرمز</SubmitButton>
    </Stack>
  );
}

export function VerifyCodePage() {
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") || "");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError("");
    try { await accountApi.verifyResetCode({ email, code }); toast.success("تم التحقق من الرمز"); navigate(`/reset-password?email=${encodeURIComponent(email)}`); }
    catch (requestError) { setError(apiErrorMessage(requestError, "الرمز غير صحيح")); }
    finally { setLoading(false); }
  };
  return (
    <Stack component="form" onSubmit={submit} spacing={2.5}>
      <Stack alignItems="center" spacing={1}><Avatar sx={{ bgcolor: "warning.main" }}><KeyIcon /></Avatar><Typography variant="h5">التحقق من رمز الاستعادة</Typography></Stack>
      <Alert severity="info">الرمز التجريبي الحالي هو <strong>123456</strong>.</Alert>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField label="البريد الإلكتروني" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <TextField label="الرمز" required value={code} onChange={(e) => setCode(e.target.value)} />
      <SubmitButton loading={loading}>تحقق</SubmitButton>
    </Stack>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: params.get("email") || "", password: "", password_confirmation: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError("");
    try { await accountApi.resetPassword(form); toast.success("تم تعيين كلمة المرور الجديدة"); navigate("/login", { replace: true }); }
    catch (requestError) { setError(apiErrorMessage(requestError, "تعذر إعادة التعيين")); }
    finally { setLoading(false); }
  };
  const field = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  return (
    <Stack component="form" onSubmit={submit} spacing={2.5}>
      <Typography variant="h5">كلمة مرور جديدة</Typography>
      <Typography color="text.secondary">يجب التحقق من الرمز في الخطوة السابقة أولاً.</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField label="البريد الإلكتروني" type="email" required {...field("email")} />
      <TextField label="كلمة المرور الجديدة" type="password" required {...field("password")} />
      <TextField label="تأكيد كلمة المرور" type="password" required {...field("password_confirmation")} />
      <SubmitButton loading={loading}>حفظ كلمة المرور</SubmitButton>
    </Stack>
  );
}
