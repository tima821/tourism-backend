// src/hooks/useTravelPaths.js
import { useState, useEffect, useCallback } from 'react';
import travelPathService from '../services/travelPathService';
import toast from 'react-hot-toast';

const useTravelPaths = () => {
  const [paths, setPaths] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [filters, setFilters] = useState({ search: '' });

  const fetchPaths = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { ...filters, page: pagination.page, limit: pagination.limit };
      const response = await travelPathService.getAll(params);
      // توقع response يكون { data: [], pagination: {} } أو مصفوفة مباشرة
      let data = [];
      let meta = {};
      if (Array.isArray(response)) {
        data = response;
      } else if (response.data) {
        data = Array.isArray(response.data) ? response.data : response.data.data || [];
        meta = response.data.pagination || response.pagination || {};
      } else {
        data = [];
      }
      setPaths(data);
      setPagination({
        page: meta.page || 1,
        limit: meta.limit || 10,
        total: meta.total || data.length,
        pages: meta.pages || Math.ceil(data.length / (meta.limit || 10)),
      });
    } catch (err) {
      setError(err.message || 'فشل تحميل المسارات');
      toast.error('فشل تحميل المسارات');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchPaths();
  }, [fetchPaths]);

  const createPath = async (data) => {
    try {
      const newPath = await travelPathService.create(data);
      toast.success('تم إنشاء المسار بنجاح');
      await fetchPaths(); // تحديث القائمة
      return newPath;
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل إنشاء المسار');
      throw err;
    }
  };

  const updatePath = async (id, data) => {
    try {
      const updated = await travelPathService.update(id, data);
      toast.success('تم تحديث المسار');
      await fetchPaths();
      return updated;
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل تحديث المسار');
      throw err;
    }
  };

  const deletePath = async (id) => {
    try {
      await travelPathService.delete(id);
      toast.success('تم حذف المسار');
      await fetchPaths();
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل حذف المسار');
      throw err;
    }
  };

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const changePage = (page) => setPagination(prev => ({ ...prev, page }));
  const resetFilters = () => setFilters({ search: '' });

  return {
    paths,
    loading,
    error,
    pagination,
    filters,
    fetchPaths,
    createPath,
    updatePath,
    deletePath,
    updateFilters,
    changePage,
    resetFilters,
  };
};

export default useTravelPaths;