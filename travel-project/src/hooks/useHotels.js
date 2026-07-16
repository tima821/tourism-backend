// src/hooks/useHotels.js
import { useState, useEffect, useCallback } from 'react';
import hotelService from '../services/hotelService';
import toast from 'react-hot-toast';

const useHotels = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ search: '', status: 'all', city: '' });
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });

  const fetchHotels = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { ...filters, page: pagination.page, limit: pagination.limit };
      const response = await hotelService.getAllHotels(params);
      setHotels(response.data || []);
      if (response.pagination) setPagination(response.pagination);
    } catch (err) {
      setError(err.message || 'حدث خطأ في جلب الفنادق');
      toast.error('فشل في تحميل الفنادق');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  const createHotel = async (hotelData) => {
    setLoading(true);
    try {
      await hotelService.createHotel(hotelData);
      toast.success('تم إنشاء الفندق بنجاح');
      await fetchHotels();
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل في إنشاء الفندق');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateHotel = async (id, hotelData) => {
    setLoading(true);
    try {
      await hotelService.updateHotel(id, hotelData);
      toast.success('تم تحديث الفندق بنجاح');
      await fetchHotels();
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل في تحديث الفندق');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // لا يوجد مسار مخصص لتبديل الحالة في الباك؛ التحديث يتطلب إرسال كل حقول
  // الفندق مجدداً (hotel_name, hotel_account, location, user_id) مع hotel_status المعكوسة فقط
  const toggleStatus = async (hotel) => {
    try {
      const newStatus = hotel.hotel_status === 'active' ? 'inactive' : 'active';
      await hotelService.updateHotel(hotel.id, { ...hotel, hotel_status: newStatus });
      toast.success('تم تغيير حالة الفندق');
      await fetchHotels();
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل في تغيير الحالة');
      throw err;
    }
  };

  const deleteHotel = async (id) => {
    try {
      await hotelService.deleteHotel(id);
      toast.success('تم حذف الفندق بنجاح');
      await fetchHotels();
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل في حذف الفندق');
      throw err;
    }
  };

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const changePage = (page) => setPagination(prev => ({ ...prev, page }));
  const resetFilters = () => {
    setFilters({ search: '', status: 'all', city: '' });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  return {
    hotels, loading, error, filters, pagination,
    fetchHotels, createHotel, updateHotel, toggleStatus, deleteHotel,
    updateFilters, changePage, resetFilters
  };
};

export default useHotels;