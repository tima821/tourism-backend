import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import authService from "../services/authService";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ الإصلاح الجوهري: النسخة السابقة كانت تقرأ "token" من رابط URL
  // (searchParams.get("token")) وهو غير موجود إطلاقاً في تصميم الباك الفعلي.
  // الباك يعتمد على "email" + "code" (رمز من 6 أرقام يصل بالبريد)، تماماً كخطوة
  // تأكيد الحساب. البريد يصل من صفحة "نسيت كلمة المرور" عبر state، مع إمكانية
  // إدخاله يدوياً إن فتح المستخدم هذه الصفحة مباشرة بدون المرور بالخطوة السابقة.
  const emailFromState = location.state?.email || "";

  const [email, setEmail] = useState(emailFromState);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.includes("@")) {
      setError("الرجاء إدخال بريد إلكتروني صالح");
      return;
    }
    if (!code || code.trim().length < 4) {
      setError("الرجاء إدخال رمز التحقق المرسل إلى بريدك");
      return;
    }
    if (!password || !confirm) {
      setError("الرجاء إدخال كلمة المرور في كلا الحقلين");
      return;
    }
    if (password !== confirm) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }
    if (password.length < 6) {
      setError("يجب أن تكون كلمة المرور 6 أحرف على الأقل");
      return;
    }

    setLoading(true);
    try {
      // ✅ يستدعي الآن /reset-password بالحقول الصحيحة: email, code, password,
      // password_confirmation (بدل token/password الخاطئين سابقاً)
      await authService.resetPassword(email, code, password, confirm);
      setSuccess("تم تغيير كلمة المرور بنجاح");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ، تأكد من صحة الرمز وحاول مجدداً");
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!email.includes("@")) {
      setError("أدخلي بريدك الإلكتروني أولاً لإعادة إرسال الرمز");
      return;
    }
    setError("");
    try {
      await authService.forgotPassword(email);
      setSuccess("تم إرسال رمز جديد إلى بريدك الإلكتروني");
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "فشل إعادة الإرسال، حاول لاحقاً");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: "var(--bg-main)" }}
    >
      <div className="custom-card w-full max-w-md text-center">
        <h2 className="text-3xl font-bold mb-6" style={{ color: "white" }}>
          إعادة تعيين كلمة المرور
        </h2>
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>
        )}
        {success && (
          <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">{success}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-right">
            <label className="block mb-1 font-medium text-white">البريد الإلكتروني</label>
            <div className="input-wrapper">
              <input
                type="email"
                className="custom-input-field"
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly={Boolean(emailFromState)}
              />
            </div>
          </div>
          <div className="text-right">
            <label className="block mb-1 font-medium text-white">رمز التحقق</label>
            <div className="input-wrapper">
              <input
                type="text"
                inputMode="numeric"
                className="custom-input-field"
                placeholder="أدخل الرمز المرسل إلى بريدك"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
          </div>
          <div className="text-right">
            <label className="block mb-1 font-medium text-white">كلمة المرور الجديدة</label>
            <div className="input-wrapper">
              <input
                type="password"
                className="custom-input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          <div className="text-right">
            <label className="block mb-1 font-medium text-white">تأكيد كلمة المرور</label>
            <div className="input-wrapper">
              <input
                type="password"
                className="custom-input-field"
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="primary-btn w-full">
            {loading ? "جاري الحفظ..." : "تغيير كلمة المرور"}
          </button>
        </form>
        <div className="mt-4 flex justify-center gap-2">
          <span onClick={handleResendCode} className="text-blue-400 hover:underline cursor-pointer">
            إعادة إرسال الرمز
          </span>
        </div>
        <div className="mt-2">
          <span
            onClick={() => navigate("/login")}
            className="text-blue-400 hover:underline cursor-pointer"
          >
            العودة لتسجيل الدخول
          </span>
        </div>
      </div>
    </div>
  );
}
