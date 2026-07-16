// src/hooks/useWebSocket.js
import { useEffect, useRef, useState } from 'react';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// ✅ الإصلاح الأساسي: broadcaster: 'pusher' في Laravel Echo يتطلب أن يكون
// Pusher متوفرًا كمتغيّر عام window.Pusher (أو تمريره عبر خيار client)، وإلا
// يرمي Echo خطأ فوراً عند الإنشاء: يفشل UserHome بالكامل لأي مستخدم مسجّل دخوله
// لأن useWebSocket يُستدعى مباشرة داخل UserHome.jsx بدون try/catch حوله.
if (typeof window !== 'undefined' && !window.Pusher) {
  window.Pusher = Pusher;
}

export const useWebSocket = (userId, role) => {
  const [echo, setEcho] = useState(null);
  const isConnected = useRef(false);

  useEffect(() => {
    if (!userId) return;

    let echoInstance;
    try {
      echoInstance = new Echo({
        broadcaster: 'pusher',
        key: import.meta.env.VITE_PUSHER_APP_KEY || 'local',
        cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER || 'mt1',
        wsHost: import.meta.env.VITE_PUSHER_HOST || 'ws-xxx.pusher.com',
        wsPort: 80,
        forceTLS: true,
        disableStats: true,
      });
      setEcho(echoInstance);
      isConnected.current = true;
    } catch (err) {
      // ✅ لا نريد أن يوقف فشل الاتصال اللحظي (WebSocket) عمل باقي الصفحة
      console.error('تعذر الاتصال بخدمة التحديث اللحظي (WebSocket):', err);
    }

    return () => {
      if (echoInstance) {
        echoInstance.disconnect();
        isConnected.current = false;
      }
    };
  }, [userId]);

  const listenTo = (channelName, eventName, callback) => {
    if (!echo || !isConnected.current) {
      console.warn('WebSocket غير متصل');
      return () => {};
    }

    const channel = echo.channel(channelName);
    channel.listen(eventName, (data) => {
      callback(data);
    });

    return () => {
      channel.stopListening(eventName);
    };
  };

  const listenToPrivate = (channelName, eventName, callback) => {
    if (!echo || !isConnected.current) return () => {};
    const channel = echo.private(channelName);
    channel.listen(eventName, callback);
    return () => {
      channel.stopListening(eventName);
    };
  };

  return { echo, isConnected: isConnected.current, listenTo, listenToPrivate };
};
