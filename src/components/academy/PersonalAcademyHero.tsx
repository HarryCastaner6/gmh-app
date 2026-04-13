import { Button } from "@/components/ui/button";
import { ArrowRight, Search, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserProfile } from "@/hooks/useUserProfile";

export const PersonalAcademyHero = () => {
  const navigate = useNavigate();
  const { profile } = useUserProfile();
  const firstName = profile?.full_name?.split(' ')[0] || '';

  return (
    <section className="relative py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        {/* Main Headline */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
          Welcome to your Help Center
        </h1>
        
        {/* Description */}
        <p className="text-lg text-muted-foreground mb-2 max-w-2xl mx-auto">
          This is your private space to explore, learn, and grow at your own pace.
        </p>
        <p className="text-base text-muted-foreground mb-6 max-w-2xl mx-auto">
          Everything you save, join, and work with on Get Myself Help lives here.
        </p>
        
        {/* Cozy Grounding Line */}
        <div className="bg-muted/50 rounded-xl px-6 py-4 mb-8 max-w-xl mx-auto">
          <p className="text-muted-foreground italic">
            You don't need to do everything at once. Your Academy remembers where you left off.
          </p>
        </div>

        {/* Dynamic Subline */}
        <p className="text-sm text-muted-foreground/70 mb-8">
          Your learning, connections, and reflections are all in one place.
        </p>

        {/* Soft CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Button 
            className="gap-2 bg-gmh-slate hover:bg-gmh-slate/90 text-white"
            onClick={() => navigate("/directory")}
          >
            <Search className="h-4 w-4" />
            Browse Pros
          </Button>
          <Button 
            className="gap-2 bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate"
            onClick={() => navigate("/directory/circles")}
          >
            <Users className="h-4 w-4" />
            View My Services
          </Button>
        </div>

        {/* Privacy Microcopy */}
        <p className="text-xs text-muted-foreground/60 mt-6">
          Your Help Center is private by default.
        </p>
      </div>
    </section>
  );
};
