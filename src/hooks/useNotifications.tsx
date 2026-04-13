import { useState } from 'react';

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  data: Record<string, any>;
  is_read: boolean;
  created_at: string;
}

export function useNotifications() {
  const [notifications] = useState<Notification[]>([]);
  const unreadCount = 0;

  return {
    notifications,
    unreadCount,
    loading: false,
    markAsRead: async () => {},
    markAllAsRead: async () => {},
    refetch: () => {},
  };
}
