import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Compass, MessageCircle, Calendar, BookOpen, ArrowRight, Home } from "lucide-react";

export default function OnboardingFinder() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile, loading } = useUserProfile();

  // Redirect if already completed onboarding
  useEffect(() => {
    if (!loading && profile?.has_completed_onboarding) {
      navigate("/academy", { replace: true });
    }
  }, [profile, loading, navigate]);

  // Redirect if user is a mentor (they should see mentor onboarding)
  useEffect(() => {
    if (!loading && profile && (profile.is_mentor || profile.account_type === 'mentor')) {
      navigate("/onboarding/mentor", { replace: true });
    }
  }, [profile, loading, navigate]);

  const handleDiscoverCircles = async () => {
    if (!user) return;
    
    // Mark onboarding as complete
    await supabase
      .from("profiles")
      .update({ has_completed_onboarding: true })
      .eq("id", user.id);
    
    navigate("/circles", { replace: true });
  };

  const handleGoToAcademy = async () => {
    if (!user) return;
    
    // Mark onboarding as complete
    await supabase
      .from("profiles")
      .update({ has_completed_onboarding: true })
      .eq("id", user.id);
    
    navigate("/academy", { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gmh-amber" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      <div className="container mx-auto px-3 py-8 flex flex-col items-center justify-center min-h-screen">
        {/* Logo / Brand */}
        <div className="mb-5 text-center">
          <h1 className="text-2xl md:text-3xl font-bold text-gmh-slate mb-1">GetMyselfHelp</h1>
          <p className="text-gmh-slate/60 text-sm">Help Center</p>
        </div>

        {/* Welcome Card */}
        <Card className="max-w-lg w-full shadow-xl border-0">
          <CardHeader className="text-center pb-2 px-4 pt-5">
            <div className="w-12 h-12 bg-gmh-amber/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <Compass className="h-6 w-6 text-gmh-amber" />
            </div>
            <CardTitle className="text-xl md:text-2xl text-gmh-slate">Welcome to Your Learning Journey!</CardTitle>
            <CardDescription className="text-muted-foreground text-sm mt-1">
              Connect with expert mentors and grow through curated communities
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4 px-4 pb-5">
            {/* What You'll Get */}
            <div className="grid gap-3 my-4">
              <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="p-2 bg-gmh-amber/20 rounded-lg">
                  <MessageCircle className="h-5 w-5 text-gmh-amber" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Engage in Circles</h3>
                  <p className="text-muted-foreground text-sm">Join mentor-led communities with chat, forums, and Q&A</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="p-2 bg-gmh-amber/20 rounded-lg">
                  <Calendar className="h-5 w-5 text-gmh-amber" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Live Sessions</h3>
                  <p className="text-muted-foreground text-sm">Attend live meetings and get direct access to mentors</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="p-2 bg-gmh-amber/20 rounded-lg">
                  <BookOpen className="h-5 w-5 text-gmh-amber" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Curated Resources</h3>
                  <p className="text-muted-foreground text-sm">Access exclusive content and learning materials</p>
                </div>
              </div>
            </div>

            {/* Academy Explanation */}
            <div className="text-center p-4 bg-primary/5 rounded-lg border border-primary/10">
              <p className="text-foreground">
                <strong>Your Academy</strong> is your home base — 
                see all your Circles, track activity, and never miss an upcoming session.
              </p>
            </div>

            {/* How to Join */}
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <p className="text-muted-foreground text-sm">
                <strong className="text-foreground">How do I join Circles?</strong><br />
                Browse public Circles, or receive invite links directly from mentors.
              </p>
            </div>

            {/* CTAs */}
            <div className="space-y-3 pt-4">
              <Button 
                onClick={handleDiscoverCircles}
                size="lg"
                className="w-full bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate font-semibold text-lg h-14"
              >
                Discover Circles
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              
              <Button 
                onClick={handleGoToAcademy}
                variant="outline"
                size="lg"
                className="w-full h-12"
              >
                <Home className="mr-2 h-4 w-4" />
                Go to My Academy
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Footer note */}
        <p className="text-muted-foreground text-sm mt-8 text-center max-w-md">
          You'll see all your Circles and activity in your Academy dashboard.
        </p>
      </div>
    </div>
  );
}
