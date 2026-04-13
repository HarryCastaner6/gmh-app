import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export const HomeV2FinalCTA = () => {
  const navigate = useNavigate();

  const handleStartCircle = () => {
    navigate("/auth?mode=signup&redirect=/circles/new");
  };

  const handleExplore = () => {
    navigate("/circles");
  };

  return (
    <section className="py-16 md:py-24 bg-gmh-slate relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-gmh-amber/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-gmh-amber/80 font-medium text-xs uppercase tracking-[0.2em] mb-4">
            Your Next Step
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-5 tracking-tight leading-[1.15]">
            Ready to make <span className="text-gmh-amber">real progress</span>?
          </h2>
          <p className="text-lg md:text-xl text-white/50 leading-relaxed mb-8 max-w-xl mx-auto">
            Join a community built on trust, guided by values, and designed to help you grow at your own pace.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
            <Button 
              onClick={handleStartCircle}
              size="lg"
              className="bg-gmh-amber hover:bg-gmh-amber-dark text-gmh-slate font-bold px-8 py-5 h-auto rounded-xl shadow-lg shadow-gmh-amber/25 transition-all duration-300 hover:-translate-y-0.5"
            >
              Start a Circle — Free
            </Button>
            <Button 
              onClick={handleExplore}
              variant="outline"
              size="lg"
              className="font-semibold text-white border-2 border-white/15 bg-white/5 hover:bg-white/10 px-8 py-5 h-auto rounded-xl transition-all duration-300"
            >
              Explore Services & Mentors
            </Button>
          </div>
          <p className="text-sm text-white/35">
            Start as a Finder, a Mentor, or both · Create unlimited Circles for free
          </p>
        </div>
      </div>
    </section>
  );
};
