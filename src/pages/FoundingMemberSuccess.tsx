import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/navigation/Header";
import { Crown, Star, Check, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const FoundingMemberSuccess = () => {
  const [searchParams] = useSearchParams();
  const [isProcessing, setIsProcessing] = useState(true);
  const [isProcessed, setIsProcessed] = useState(false);
  const navigate = useNavigate();
  
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      processPayment();
    } else {
      setIsProcessing(false);
      toast.error("Invalid payment session - redirecting to home");
      setTimeout(() => navigate('/'), 2000);
    }
  }, [sessionId]);

  const processPayment = async () => {
    try {
      console.log('Processing partner payment for session:', sessionId);
      
      const { data, error } = await supabase.functions.invoke('process-founding-member-payment', {
        body: { session_id: sessionId }
      });

      if (error) {
        console.error('Payment processing error from edge function:', error);
        throw error;
      }

      console.log('Payment processed successfully, redirecting to password setup');
      setIsProcessed(true);
      toast.success("Payment verified! Setting up your account...");
      
      // Immediately redirect to password setup
      setTimeout(() => {
        navigate(`/founding-member-password-setup?session_id=${sessionId}`);
      }, 1500);
      
    } catch (error: any) {
      console.error('Payment processing error:', error);
      setIsProcessed(false);
      toast.error(error.message || "Failed to process payment. Please contact support.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (isProcessing) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        
        <main className="min-h-screen pt-32 md:pt-36 pb-16 px-4 flex items-center justify-center">
          <Card className="max-w-2xl mx-auto shadow-elegant border-border text-center">
            <CardContent className="p-12">
              <div className="flex items-center justify-center gap-2 mb-6">
                <Crown className="w-16 h-16 text-gmh-amber animate-pulse" />
              </div>
              <h2 className="text-2xl font-bold text-gmh-slate mb-4">
                Processing Your Partnership...
              </h2>
              <div className="animate-spin w-8 h-8 border-4 border-gmh-amber border-t-transparent rounded-full mx-auto" />
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!isProcessed) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        
        <main className="min-h-screen pt-32 md:pt-36 pb-16 px-4 flex items-center justify-center">
          <Card className="max-w-2xl mx-auto shadow-elegant border-border text-center">
            <CardContent className="p-12">
              <div className="flex items-center justify-center gap-2 mb-6">
                <Crown className="w-16 h-16 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold text-gmh-slate mb-4">
                Payment Processing Error
              </h2>
              <p className="text-gmh-slate mb-8">
                There was an issue processing your partnership. Please contact our support team.
              </p>
              <Button onClick={() => navigate('/')} className="bg-gradient-gold hover:shadow-gold">
                Return Home
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="min-h-screen pt-32 md:pt-36 pb-16 px-4 flex items-center justify-center">
        <Card className="max-w-3xl mx-auto shadow-elegant border-border text-center">
          <CardHeader>
            <div className="flex items-center justify-center gap-2 mb-4">
              <Crown className="w-16 h-16 text-gmh-amber" />
              <Star className="w-16 h-16 text-gmh-amber" />
            </div>
            <Badge variant="secondary" className="bg-gmh-amber text-white border-gmh-amber mb-4 mx-auto">
              FOUNDING MEMBER ACTIVATED
            </Badge>
            <CardTitle className="text-4xl font-bold text-gmh-slate">
              Welcome to the Founding Circle!
            </CardTitle>
            <CardDescription className="text-xl">
              You're now part of an exclusive group of visionaries shaping the future of mentorship
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-8">
            <div className="bg-gmh-amber/10 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-gmh-slate mb-4">Your Partner Benefits</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-gmh-slate">Lifetime platform access</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-gmh-slate">AI-powered mentor matching</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-gmh-slate">VIP Inner Circle access</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-gmh-slate">Priority support</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-gmh-slate">Exclusive events & workshops</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-gmh-slate">Partner badge</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-gmh-slate">Revenue sharing opportunities</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-gmh-slate">Platform governance input</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-gmh-slate text-xl">What's Next?</h4>
              <div className="space-y-3 text-left max-w-2xl mx-auto">
                <div className="flex items-start gap-3">
                  <div className="bg-gmh-amber/20 text-gmh-amber w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mt-0.5">1</div>
                  <div>
                    <p className="font-semibold text-gmh-slate">Check your email</p>
                    <p className="text-sm text-gray-600">You'll receive a welcome email with your account details and next steps</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-gmh-amber/20 text-gmh-amber w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mt-0.5">2</div>
                  <div>
                    <p className="font-semibold text-gmh-slate">Complete your profile</p>
                    <p className="text-sm text-gray-600">Set up your partner profile and preferences</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-gmh-amber/20 text-gmh-amber w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mt-0.5">3</div>
                  <div>
                    <p className="font-semibold text-gmh-slate">Join the Inner Circle</p>
                    <p className="text-sm text-gray-600">Access exclusive partner channels and connect with fellow visionaries</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <Button 
                onClick={() => navigate('/profile')}
                className="flex-1 bg-gradient-gold hover:shadow-gold h-12"
              >
                <ArrowRight className="w-5 h-5 mr-2" />
                Complete Your Profile
              </Button>
              <Button 
                onClick={() => navigate('/')}
                variant="outline"
                className="flex-1 border-gmh-amber text-gmh-slate hover:bg-gmh-amber/10 h-12"
              >
                Explore Platform
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default FoundingMemberSuccess;