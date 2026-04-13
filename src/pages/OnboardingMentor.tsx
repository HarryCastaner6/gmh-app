import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/navigation/Header";
import finderToMentorGraphic from '@/assets/finder-to-mentor-explainer.jpg';

export default function OnboardingMentor() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { profile, loading } = useUserProfile();

  // Show welcome toast after signup redirect
  useEffect(() => {
    if (searchParams.get('welcome') === 'true') {
      toast.success("Welcome to Get Myself Help! 🎉", {
        description: "Let's set up your mentor profile.",
        duration: 5000,
      });
      searchParams.delete('welcome');
      setSearchParams(searchParams, { replace: true });
    }
  }, []);

  // Redirect if already completed onboarding
  useEffect(() => {
    if (!loading && profile?.has_completed_onboarding) {
      navigate("/academy", { replace: true });
    }
  }, [profile, loading, navigate]);

  // Redirect if not a mentor
  useEffect(() => {
    if (!loading && profile && !profile.is_mentor && profile.account_type !== 'mentor') {
      navigate("/onboarding/finder", { replace: true });
    }
  }, [profile, loading, navigate]);

  const handleCreateCircle = async () => {
    navigate("/become-mentor");
  };

  const handleSkipOnboarding = async () => {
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
      <div className="min-h-screen bg-gradient-to-br from-gmh-slate via-blue-900 to-gmh-slate flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <div className="max-w-3xl mx-auto px-4 pt-36 pb-12">
        <div className="text-center">
          {/* Badge */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-4 w-4 text-gmh-amber" />
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            <span className="text-sm text-muted-foreground">Takes ~ 2 minutes</span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Create your Mentor profile
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto mb-2">
            Your Mentor profile is a separate, professional identity.
          </p>
          <p className="text-muted-foreground max-w-xl mx-auto mb-8">
            You can use a different name, brand, or focus.
          </p>

          {/* Finder to Mentor Graphic */}
          <div className="mb-8">
            <img
              src={finderToMentorGraphic}
              alt="Customer Profile to Business Profile — expand from learner to guide"
              className="w-full max-w-2xl mx-auto rounded-xl"
            />
          </div>

          {/* CTA */}
          <Button
            onClick={handleCreateCircle}
            size="lg"
            className="px-10 bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate font-semibold text-lg h-14"
          >
            Continue to Mentor setup
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>

          {/* Footer note */}
          <p className="text-muted-foreground text-sm mt-4">
            This is separate from your Finder profile
          </p>

          {/* Skip option */}
          <Button
            onClick={handleSkipOnboarding}
            variant="ghost"
            className="mt-4 text-muted-foreground hover:text-foreground"
          >
            Skip for now — explore the Academy first
          </Button>
        </div>
      </div>
    </div>
  );
}
