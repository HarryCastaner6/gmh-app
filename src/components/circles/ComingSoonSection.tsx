import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";

export function ComingSoonSection() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useUserProfile();

  const isMentor = profile?.is_mentor === true;

  const handleCreateCircle = () => {
    if (user && isMentor) {
      navigate('/create-circle');
    } else {
      navigate('/get-started');
    }
  };

  return (
    <section className="py-20 px-4 bg-gradient-to-br from-gmh-slate via-gmh-slate/95 to-gmh-slate">
      <div className="container mx-auto max-w-4xl text-center">
        <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
          Ready to Lead Your Own Circle?
        </h2>
        <p className="text-xl text-white/80 max-w-2xl mx-auto mb-10">
          Share your expertise, build a community, and earn revenue by creating your own mentorship Circle.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            size="lg" 
            onClick={handleCreateCircle}
            className="bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate font-semibold text-lg h-14 px-8 shadow-[0_8px_24px_rgba(234,170,33,0.3)]"
          >
            Create a Listing
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button 
            size="lg" 
            variant="outline"
            onClick={() => navigate('/become-mentor')}
            className="border-white/50 text-white bg-transparent hover:bg-white/10 font-semibold text-lg h-14 px-8"
          >
            Learn More
          </Button>
        </div>
        {!user && (
          <p className="text-sm text-white/60 mt-4">
            Already have an account?{" "}
            <button 
              onClick={() => navigate(`/login?returnUrl=${encodeURIComponent('/create-circle')}`)}
              className="text-gmh-amber hover:text-gmh-amber/80 font-medium underline underline-offset-2 transition-colors"
            >
              Sign in to create a Circle
            </button>
          </p>
        )}
        
        {/* Benefits */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 mt-12 sm:mt-16 text-left">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
            <div className="text-3xl font-bold text-gmh-amber mb-2">90%</div>
            <p className="text-white/80">Revenue share for Circle Guides</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
            <div className="text-3xl font-bold text-gmh-amber mb-2">15 min</div>
            <p className="text-white/80">Average time to set up your Circle</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
            <div className="text-3xl font-bold text-gmh-amber mb-2">24/7</div>
            <p className="text-white/80">Support and resources for Guides</p>
          </div>
        </div>
      </div>
    </section>
  );
}