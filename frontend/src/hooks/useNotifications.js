import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { notificationsApi } from '@/api/notifications.api';
import { useAuthStore } from '@/store/auth.store';
import { connectSocket, disconnectSocket, getSocket } from '@/lib/socket';

export function useNotifications() {
  const user = useAuthStore((s) => s.user);
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.getAll().then((r) => r.data),
    staleTime: 30_000,
    enabled: !!user,
  });

  // Real-time: connect once per company session, push new alerts into the cache
  useEffect(() => {
    if (!user?.company_id) return;
    const companyId = user.company_id?._id ?? user.company_id;
    connectSocket(companyId);
    const socket = getSocket();

    const onNotification = (notif) => {
      qc.setQueryData(['notifications'], (prev) => Array.isArray(prev) ? [notif, ...prev] : [notif]);
      toast(notif.title, { icon: notif.type === 'low_stock' ? '⚠️' : '🔔' });
    };

    socket.on('notification', onNotification);
    return () => {
      socket.off('notification', onNotification);
      disconnectSocket();
    };
  }, [user?.company_id, qc]);

  return query;
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useMarkOneRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markOneRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
}
