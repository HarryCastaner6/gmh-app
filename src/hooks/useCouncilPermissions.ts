import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface CouncilPermissions {
  isCouncilMember: boolean;
  canApproveMembers: boolean;
  canRemoveMembers: boolean;
  canPinPosts: boolean;
  canModerateContent: boolean;
  canSendAnnouncements: boolean;
  canViewAnalytics: boolean;
  canManageEvents: boolean;
  canManageSettings: boolean;
}

const defaultPermissions: CouncilPermissions = {
  isCouncilMember: false,
  canApproveMembers: false,
  canRemoveMembers: false,
  canPinPosts: false,
  canModerateContent: false,
  canSendAnnouncements: false,
  canViewAnalytics: false,
  canManageEvents: false,
  canManageSettings: false,
};

export function useCouncilPermissions(circleId: string | undefined) {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<CouncilPermissions>(defaultPermissions);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!circleId || !user?.id) {
      setPermissions(defaultPermissions);
      setLoading(false);
      return;
    }

    const fetchPermissions = async () => {
      try {
        const { data, error } = await supabase
          .from('circle_council_permissions')
          .select('*')
          .eq('circle_id', circleId)
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) {
          console.error('Error fetching council permissions:', error);
          setPermissions(defaultPermissions);
} else if (data) {
          setPermissions({
            isCouncilMember: true,
            canApproveMembers: data.can_approve_members || false,
            canRemoveMembers: data.can_remove_members || false,
            canPinPosts: data.can_pin_posts || false,
            canModerateContent: data.can_moderate_content || false,
            canSendAnnouncements: data.can_send_announcements || false,
            canViewAnalytics: data.can_view_analytics || false,
            canManageEvents: data.can_manage_events || false,
            canManageSettings: data.can_manage_settings || false,
          });
        } else {
          setPermissions(defaultPermissions);
        }
      } catch (error) {
        console.error('Error in fetchPermissions:', error);
        setPermissions(defaultPermissions);
      } finally {
        setLoading(false);
      }
    };

    fetchPermissions();
  }, [circleId, user?.id]);

  return { ...permissions, loading };
}
