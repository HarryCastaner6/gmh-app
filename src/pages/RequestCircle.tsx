import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { CircleRequestFlow } from '@/components/circles/request/CircleRequestFlow';
import { Header } from '@/components/navigation/Header';
import { useEffect } from 'react';

export default function RequestCircle() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login?redirect=/request-circle');
    }
  }, [user, loading, navigate]);

  const handleComplete = () => {
    navigate('/circles');
  };

  const handleClose = () => {
    navigate('/circles');
  };

  // Show loading state while checking auth
  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center pt-32 md:pt-36">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </>
    );
  }

  // Don't render if not authenticated (redirect will happen via useEffect)
  if (!user) {
    return null;
  }

  return (
    <>
      <Header />
      <div className="pt-32 md:pt-36">
        <CircleRequestFlow onComplete={handleComplete} onClose={handleClose} />
      </div>
    </>
  );
}
