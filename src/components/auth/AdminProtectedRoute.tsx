import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

export function AdminProtectedRoute({ children }: AdminProtectedRouteProps) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAccessStatus = async () => {
      if (!user) {
        navigate('/admin');
        return;
      }

      try {
        // Check if user is admin via RPC function
        const { data: isAdminResult, error: adminError } = await supabase
          .rpc('is_admin');

        if (adminError) {
          console.error('Admin check error:', adminError);
        }

        // Also check if user has onboarding test access
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('can_test_onboarding')
          .eq('id', user.id)
          .single();

        if (profileError) {
          console.error('Profile check error:', profileError);
        }

        const canTestOnboarding = profile?.can_test_onboarding === true;
        const isAdmin = isAdminResult === true;

        if (!isAdmin && !canTestOnboarding) {
          toast.error('Access denied: Admin privileges required');
          navigate('/');
          return;
        }

        setHasAccess(true);
      } catch (error) {
        console.error('Unexpected access check error:', error);
        toast.error('Access verification failed');
        navigate('/admin');
      } finally {
        setChecking(false);
      }
    };

    if (!loading) {
      checkAccessStatus();
    }
  }, [user, loading, navigate]);

  if (loading || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-subtle">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-gmh-amber border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gmh-slate">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!user || !hasAccess) {
    return null;
  }

  return <>{children}</>;
}