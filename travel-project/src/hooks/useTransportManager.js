import { useState, useEffect, useCallback } from 'react';
import transportManagerService from '../services/transportManagerService';
import toast from 'react-hot-toast';

const useTransportManager = () => {
  const [notifications, setNotifications] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await transportManagerService.getNotifications();
      setNotifications(res.data.data || []);
    } catch (err) {
      setError(err.message);
      toast.error('فشل تحميل الإشعارات');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchBookings = useCallback(async () => {
    try {
      const res = await transportManagerService.getBookings();
      setBookings(res.data.data || []);
    } catch (err) {
      toast.error('فشل تحميل الحجوزات');
    }
  }, []);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await transportManagerService.getProfile();
      setProfile(res.data.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const respondToBooking = async (bookingId, status, rejectReason = null) => {
    try {
      await transportManagerService.respondToBooking(bookingId, status, rejectReason);
      toast.success(`تم ${status === 'accepted' ? 'قبول' : 'رفض'} الحجز`);
      await fetchNotifications();
      await fetchBookings();
    } catch (err) {
      toast.error('فشل تحديث الحجز');
      throw err;
    }
  };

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

export default useTransportManager;