import { AlertTriangle, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";

interface PaymentStatusBannerProps {
  status: 'past_due' | 'cancelled' | 'pending';
  circleName?: string;
}

export function PaymentStatusBanner({ status, circleName }: PaymentStatusBannerProps) {
  const [loading, setLoading] = useState(false);

  const handleManageSubscription = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Please log in to manage your subscription");
        return;
      }

      const { data, error } = await supabase.functions.invoke('circle-customer-portal', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;
      
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error opening customer portal:', error);
      toast.error("Failed to open billing portal");
    } finally {
      setLoading(false);
    }
  };

  if (status === 'past_due') {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0" />
          <div>
            <p className="font-medium text-amber-800">Payment Past Due</p>
            <p className="text-sm text-amber-700">
              Your payment for {circleName || 'this circle'} is past due. Please update your payment method to maintain access.
            </p>
          </div>
        </div>
        <Button 
          onClick={handleManageSubscription} 
          variant="outline" 
          size="sm"
          disabled={loading}
          className="flex-shrink-0 border-amber-300 text-amber-800 hover:bg-amber-100"
        >
          <CreditCard className="h-4 w-4 mr-2" />
          {loading ? 'Loading...' : 'Update Payment'}
        </Button>
      </div>
    );
  }

  if (status === 'cancelled') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0" />
          <div>
            <p className="font-medium text-red-800">Subscription Cancelled</p>
            <p className="text-sm text-red-700">
              Your subscription to {circleName || 'this circle'} has been cancelled. Resubscribe to regain access.
            </p>
          </div>
        </div>
        <Button 
          onClick={handleManageSubscription} 
          variant="outline" 
          size="sm"
          disabled={loading}
          className="flex-shrink-0 border-red-300 text-red-800 hover:bg-red-100"
        >
          <CreditCard className="h-4 w-4 mr-2" />
          {loading ? 'Loading...' : 'Resubscribe'}
        </Button>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 flex items-center gap-3">
        <div className="h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin flex-shrink-0" />
        <div>
          <p className="font-medium text-blue-800">Payment Processing</p>
          <p className="text-sm text-blue-700">
            Your payment is being processed. This page will update once confirmed.
          </p>
        </div>
      </div>
    );
  }

  return null;
}
