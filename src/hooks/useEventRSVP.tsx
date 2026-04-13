import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface EventRSVP {
  id: string;
  event_id: string;
  user_id: string | null;
  email: string;
  full_name: string;
  phone: string | null;
  additional_info: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CreateRSVPData {
  event_id: string;
  email: string;
  full_name: string;
  phone?: string;
  additional_info?: string;
  webhookUrl?: string;
}

export const useEventRSVP = () => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const createRSVP = async (data: CreateRSVPData): Promise<boolean> => {
    try {
      setLoading(true);
      
      // If user is not logged in, create an account first
      if (!user) {
        // Generate a temporary password
        const tempPassword = `temp${Math.random().toString(36).substr(2, 9)}!`;
        
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: data.email,
          password: tempPassword,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              full_name: data.full_name
            }
          }
        });

        // Auto-confirm to avoid email verification requirement
        try {
          await supabase.rpc('confirm_user_email', { user_email: data.email });
        } catch (e) {
          // non-critical
        }

        if (authError) {
          if (authError.message?.toLowerCase().includes('already registered')) {
            // Proceed without forcing login; allow RSVP with existing email
          } else {
            throw authError;
          }
        }

        // Create profile for the new user
        if (authData.user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .insert([{
              id: authData.user.id,
              email: data.email,
              full_name: data.full_name,
              phone: data.phone || null,
            }]);

          if (profileError) {
            console.error('Error creating profile:', profileError);
          }
        }

        toast.success('Account created! You can sign in anytime using your email.');
      }
      
      const rsvpData = {
        ...data,
        user_id: user?.id || null,
        status: 'confirmed',
      };

      // Use Edge Function to register RSVP with service role (bypasses RLS safely)
      const { data: rsvpResp, error } = await supabase.functions.invoke('register-rsvp', {
        body: rsvpData,
      });

      if (error || !rsvpResp?.success) {
        throw error || new Error('RSVP failed');
      }

      // Send RSVP data to GoHighLevel via Edge Function (avoids browser CORS)
      try {
        const webhookUrl = data.webhookUrl || 'https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/6bb8cfec-4daf-4fab-949b-c0a7fc68f660';
        
        await supabase.functions.invoke('forward-webhook', {
          body: {
            url: webhookUrl,
            payload: {
              type: 'rsvp_signup',
              timestamp: new Date().toISOString(),
              name: data.full_name,
              email: data.email,
              phone: data.phone || null,
              event_id: data.event_id,
              source: 'Get Myself Help Platform',
              additional_info: data.additional_info || null
            }
          }
        });
      } catch (webhookError) {
        console.error('Webhook notification failed:', webhookError);
        // Don't fail the RSVP if webhook fails
      }

      toast.success('RSVP successful! We\'ll send you event details soon.');
      return true;
    } catch (error) {
      console.error('Error creating RSVP:', error);
      toast.error('Failed to RSVP. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const checkRSVP = async (eventId: string, email: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('event_rsvps')
        .select('id')
        .eq('event_id', eventId)
        .eq('email', email)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking RSVP:', error);
        return false;
      }

      return !!data;
    } catch (error) {
      console.error('Error checking RSVP:', error);
      return false;
    }
  };

  const getRSVPsForEvent = async (eventId: string): Promise<EventRSVP[]> => {
    try {
      const { data, error } = await supabase
        .from('event_rsvps')
        .select('*')
        .eq('event_id', eventId)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching RSVPs:', error);
      return [];
    }
  };

  const getAllRSVPs = async (): Promise<EventRSVP[]> => {
    try {
      // Use admin-only RPC to fetch all RSVPs bypassing RLS safely
      const { data, error } = await supabase.rpc('admin_get_all_event_rsvps');

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching all RSVPs:', error);
      return [];
    }
  };

  return {
    createRSVP,
    checkRSVP,
    getRSVPsForEvent,
    getAllRSVPs,
    loading,
  };
};