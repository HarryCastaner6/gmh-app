import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

/**
 * Non-blocking content scanner that runs AI moderation in the background.
 * Never blocks user actions — fires and forgets.
 */
export function useContentScanner() {
  const { user } = useAuth();

  const scanContent = useCallback(
    (contentType: string, contentText: string, contentId?: string) => {
      if (!user || !contentText || contentText.trim().length < 20) return;

      // Fire and forget — never block user actions
      supabase.functions
        .invoke('scan-content', {
          body: {
            userId: user.id,
            contentType,
            contentText: contentText.trim(),
            contentId,
          },
        })
        .catch((err) => {
          // Silent fail — scanning should never impact UX
          console.debug('Content scan skipped:', err?.message);
        });
    },
    [user]
  );

  return { scanContent };
}
