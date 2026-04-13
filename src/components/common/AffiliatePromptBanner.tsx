import { useState } from 'react';
import { AffiliatePrompt } from '../affiliate/AffiliatePrompt';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useAuth } from '@/hooks/useAuth';

export function AffiliatePromptBanner() {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const [dismissed, setDismissed] = useState(false);

  // Don't show if user is not logged in, is already an affiliate, or has dismissed
  if (!user || profile?.is_pap_affiliate || dismissed) {
    return null;
  }

  // Only show to users who have been on the platform for a bit (have completed profile)
  if (!profile?.full_name) {
    return null;
  }

  return (
    <div className="px-4 py-2">
      <AffiliatePrompt 
        variant="banner" 
        onDismiss={() => setDismissed(true)} 
      />
    </div>
  );
}