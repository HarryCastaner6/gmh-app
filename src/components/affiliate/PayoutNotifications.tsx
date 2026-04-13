import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Bell, CheckCircle, Clock, XCircle, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { format } from 'date-fns';

interface PayoutNotification {
  id: string;
  notification_type: string;
  sent_at: string;
  email_sent: boolean;
  dashboard_shown: boolean;
  notification_data: {
    amount_cents: number;
    payout_method: string;
    status: string;
  };
}

export function PayoutNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<PayoutNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      fetchNotifications();
      
      // Subscribe to real-time updates
      const subscription = supabase
        .channel('payout_notifications')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'payout_notifications',
            filter: `affiliate_user_id=eq.${user.id}`,
          },
          (payload) => {
            setNotifications((prev) => [payload.new as any, ...prev]);
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  const fetchNotifications = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('payout_notifications' as any)
        .select('*')
        .eq('affiliate_user_id', user.id)
        .order('sent_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setNotifications(data as any || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'payout_completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'payout_failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'payout_processing':
        return <Clock className="w-4 h-4 text-orange-500" />;
      default:
        return <Bell className="w-4 h-4 text-blue-500" />;
    }
  };

  const getNotificationMessage = (notification: PayoutNotification) => {
    const amount = (notification.notification_data.amount_cents / 100).toFixed(2);
    const method = notification.notification_data.payout_method.replace('_', ' ');

    switch (notification.notification_type) {
      case 'payout_completed':
        return `Payout of $${amount} via ${method} has been completed successfully!`;
      case 'payout_failed':
        return `Payout of $${amount} via ${method} has failed. Please contact support.`;
      case 'payout_processing':
        return `Your payout of $${amount} via ${method} is being processed.`;
      case 'payout_requested':
        return `Payout request of $${amount} via ${method} has been submitted.`;
      default:
        return `Payout notification: $${amount}`;
    }
  };

  const getNotificationVariant = (type: string) => {
    switch (type) {
      case 'payout_completed':
        return 'default';
      case 'payout_failed':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  if (loading) {
    return null;
  }

  if (notifications.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Recent Payout Updates
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {notifications.map((notification) => (
          <Alert
            key={notification.id}
            variant={getNotificationVariant(notification.notification_type) as any}
          >
            <div className="flex items-start gap-3">
              {getNotificationIcon(notification.notification_type)}
              <div className="flex-1">
                <AlertDescription>
                  {getNotificationMessage(notification)}
                </AlertDescription>
                <div className="text-xs text-muted-foreground mt-1">
                  {format(new Date(notification.sent_at), 'MMM d, yyyy h:mm a')}
                </div>
              </div>
              {notification.email_sent && (
                <Badge variant="outline" className="text-xs">
                  Email Sent
                </Badge>
              )}
            </div>
          </Alert>
        ))}
      </CardContent>
    </Card>
  );
}