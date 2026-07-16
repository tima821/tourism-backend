import { Suspense, lazy, useMemo, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { Toaster } from "react-hot-toast";
import getTheme from "./Theme/theme";
import { AuthPageLayout, ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage, VerifyAccountPage, VerifyCodePage } from "./screens/AuthPages";
import ProtectedRoute from "./ui/ProtectedRoute";
import AppShell from "./ui/AppShell";
import LoadingView from "./ui/LoadingView";

const PublicCatalog = lazy(() => import("./screens/PublicCatalog"));
const Dashboard = lazy(() => import("./screens/Dashboard"));
const Profile = lazy(() => import("./screens/Profile"));
const TripRequests = lazy(() => import("./screens/TripRequests"));
const Bookings = lazy(() => import("./screens/Bookings"));
const Payments = lazy(() => import("./screens/Payments"));
const TripsAdmin = lazy(() => import("./screens/admin/TripsAdmin"));
const EntityAdmin = lazy(() => import("./screens/admin/EntityAdmin"));
const OperationsAdmin = lazy(() => import("./screens/admin/OperationsAdmin"));
const NotFound = lazy(() => import("./screens/NotFound"));

export default function App() {
  const [mode, setMode] = useState(() => localStorage.getItem("travel.theme") || "light");
  const theme = useMemo(() => getTheme(mode), [mode]);

  const toggleMode = () => {
    setMode((current) => {
      const next = current === "light" ? "dark" : "light";
      localStorage.setItem("travel.theme", next);
      return next;
    });
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Toaster position="top-center" toastOptions={{ duration: 4500 }} />
      <Suspense fallback={<LoadingView label="جارٍ تحميل الصفحة…" />}>
        <Routes>
          <Route path="/" element={<PublicCatalog mode={mode} onToggleMode={toggleMode} />} />
          <Route element={<AuthPageLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-account" element={<VerifyAccountPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/verify-code" element={<VerifyCodePage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell mode={mode} onToggleMode={toggleMode} />}>
              <Route path="/app" element={<Dashboard />} />
              <Route path="/app/profile" element={<Profile />} />
              <Route path="/app/trip-requests" element={<TripRequests />} />
              <Route path="/app/bookings" element={<Bookings />} />
              <Route path="/app/payments" element={<Payments />} />

              <Route element={<ProtectedRoute adminOnly />}>
                <Route path="/app/admin/trips" element={<TripsAdmin />} />
                <Route path="/app/admin/lodgings" element={<EntityAdmin kind="lodgings" />} />
                <Route path="/app/admin/transit-providers" element={<EntityAdmin kind="transit" />} />
                <Route path="/app/admin/travel-paths" element={<EntityAdmin kind="paths" />} />
                <Route path="/app/admin/operations" element={<OperationsAdmin />} />
              </Route>
            </Route>
          </Route>

          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/signup" element={<Navigate to="/register" replace />} />
          <Route path="/forgot" element={<Navigate to="/forgot-password" replace />} />
          <Route path="/dashboard/*" element={<Navigate to="/app" replace />} />
          <Route path="/my-bookings" element={<Navigate to="/app/bookings" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ThemeProvider>
  );
}
