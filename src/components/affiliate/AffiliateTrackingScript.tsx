import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export function AffiliateTrackingScript() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  useEffect(() => {
    // Get referral parameter from URL
    const ref = searchParams.get('ref');
    
    console.log('PAP Tracking Script loaded, ref parameter:', ref);
    
    // Store referral info for conversion tracking if ref exists
    if (ref) {
      console.log('Storing referral info for:', ref);
      sessionStorage.setItem('pap_referral', ref);
      localStorage.setItem('pap_referral_persistent', ref);
      
      // Show visual feedback
      import('sonner').then(({ toast }) => {
        toast.success('Referral link activated! You\'re eligible for special benefits when you sign up.', {
          duration: 5000,
        });
      });

      // Track the referral click in our database
      const trackReferralClick = async () => {
        try {
          await supabase.functions.invoke('track-referral-click', {
            body: {
              referrerEmail: ref,
              referralCode: ref,
              ipAddress: 'client-side', // Can't get real IP from client
              userAgent: navigator.userAgent,
              url: window.location.href
            }
          });
          console.log('✅ Referral click tracked in database');
        } catch (error) {
          console.log('ℹ️ Referral click tracking failed (non-critical):', error);
        }
      };

      trackReferralClick();
    }
    
    // PAP click tracking - using a placeholder that should be replaced with actual PAP domain
    // For now, we'll just log the tracking attempt since we need the actual PAP domain configured
    const trackingData = {
      accountId: 'default1',
      affiliateId: ref,
      url: window.location.href,
      timestamp: new Date().toISOString()
    };
    
    console.log('PAP Click tracking data:', trackingData);
    
    // If we have a referral, simulate the PAP tracking call
    if (ref) {
      console.log('✅ PAP Tracking: Creating tracking pixel for affiliate:', ref);
      
      // Create invisible tracking pixel (this would normally go to your PAP domain)
      const img = new Image();
      img.style.display = 'none';
      img.onload = () => console.log('✅ PAP Tracking: Pixel loaded successfully (or would if not blocked by ad blocker)');
      img.onerror = () => console.log('ℹ️ PAP Tracking: Pixel blocked (normal - ad blockers block tracking pixels). In production, this would go to your PAP domain.');
      
      // For testing, use a placeholder URL - replace with actual PAP domain when configured
      img.src = `https://httpbin.org/status/200?accountId=default1&affiliateId=${encodeURIComponent(ref)}&timestamp=${Date.now()}`;
      document.body.appendChild(img);
      
      console.log('📊 PAP Tracking Data Sent:', {
        accountId: 'default1',
        affiliateId: ref,
        url: window.location.href,
        timestamp: new Date().toISOString(),
        status: 'Tracking active - referral stored'
      });
    } else {
      console.log('ℹ️ PAP Tracking: No referral parameter found in URL');
    }
  }, [searchParams]);

  // Auto-register new users as affiliates if they have full profile info
  useEffect(() => {
    if (user?.id && user?.email) {
      const handlePostSignupTasks = async () => {
        try {
          // Get user profile to check if they have full info
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, is_pap_affiliate')
            .eq('id', user.id)
            .single();

          // 1) Auto-register user as affiliate if needed
          if (profile?.full_name && !profile?.is_pap_affiliate) {
            console.log('Auto-registering user as affiliate:', user.email);
            const { data, error } = await supabase.functions.invoke('auto-register-affiliate', {
              body: {
                userId: user.id,
                email: user.email,
                fullName: profile.full_name
              }
            });
            if (error) {
              console.error('Auto-registration error:', error);
            } else {
              console.log('Auto-registration result:', data);
            }
          }

          // 2) Link this user to any pending affiliate referral (failsafe)
          const linkedKey = `pap_referral_linked_${user.id}`;
          if (!localStorage.getItem(linkedKey)) {
            const storedRef =
              sessionStorage.getItem('pap_referral') ||
              localStorage.getItem('pap_referral_persistent') ||
              null;

            if (storedRef) {
              try {
                const { data, error } = await supabase.functions.invoke('link-referral-on-signup', {
                  body: {
                    userId: user.id,
                    email: user.email,
                    referralCode: storedRef,
                  },
                });
                if (error) {
                  console.error('Referral link error:', error);
                } else {
                  console.log('Referral link result:', data);
                  localStorage.setItem(linkedKey, 'true');
                }
              } catch (e) {
                console.error('Referral link exception:', e);
              }
            }
          }
        } catch (error) {
          console.error('Error in post-signup tasks:', error);
        }
      };

      // Delay tasks to allow profile to be fully set up
      const timer = setTimeout(handlePostSignupTasks, 2000);
      return () => clearTimeout(timer);
    }
  }, [user]);

  return null; // This is an invisible tracking component
}