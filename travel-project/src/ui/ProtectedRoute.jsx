import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Alert, Box, Button } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";
import LoadingView from "./LoadingView";

export default function ProtectedRoute({ adminOnly = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingView label="جارٍ التحقق من الجلسة…" minHeight="100vh" />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (adminOnly && !isAdmin) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert
          severity="warning"
          action={<Button href="/app">العودة</Button>}
        >
          هذه الصفحة مخصصة للمشرف في الواجهة. يجب أيضاً فرض الصلاحية في Laravel قبل الإنتاج.
        </Alert>
      </Box>
    );
  }
  return <Outlet />;
}
