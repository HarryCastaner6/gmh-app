import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface WebsiteSubscriptionState {
  hasAccess: boolean;
  loading: boolean;
  error: string | null;
  subscriptionEnd: string | null;
  reason: string | null;
}

export function useWebsiteSubscription() {
  const { user } = useAuth();
  const [state, setState] = useState<WebsiteSubscriptionState>({
    hasAccess: false,
    loading: true,
    error: null,
    subscriptionEnd: null,
    reason: null,
  });

  const checkSubscription = useCallback(async () => {
    if (!user) {
      setState({
        hasAccess: false,
        loading: false,
        error: null,
        subscriptionEnd: null,
        reason: "Not authenticated",
      });
      return;
    }

    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const { data, error } = await supabase.functions.invoke("check-website-subscription");

      if (error) {
        throw new Error(error.message);
      }

      setState({
        hasAccess: data?.hasAccess ?? false,
        loading: false,
        error: null,
        subscriptionEnd: data?.subscriptionEnd ?? null,
        reason: data?.reason ?? null,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to check subscription";
      console.error("Error checking website subscription:", errorMessage);
      setState({
        hasAccess: false,
        loading: false,
        error: errorMessage,
        subscriptionEnd: null,
        reason: null,
      });
    }
  }, [user]);

  useEffect(() => {
    checkSubscription();
  }, [checkSubscription]);

  const startCheckout = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("create-website-checkout");
      
      if (error) {
        throw new Error(error.message);
      }

      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to start checkout";
      console.error("Error starting checkout:", errorMessage);
      throw err;
    }
  };

  return {
    ...state,
    refetch: checkSubscription,
    startCheckout,
  };
}
