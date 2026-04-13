import { useNavigate } from "react-router-dom";
import { useWebsiteSubscription } from "@/hooks/useWebsiteSubscription";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Lock, Sparkles, Globe, CheckCircle, Loader2, Eye } from "lucide-react";
import { toast } from "sonner";

interface WebsitePaywallProps {
  mentorName?: string;
  mentorUsername?: string;
}

export function WebsitePaywall({ mentorName, mentorUsername }: WebsitePaywallProps) {
  const navigate = useNavigate();
  const { hasAccess, loading, startCheckout } = useWebsiteSubscription();

  const handleUpgrade = async () => {
    try {
      await startCheckout();
    } catch (error) {
      toast.error("Failed to start checkout. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-gmh-amber" />
          <p className="text-muted-foreground">Checking access...</p>
        </div>
      </div>
    );
  }

  if (hasAccess) {
    return null; // Show the actual website
  }

  // Show paywall for non-subscribers
  return (
    <div className="min-h-screen bg-gradient-to-b from-muted to-white flex items-center justify-center p-4">
      <Card className="max-w-lg w-full shadow-xl border-0">
        <CardHeader className="text-center pb-4">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gmh-amber/20 flex items-center justify-center">
            <Lock className="w-8 h-8 text-gmh-amber" />
          </div>
          <CardTitle className="text-2xl font-serif text-gmh-slate">
            Premium Mentor Website
          </CardTitle>
          <CardDescription className="text-base mt-2">
            {mentorName ? `${mentorName}'s personal website is a premium feature` : "This is a premium feature for mentors"}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Features list */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gmh-slate flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gmh-amber" />
              Mentor Website Includes:
            </h3>
            <ul className="space-y-2 text-sm text-gmh-slate/70">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-gmh-amber mt-0.5 flex-shrink-0" />
                <span>Beautiful personal portfolio landing page</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-gmh-amber mt-0.5 flex-shrink-0" />
                <span>Showcase your signature framework & methodology</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-gmh-amber mt-0.5 flex-shrink-0" />
                <span>Display testimonials and client success stories</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-gmh-amber mt-0.5 flex-shrink-0" />
                <span>Integrated circles & services showcase</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-gmh-amber mt-0.5 flex-shrink-0" />
                <span>Social links and professional branding</span>
              </li>
            </ul>
          </div>

          {/* Pricing */}
          <div className="bg-muted rounded-lg p-4 text-center">
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-3xl font-bold text-gmh-slate">$9</span>
              <span className="text-gmh-slate/60">/month</span>
            </div>
            <p className="text-xs text-gmh-slate/50 mt-1">Cancel anytime</p>
          </div>

          {/* CTA Buttons */}
          <div className="space-y-3">
            <Button 
              onClick={handleUpgrade}
              className="w-full bg-gmh-amber hover:bg-gmh-amber/90 text-white font-bold py-6 rounded-full text-base"
            >
              <Globe className="w-4 h-4 mr-2" />
              Unlock My Website
            </Button>

            <Button 
              variant="outline"
              onClick={() => navigate('/mentor-showcase')}
              className="w-full py-5 rounded-full border-gmh-amber/30 text-gmh-slate hover:bg-gmh-amber/5"
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview Example Website
            </Button>
            
            {mentorUsername && (
              <Button 
                variant="ghost"
                onClick={() => navigate(`/mentor/${mentorUsername}`)}
                className="w-full py-4 rounded-full text-sm text-muted-foreground"
              >
                View Public Profile Instead
              </Button>
            )}
          </div>

          <p className="text-xs text-center text-muted-foreground">
            Founding members get this feature free forever
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
