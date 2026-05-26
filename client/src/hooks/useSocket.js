import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

const SOCKET_URL = 'http://localhost:5000';

export function useSocket() {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user?.token) return;

    // Create socket connection with auth
    const socket = io(SOCKET_URL, {
      auth: { token: user.token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('🔌 Socket connected:', socket.id);
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
    });

    // Budget warning (80% spent)
    socket.on('budget:warning', (data) => {
      addNotification({
        type: 'warning',
        title: '⚠️ Budget Warning',
        message: data.message,
        duration: 8000,
      });
    });

    // Budget exceeded (100%+)
    socket.on('budget:exceeded', (data) => {
      addNotification({
        type: 'danger',
        title: '🚨 Budget Exceeded!',
        message: data.message,
        duration: 10000,
      });
    });

    // Real-time transaction sync
    socket.on('transaction:created', (transaction) => {
      // This event is mainly for multi-tab sync
      console.log('New transaction synced:', transaction._id);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user?.token, addNotification]);

  return socketRef.current;
}

export default useSocket;
