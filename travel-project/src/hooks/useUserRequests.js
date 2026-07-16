// src/hooks/useUserRequests.js
import { useState, useCallback } from 'react';
import requestService from '../services/requestService';
import toast from 'react-hot-toast';

const useUserRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchRequests = useCallback(async (userId) => {
    setLoading(true);
    try {
      const res = await requestService.getUserRequests(userId);
      setRequests(res.data.data || []);
    } catch (err) {
      toast.error('فشل تحميل الطلبات');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateRequestStatus = async (id, status, rejectReason = null) => {
    try {
      await requestService.updateRequestStatus(id, status, rejectReason);
      toast.success(`تم ${status === 'approved' ? 'قبول' : 'رفض'} الطلب`);
      if (selectedUser) await fetchRequests(selectedUser.id);
    } catch (err) {
      toast.error('فشل تحديث الحالة');
      throw err;
    }
  };

  const deleteRequest = async (id) => {
    try {
      await requestService.deleteRequest(id);
      toast.success('تم حذف الطلب');
      if (selectedUser) await fetchRequests(selectedUser.id);
    } catch (err) {
      toast.error('فشل الحذف');
    }
  };

  return {
    requests,
    loading,
    selectedUser,
    setSelectedUser,
    fetchRequests,
    updateRequestStatus,
    deleteRequest,
  };
};

export default useUserRequests;