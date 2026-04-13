import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, Users, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserProfile } from "@/hooks/useUserProfile";

export const MentorAcademyHero = () => {
  const navigate = useNavigate();
  const { profile } = useUserProfile();
  const firstName = profile?.full_name?.split(' ')[0] || 'Mentor';

  return (
    <section className="relative py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        {/* Main Headline */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          Welcome to your Business Resources
        </h1>
        
        {/* Description */}
        <p className="text-lg text-white/80 mb-2 max-w-2xl mx-auto">
          This is your private workspace to support Finders, design offerings, and manage your mentoring work.
        </p>
        <p className="text-base text-white/70 mb-6 max-w-2xl mx-auto">
          Everything you prepare, organize, and oversee on Get Myself Help begins here.
        </p>
        
        {/* Privacy Clarification */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <Lock className="h-4 w-4 text-white/50" />
          <p className="text-sm text-white/50">
            Nothing is visible unless you choose to share it.
          </p>
        </div>

        {/* Quiet Authority Line */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl px-6 py-4 mb-8 max-w-xl mx-auto border border-white/10">
          <p className="text-white/80 italic">
            You guide the process. The system supports you.
          </p>
        </div>

        {/* Soft CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Button 
            variant="outline"
            className="gap-2 border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white px-6 py-3 text-base"
            onClick={() => navigate("/my-circles")}
          >
            <Users className="h-4 w-4" />
            Manage My Services
          </Button>
          <Button 
            className="gap-2 bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate px-6 py-3 text-base font-semibold"
            onClick={() => navigate("/create-circle")}
          >
            <Calendar className="h-4 w-4" />
            Create a Listing
          </Button>
        </div>
      </div>
    </section>
  );
};
