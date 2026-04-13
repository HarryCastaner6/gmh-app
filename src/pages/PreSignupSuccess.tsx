import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/navigation/Header";
import { Crown, Star, Calendar, Check, Clock } from "lucide-react";

const PreSignupSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const presignup = searchParams.get('presignup');

  useEffect(() => {
    if (presignup !== 'success') {
      navigate('/');
    }
  }, [presignup, navigate]);

  if (presignup !== 'success') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="min-h-screen pt-32 md:pt-36 pb-16 px-4 flex items-center justify-center">
        <Card className="max-w-2xl mx-auto shadow-elegant border-border text-center">
          <CardHeader>
            <div className="flex items-center justify-center gap-2 mb-4">
              <Crown className="w-12 h-12 text-gmh-amber" />
              <Star className="w-12 h-12 text-gmh-amber" />
            </div>
            <Badge variant="secondary" className="bg-gmh-amber/20 text-gmh-amber border-gmh-amber/40 mx-auto mb-4">
              FOUNDING MEMBER PRE-SIGNUP COMPLETE
            </Badge>
            <CardTitle className="text-3xl font-bold text-gmh-slate">
              Account Pre-Registration Successful!
            </CardTitle>
            <CardDescription className="text-lg">
              Your partner account has been created and will be activated on September 24th
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="bg-gmh-amber/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-gmh-amber mb-2 justify-center">
                <Calendar className="w-5 h-5" />
                <span className="font-semibold">Account Activation: September 24th at 9:00 PM EST</span>
              </div>
              <div className="flex items-center gap-2 text-gmh-slate mb-2 justify-center">
                <Clock className="w-5 h-5" />
                <span>You'll receive login access exactly at launch time</span>
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-gmh-slate">What happens next:</h4>
              <div className="space-y-2 text-left">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span className="text-sm">Your account is created but pending activation</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span className="text-sm">You'll be notified when activation goes live</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span className="text-sm">Login will be available starting September 24th at 9:00 PM EST</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span className="text-sm">Founding member benefits will be immediately active</span>
                </div>
              </div>
            </div>

            <div className="bg-gmh-slate/5 rounded-xl p-4">
              <p className="text-sm text-gmh-slate">
                <strong>Important:</strong> Save your login credentials! You can attempt to login before September 24th, but access will be restricted until the official launch time.
              </p>
            </div>

            <div className="space-y-3">
              <Button 
                onClick={() => navigate('/')}
                className="w-full bg-gradient-gold hover:shadow-gold"
              >
                Return to Homepage
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => navigate('/founding-member-benefits')}
                className="w-full text-gmh-slate border-gmh-amber hover:bg-gmh-amber/10"
              >
                View Partner Benefits
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default PreSignupSuccess;