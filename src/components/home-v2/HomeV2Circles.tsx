import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";

export const HomeV2Circles = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useUserProfile();

  const isMentor = profile?.is_mentor === true;

  const handleCreateCircle = () => {
    if (user && isMentor) {
      // Already a mentor, go directly to circle creation
      navigate('/create-circle');
    } else if (user) {
      // Logged in but not a mentor, go to mentor onboarding
      navigate('/onboarding/mentor');
    } else {
      // Not logged in, go to Finder-first explainer
      navigate('/get-started');
    }
  };

  const handleExploreCircles = () => {
    navigate("/circles");
  };

  const handleMentorCircle = () => {
    if (user && isMentor) {
      navigate('/create-circle');
    } else {
      navigate('/get-started');
    }
  };

  const handleFindCircles = () => {
    navigate("/circles");
  };

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-background to-muted/20 relative">
      <div className="absolute top-10 left-0 w-64 h-64 bg-gmh-amber/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        {/* Section Header */}
        <header className="max-w-3xl mx-auto text-center mb-12">
          <p className="text-gmh-amber font-medium text-xs uppercase tracking-[0.2em] mb-4">
            The Heart of the Platform
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gmh-slate mb-5 tracking-tight leading-[1.15]">
            Where Growth <span className="text-gmh-amber">Feels Like Home</span>
          </h2>
          <p className="text-lg md:text-xl text-gmh-slate/60 leading-relaxed">
            Get Myself Help isn't another loud platform. It's a return to what actually works: <span className="text-gmh-slate font-medium">meaningful connection</span>, <span className="text-gmh-slate font-medium">guided progress</span>, and community that feels safe enough to grow inside.
          </p>
        </header>

        {/* Primary Conversion Block */}
        <div className="relative mb-12">
          <div className="absolute inset-0 bg-gradient-to-br from-muted to-muted/50 rounded-2xl" />
          <div className="relative rounded-2xl border border-gmh-amber/15 p-8 md:p-10">
            <div className="max-w-2xl mx-auto text-center">
              <h3 className="text-2xl md:text-3xl font-bold text-gmh-slate mb-2 tracking-tight">
                Create a Listing in Minutes
              </h3>
              <p className="text-gmh-amber font-semibold text-sm mb-5 tracking-wide uppercase">
                No friction · No pressure · No performance
              </p>
              <p className="text-gmh-slate/60 leading-relaxed mb-8">
                No technical setup. No marketing expertise. Start free, invite people you trust, and let the platform gently support discovery over time.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button 
                  onClick={handleCreateCircle}
                  size="lg"
                  className="bg-gmh-amber hover:bg-gmh-amber-dark text-gmh-slate font-bold px-8 py-5 h-auto rounded-xl shadow-lg shadow-gmh-amber/20 transition-all duration-300 hover:-translate-y-0.5"
                >
                  Create your first Circle free
                </Button>
                <Button 
                  onClick={handleExploreCircles}
                  variant="outline"
                  size="lg"
                  className="border-2 border-gmh-slate/15 text-gmh-slate hover:bg-gmh-slate hover:text-white font-semibold px-8 py-5 h-auto rounded-xl transition-all duration-300"
                >
                  Explore Services
                </Button>
              </div>
              {!user && (
                <p className="text-sm text-gmh-slate/50 mt-4">
                  Already have an account?{" "}
                  <button 
                    onClick={() => navigate(`/login?returnUrl=${encodeURIComponent('/create-circle')}`)}
                    className="text-gmh-amber hover:text-gmh-amber-dark font-medium underline underline-offset-2 transition-colors"
                  >
                    Sign in to create a Circle
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Mentor & Finder Blocks - Side by Side */}
        <div className="grid md:grid-cols-2 gap-5 mb-12">
          {/* For Mentors */}
          <article className="group bg-white rounded-2xl p-6 md:p-8 border border-gmh-slate/5 shadow-sm hover:shadow-xl transition-all duration-300">
            <span className="inline-block px-4 py-1.5 bg-gmh-slate text-white text-xs font-semibold uppercase tracking-wider rounded-full mb-5">
              For Mentors
            </span>
            <h3 className="text-xl md:text-2xl font-bold text-gmh-slate mb-1 tracking-tight">
              A professional home
            </h3>
            <p className="text-gmh-amber font-medium mb-4">
              for your work and the people meant to find you
            </p>
            <p className="text-gmh-slate/60 leading-relaxed mb-6">
              You don't need more attention. You need the <span className="text-gmh-slate font-medium">right people</span> to find you. Circles create a professional container for the transformation you offer.
            </p>
            <Button 
              onClick={handleMentorCircle}
              className="bg-gmh-slate hover:bg-gmh-amber text-white hover:text-gmh-slate font-semibold px-6 py-4 h-auto rounded-xl w-full transition-all duration-300"
            >
              Start a Circle as a Mentor
            </Button>
            {!user && (
              <p className="text-xs text-gmh-slate/40 mt-3 text-center">
                Already a mentor?{" "}
                <button 
                  onClick={() => navigate(`/login?returnUrl=${encodeURIComponent('/create-circle')}`)}
                  className="text-gmh-amber hover:text-gmh-amber-dark font-medium underline underline-offset-2 transition-colors"
                >
                  Sign in
                </button>
              </p>
            )}
          </article>

          {/* For Finders */}
          <article className="group bg-white rounded-2xl p-6 md:p-8 border border-gmh-slate/5 shadow-sm hover:shadow-xl transition-all duration-300">
            <span className="inline-block px-4 py-1.5 bg-gmh-amber/15 text-gmh-slate text-xs font-semibold uppercase tracking-wider rounded-full mb-5">
              For Finders
            </span>
            <h3 className="text-xl md:text-2xl font-bold text-gmh-slate mb-1 tracking-tight">
              The right space
            </h3>
            <p className="text-gmh-amber font-medium mb-4">
              for your next step — not more noise
            </p>
            <p className="text-gmh-slate/60 leading-relaxed mb-6">
              You don't need more content. You need the <span className="text-gmh-slate font-medium">right space</span>. Circles are calm, intentional environments where you can exhale and move forward.
            </p>
            <Button 
              onClick={handleFindCircles}
              variant="outline"
              className="border-2 border-gmh-amber/40 text-gmh-slate hover:bg-gmh-amber hover:border-gmh-amber font-semibold px-6 py-4 h-auto rounded-xl w-full transition-all duration-300"
            >
              Find Circles That Fit You
            </Button>
          </article>
        </div>

        {/* Contrast & AI - Inline */}
        <div className="grid md:grid-cols-2 gap-5 mb-12">
          <div className="bg-gmh-slate rounded-2xl p-6 md:p-8 text-white">
            <p className="text-gmh-amber text-xs font-semibold uppercase tracking-wider mb-3">A Different Approach</p>
            <h3 className="text-xl md:text-2xl font-bold mb-4 tracking-tight">Beyond the Feed</h3>
            <p className="text-white/70 leading-relaxed">
              Social media is built for attention. Get Myself Help is built for <span className="text-gmh-amber font-medium">transformation</span> — calm spaces, honest conversations, consistent progress.
            </p>
          </div>

          <div className="bg-gradient-to-br from-muted/80 to-white rounded-2xl p-6 md:p-8 border border-gmh-amber/10">
            <p className="text-gmh-amber text-xs font-semibold uppercase tracking-wider mb-3">Human-Centered AI</p>
            <h3 className="text-xl md:text-2xl font-bold text-gmh-slate mb-4 tracking-tight">AI That Supports</h3>
            <p className="text-gmh-slate/60 leading-relaxed">
              <span className="text-gmh-amber font-semibold">Scout</span> works quietly in the background — keeping discussions focused and connecting people meaningfully.
            </p>
          </div>
        </div>

        {/* Closing */}
        <footer className="text-center max-w-xl mx-auto">
          <h3 className="text-2xl md:text-3xl font-bold text-gmh-slate mb-3 tracking-tight">
            Stay grounded. Grow naturally.
          </h3>
          <p className="text-gmh-slate/50 mb-6 italic">
            "A Circle doesn't need to be perfect. It simply needs to begin."
          </p>
          <Button 
            onClick={handleCreateCircle}
            size="lg"
            className="bg-gmh-amber hover:bg-gmh-amber-dark text-gmh-slate font-bold px-10 py-5 h-auto rounded-xl shadow-lg shadow-gmh-amber/20 transition-all duration-300 hover:-translate-y-0.5"
          >
            Create your first Circle free
          </Button>
          {!user && (
            <p className="text-sm text-gmh-slate/50 mt-4">
              Already have an account?{" "}
              <button 
                onClick={() => navigate(`/login?returnUrl=${encodeURIComponent('/create-circle')}`)}
                className="text-gmh-amber hover:text-gmh-amber-dark font-medium underline underline-offset-2 transition-colors"
              >
                Sign in
              </button>
            </p>
          )}
        </footer>
      </div>
    </section>
  );
};
