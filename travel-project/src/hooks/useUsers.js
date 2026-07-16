// src/hooks/useUsers.js
import { useState, useEffect, useCallback } from 'react';
import requestService from '../services/requestService';
import toast from 'react-hot-toast';

const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await requestService.getAllUsers({ role: 'user' });
      setUsers(res.data.data || []);
    } catch (err) {
      setError(err.message);
      toast.error('فشل تحميل المستخدمين');
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await requestService.toggleUserStatus(userId, newStatus);
      toast.success(`تم ${newStatus === 'active' ? 'تفعيل' : 'تعطيل'} المستخدم`);
      await fetchUsers();
    } catch (err) {
      toast.error('فشل تغيير الحالة');
      throw err;
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return { users, loading, error, toggleUserStatus, fetchUsers };
};

export default useUsers;