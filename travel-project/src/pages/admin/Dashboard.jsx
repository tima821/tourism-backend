// src/pages/admin/Dashboard.jsx
import { useState, useEffect } from 'react';
import { Box, Typography, Grid, useTheme } from '@mui/material';
import toast from 'react-hot-toast';
import DashboardIcon from '@mui/icons-material/Dashboard';
import StatsCards from '../../components/dashboard/StatsCards';
import RecentTrips from '../../components/dashboard/RecentTrips';
import PendingRequests from '../../components/dashboard/PendingRequests';
import NotificationsPanel from '../../components/dashboard/NotificationsPanel';
import CompanyWarnings from '../../components/dashboard/CompanyWarnings';
import DeleteConfirmModal from '../../components/dashboard/DeleteConfirmModal';
import useTrips from '../../hooks/useTrips';
import useHotels from '../../hooks/useHotels';
import useTransports from '../../hooks/useTransports';
import requestService from '../../services/requestService';

const Dashboard = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  // كل من هذه الـ hooks يجلب بياناته تلقائيًا عند التحميل (useEffect داخلي)
  const { trips } = useTrips();
  const { hotels } = useHotels();
  const { transports } = useTransports();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTrips: 0,
    activeTrips: 0,
    pendingRequests: 0,
    totalBookings: 0,
    companiesCount: 0,
    warningsCount: 0,
  });
  const [warnings, setWarnings] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchPendingRequests = async () => {
    try {
      const requestsRes = await requestService.getAllRequests({ status: 'pending' });
      setRequests(requestsRes.data.data || []);
    } catch (error) {
      console.error('فشل تحميل الطلبات', error);
      toast.error('فشل تحميل بعض البيانات');
    }
  };

  useEffect(() => {
    fetchPendingRequests();
    // محاكاة الإنذارات - يمكن استبدالها بنداء API حقيقي عند توفره في الباك
    setWarnings([
      { id: 1, name: 'شركة النقل السريع', type: 'نقل', warning_count: 2, last_warning_date: '2025-06-10' },
      { id: 2, name: 'فندق الأهرام', type: 'فندق', warning_count: 3, last_warning_date: '2025-06-05' },
    ]);
  }, []);

  // ✅ الإصلاح الأساسي: الكود القديم كان يحسب الإحصائيات مباشرة بعد استدعاء
  // fetchTrips/fetchHotels/fetchTransports داخل نفس الدالة، لكن trips/hotels/transports
  // في تلك اللحظة كانت لا تزال تحمل القيم القديمة (stale closure) لأن تحديث الـ state
  // في React غير متزامن. الحل: إعادة حساب الإحصائيات تلقائيًا كلما تغيّرت البيانات الفعلية.
  useEffect(() => {
    const totalTrips = trips.length;
    const activeTrips = trips.filter((t) => t.status === 'confirmed' || t.status === 'pending').length;
    const totalBookings = trips.reduce((sum, t) => sum + (t.participants_count || 0), 0);
    const companiesCount = transports.length + hotels.length;

    setStats((prev) => ({
      ...prev,
      totalTrips,
      activeTrips,
      totalBookings,
      companiesCount,
      pendingRequests: requests.length,
      warningsCount: warnings.filter((w) => w.warning_count >= 3).length,
    }));
    setLoading(false);
  }, [trips, hotels, transports, requests, warnings]);

  const handleDeleteCompany = (companyId) => {
    setDeleteTarget(companyId);
  };

  const confirmDeleteCompany = async () => {
    try {
      // افترض وجود endpoint لحذف الشركة عند توفره في الباك
      // await api.delete(`/admin/companies/${deleteTarget}`);
      toast.success('تم حذف حساب الشركة نهائياً');
      setWarnings((prev) => prev.filter((c) => c.id !== deleteTarget));
      setDeleteTarget(null);
    } catch (error) {
      toast.error('فشل حذف الحساب');
    }
  };

  const handleApprove = async (id) => {
    try {
      await requestService.updateRequestStatus(id, 'approved');
      toast.success(`تم قبول الطلب رقم ${id}`);
      fetchPendingRequests();
    } catch (error) {
      toast.error('فشل قبول الطلب');
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('الرجاء إدخال سبب الرفض:');
    if (reason !== null) {
      try {
        await requestService.updateRequestStatus(id, 'rejected', reason);
        toast.success(`تم رفض الطلب رقم ${id}`);
        fetchPendingRequests();
      } catch (error) {
        toast.error('فشل رفض الطلب');
      }
    }
  };

  return (
    <Box sx={{ width: '100%', maxWidth: '100%', py: 4, px: 3, direction: 'rtl' }}>
      <Box
        sx={{
          mb: 5,
          pb: 2,
          borderBottom: `2px solid ${mode === 'dark' ? '#132f4c' : '#e0e0e0'}`,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <DashboardIcon
          sx={{
            fontSize: 40,
            color: 'primary.main',
            bgcolor: mode === 'dark' ? 'rgba(0,229,255,0.1)' : 'rgba(25,118,210,0.1)',
            p: 1,
            borderRadius: 2,
          }}
        />
        <Box>
          <Typography
            variant="h4"
            fontWeight="bold"
            sx={{ fontFamily: 'Cairo', color: mode === 'dark' ? '#fff' : '#111', letterSpacing: '-0.5px' }}
          >
            لوحة التحكم
          </Typography>
          <Typography variant="body2" sx={{ fontFamily: 'Cairo', color: 'text.secondary', mt: 0.5 }}>
            مرحباً بك في لوحة إدارة الرحلات السياحية
          </Typography>
        </Box>
      </Box>

      <StatsCards stats={stats} />

      <Grid container spacing={3} sx={{ mb: 4, width: '100%', maxWidth: '100%' }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <RecentTrips />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <NotificationsPanel
            notifications={requests.map((req) => ({
              id: req.id,
              message: `طلب رحلة من ${req.user_name || 'مستخدم'} - ${req.destination || ''}`,
              time: new Date(req.created_at).toLocaleString(),
              read: false,
              pending: req.request_status === 'pending',
            }))}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ width: '100%', maxWidth: '100%' }}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <PendingRequests onApprove={handleApprove} onReject={handleReject} />
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          <CompanyWarnings warnings={warnings} onDeleteCompany={handleDeleteCompany} />
        </Grid>
      </Grid>

      <DeleteConfirmModal
        open={!!deleteTarget}
        title="حذف حساب شركة"
        message="هل أنت متأكد من حذف هذا الحساب نهائياً؟ هذا الإجراء لا يمكن التراجع عنه، ويمثل الإنذار الرابع."
        onConfirm={confirmDeleteCompany}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default Dashboard;
