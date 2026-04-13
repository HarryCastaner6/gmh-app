import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Clock, Zap, MessageCircle, Play } from "lucide-react";

export const PrimaryHeroSection = () => {
  const navigate = useNavigate();
  const { trackUserAction } = useAnalytics();
  const { user } = useAuth();
  const { profile } = useUserProfile();

  const isMentor = profile?.is_mentor === true;

  const handleCreateCircle = () => {
    trackUserAction('hero_create_circle_click');
    if (user && isMentor) {
      navigate('/create-circle');
    } else {
      navigate('/get-started');
    }
  };

  const scrollToHowItWorks = () => {
    trackUserAction('hero_how_it_works_click');
    const element = document.getElementById('how-circles-work');
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section 
      className="relative min-h-[90vh] flex items-center"
      style={{
        backgroundImage: 'url("/lovable-uploads/hero-background-fym.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30"></div>
      
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="max-w-4xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-gmh-amber/20 backdrop-blur-sm border border-gmh-amber/30 rounded-full px-4 py-2 mb-6">
            <Clock className="h-4 w-4 text-gmh-amber" />
            <span className="text-sm font-medium text-white">Launch in ~15 minutes</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.1] mb-6">
            Fastest way to set up a{" "}
            <span className="text-gmh-amber">paid circle</span> or mastermind
          </h1>

          {/* Subheadline */}
          <p className="text-xl sm:text-2xl text-white/90 leading-relaxed mb-4 max-w-3xl">
            Create a circle, invite people, and start charging in about 15 minutes – 
            <span className="font-semibold"> without building a full course.</span>
          </p>

          {/* Value Props */}
          <div className="flex flex-wrap gap-4 mb-8">
            <div className="flex items-center gap-2 text-white/80">
              <Zap className="h-5 w-5 text-gmh-amber" />
              <span>No course required</span>
            </div>
            <div className="flex items-center gap-2 text-white/80">
              <MessageCircle className="h-5 w-5 text-gmh-amber" />
              <span>WhatsApp-style chat groups</span>
            </div>
          </div>

          {/* Contrast Statement */}
          <p className="text-base sm:text-lg text-white/70 mb-8 max-w-2xl">
            Skool and other LMS platforms are powerful but take hours and full course builds to monetize. 
            GetMyselfHelp is <span className="text-gmh-amber font-medium">circles-first</span>: paid chat groups you can launch fast.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 max-w-lg">
            <Button 
              onClick={handleCreateCircle}
              size="lg"
              className="bg-gmh-amber hover:bg-gmh-amber/90 text-white text-lg font-semibold px-8 py-6 h-auto"
            >
              Create Your Circle
            </Button>
            
            <Button 
              onClick={scrollToHowItWorks}
              variant="outline"
              size="lg"
              className="text-lg font-semibold text-white border-white/40 bg-black/40 hover:bg-black/60 px-8 py-6 h-auto backdrop-blur-sm"
            >
              <Play className="h-5 w-5 mr-2" />
              See How It Works
            </Button>
          </div>

          {/* Microcopy */}
          <p className="text-sm text-white/60 mt-6">
            Free to create. Only pay when you start charging members.
          </p>
        </div>
      </div>
    </section>
  );
};
