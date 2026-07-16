import { useState, useEffect, useCallback } from 'react';
import transportService from '../services/transportService';
import toast from 'react-hot-toast';

const useTransports = () => {
  const [transports, setTransports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ search: '', status: 'all', location: '' });
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });

  // ✅ تم تحويلها إلى useCallback وتصديرها حتى تستطيع صفحات أخرى (مثل Dashboard)
  // استدعاءها يدويًا: كانت غير مُصدَّرة سابقًا فكان استدعاؤها من Dashboard.jsx
  // يسبب "fetchTransports is not a function"
  const fetchTransports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { ...filters, page: pagination.page, limit: pagination.limit };

      // ⚠️ transportService.getAllTransports يُرجع استجابة axios الكاملة (وليس response.data)
      // لذلك resTrans.data هو جسم الرد الفعلي من الباك (وليس resTrans نفسه)
      const resTrans = await transportService.getAllTransports(params);
      const payload = resTrans?.data ?? {};
      const list = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload)
        ? payload
        : [];
      setTransports(list);
      if (payload.pagination) {
        setPagination((prev) => ({ ...prev, ...payload.pagination }));
      }
    } catch (err) {
      console.error('❌ fetch error:', err);
      setError(err.message);
      toast.error('فشل تحميل البيانات');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, pagination.page, pagination.limit]);

  // جلب البيانات فور التحميل (نفس السلوك الأصلي: مرة واحدة عند التحميل)
  useEffect(() => {
    fetchTransports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ بدل window.location.reload() (كانت تُعيد تحميل الصفحة بالكامل) أصبحنا نستخدم
  // إعادة الجلب فقط (fetchTransports) لتحديث القائمة بدون فقدان حالة الواجهة
  const createTransport = async (data) => {
    try {
      await transportService.createTransport(data);
      toast.success('تمت الإضافة');
      await fetchTransports();
    } catch {
      toast.error('فشل الإضافة');
    }
  };
  const updateTransport = async (id, data) => {
    try {
      await transportService.updateTransport(id, data);
      toast.success('تم التحديث');
      await fetchTransports();
    } catch {
      toast.error('فشل التحديث');
    }
  };
  const deleteTransport = async (id) => {
    try {
      await transportService.deleteTransport(id);
      toast.success('تم الحذف');
      await fetchTransports();
    } catch {
      toast.error('فشل الحذف');
    }
  };
  const updateFilters = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };
  const changePage = (page) => setPagination((prev) => ({ ...prev, page }));
  const resetFilters = () => {
    setFilters({ search: '', status: 'all', location: '' });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  return {
    transports,
    loading,
    error,
    filters,
    pagination,
    fetchTransports, // ✅ الآن مُصدَّرة
    createTransport,
    updateTransport,
    deleteTransport,
    updateFilters,
    changePage,
    resetFilters,
  };
};

export default useTransports;
