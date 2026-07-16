// src/hooks/useBookings.jsx
import { useState, useCallback } from "react";
import bookingService from "../services/bookingService";

const useBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAllBookings = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await bookingService.getAllBookings(filters);
      setBookings(Array.isArray(data) ? data : data.data || []);
      return data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "فشل تحميل الحجوزات";
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTripBookings = useCallback(async (tripId, filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await bookingService.getTripBookings(tripId, filters);
      setBookings(Array.isArray(data) ? data : data.data || []);
      return data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "فشل تحميل حجوزات الرحلة";
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchBookingById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const data = await bookingService.getBookingById(id);
      return data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "فشل تحميل الحجز";
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createBooking = useCallback(async (bookingData) => {
    try {
      const newBooking = await bookingService.createBooking(bookingData);
      setBookings((prev) => [newBooking, ...prev]);
      return newBooking;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "فشل إنشاء الحجز";
      setError(errorMsg);
      throw err;
    }
  }, []);

  const updateBooking = useCallback(async (id, bookingData) => {
    try {
      const updatedBooking = await bookingService.updateBooking(id, bookingData);
      setBookings((prev) =>
        prev.map((booking) => (booking.id === id ? updatedBooking : booking))
      );
      return updatedBooking;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "فشل تحديث الحجز";
      setError(errorMsg);
      throw err;
    }
  }, []);

  const deleteBooking = useCallback(async (id) => {
    try {
      await bookingService.deleteBooking(id);
      setBookings((prev) => prev.filter((booking) => booking.id !== id));
    } catch (err) {
      const errorMsg = err.response?.data?.message || "فشل حذف الحجز";
      setError(errorMsg);
      throw err;
    }
  }, []);

  const updateBookingStatus = useCallback(async (id, status) => {
    try {
      const updatedBooking = await bookingService.updateBookingStatus(id, status);
      setBookings((prev) =>
        prev.map((booking) => (booking.id === id ? updatedBooking : booking))
      );
      return updatedBooking;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "فشل تحديث حالة الحجز";
      setError(errorMsg);
      throw err;
    }
  }, []);

  const searchBookings = useCallback(async (query, filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await bookingService.searchBookings(query, filters);
      setBookings(Array.isArray(data) ? data : data.data || []);
      return data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "فشل البحث عن الحجوزات";
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // دالة جديدة لتحديث حالة طلب الرحلة (الخوارزميات)
  const updateTripRequestStatus = useCallback(async (requestId, status, rejectReason = null) => {
    try {
      const updated = await bookingService.updateTripRequestStatus(requestId, status, rejectReason);
      return updated;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "فشل تحديث حالة طلب الرحلة";
      setError(errorMsg);
      throw err;
    }
  }, []);

  return {
    bookings,
    loading,
    error,
    fetchAllBookings,
    fetchTripBookings,
    fetchBookingById,
    createBooking,
    updateBooking,
    deleteBooking,
    updateBookingStatus,
    searchBookings,
    updateTripRequestStatus, // تم التصدير
  };
};

export default useBookings;