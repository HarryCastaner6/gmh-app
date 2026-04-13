import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Header } from '@/components/navigation/Header';
import { FooterSection } from '@/components/sections/FooterSection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'pending' | 'success' | 'error'>('pending');
  const [message, setMessage] = useState<string>('Confirming your email, please wait...');

  useEffect(() => {
    // Basic SEO
    document.title = 'Email Confirmation | Get Myself Help';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', 'Confirm your email to complete signup on Get Myself Help.');
    } else {
      const m = document.createElement('meta');
      m.name = 'description';
      m.content = 'Confirm your email to complete signup on Get Myself Help.';
      document.head.appendChild(m);
    }
    const linkCanonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!linkCanonical) {
      const canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      canonical.setAttribute('href', `${window.location.origin}/auth/callback`);
      document.head.appendChild(canonical);
    }

    const handleExchange = async () => {
      try {
        const url = window.location.href;
        const { data, error } = await supabase.auth.exchangeCodeForSession(url);
        if (error) throw error;
        setStatus('success');
        setMessage('Your email has been confirmed! Redirecting...');
        toast.success('Email confirmed. Welcome!');
        setTimeout(() => navigate('/', { replace: true }), 1500);
      } catch (err: any) {
        console.error('Auth callback error:', err);
        setStatus('error');
        setMessage(err?.message || 'There was a problem confirming your email. Try logging in.');
      }
    };

    handleExchange();
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Email Confirmation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-center">
                {status === 'pending' && (
                  <p className="text-muted-foreground">{message}</p>
                )}
                {status === 'success' && (
                  <p className="text-green-600">{message}</p>
                )}
                {status === 'error' && (
                  <>
                    <p className="text-destructive">{message}</p>
                    <div className="flex gap-2 justify-center">
                      <Button onClick={() => navigate('/login')}>Go to Login</Button>
                      <Button variant="outline" onClick={() => navigate('/')}>Return Home</Button>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
