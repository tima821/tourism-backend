// src/hooks/useHotelManager.js
import { useState, useEffect, useCallback } from 'react';
import hotelManagerService from '../services/hotelManagerService';
import toast from 'react-hot-toast';

const useHotelManager = () => {
  const [notifications, setNotifications] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // جلب الإشعارات
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await hotelManagerService.getNotifications();
      setNotifications(res.data.data || []);
    } catch (err) {
      setError(err.message);
      toast.error('فشل تحميل الإشعارات');
    } finally {
      setLoading(false);
    }
  }, []);

  // جلب الحجوزات السابقة
  const fetchBookings = useCallback(async () => {
    try {
      const res = await hotelManagerService.getBookings();
      setBookings(res.data.data || []);
    } catch (err) {
      toast.error('فشل تحميل الحجوزات');
    }
  }, []);

  // جلب ملف الفندق
  const fetchProfile = useCallback(async () => {
    try {
      const res = await hotelManagerService.getProfile();
      setProfile(res.data.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  // الرد على الحجز (قبول/رفض)
  const respondToBooking = async (bookingId, status, rejectReason = null) => {
    try {
      await hotelManagerService.respondToBooking(bookingId, status, rejectReason);
      toast.success(`تم ${status === 'accepted' ? 'قبول' : 'رفض'} الحجز`);
      // تحديث القوائم بعد الرد
      await fetchNotifications();
      await fetchBookings();
    } catch (err) {
      toast.error('فشل تحديث الحجز');
      throw err;
    }
  };

  // تحميل البيانات عند تحميل المكون
  useEffect(() => {
    fetchProfile();
    fetchNotifications();
    fetchBookings();
  }, [fetchNotifications, fetchBookings, fetchProfile]);

  return {
    notifications,
    bookings,
    profile,
    loading,
    error,
    respondToBooking,
    fetchNotifications,
    fetchBookings,
  };
};

export default useHotelManager;