import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ScoutIcon } from "@/components/ui/scout-icon";
import heroBackground from "@/assets/hero-background.png";

export const HomeV2Hero = () => {
  const navigate = useNavigate();

  const handleFindMentors = () => {
    navigate("/get-started");
  };

  const handleBecomeMentor = () => {
    navigate("/get-started");
  };

  const handleStartCircle = () => {
    navigate("/circles/new");
  };

  const handleAskScout = () => {
    navigate("/ai-matching");
  };

  return (
    <section className="relative min-h-[70vh] flex items-center overflow-hidden bg-gmh-slate">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${heroBackground})`
        }}
      />
      
      {/* Subtle overlay for text readability */}
      <div 
        className="absolute inset-0 bg-gmh-slate/20"
      />
      
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <div className="max-w-5xl mx-auto text-center">
          {/* Main Headline */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-white leading-[1.15] mb-5 tracking-tight">
            A Home for Mentors<br />
            <span className="text-gmh-amber">and the People Meant to Find Them</span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg sm:text-xl text-border/90 leading-relaxed mb-3 max-w-3xl mx-auto">
            A living ecosystem for personal transformation, growth, and ethical knowledge exchange.
          </p>
          
          {/* Supporting Line */}
          <p className="text-sm sm:text-base text-gmh-sky font-medium mb-4">
            Guided discovery. Meaningful growth. Real progress.
          </p>

          {/* Scout Guided Entry Button */}
          <div className="flex flex-col items-center mb-4">
            <button
              onClick={handleAskScout}
              className="group flex items-center justify-center gap-3 bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-gmh-sky/30 hover:border-gmh-amber/50 rounded-full px-5 py-2.5 transition-all duration-300"
            >
              <span className="text-xs font-medium text-white group-hover:text-gmh-amber transition-colors">
                Chat Live with Scout
              </span>
              <ScoutIcon size="lg" animated={false} />
            </button>
            <p className="text-xs text-border/50 mt-2 max-w-md text-center">
              Your first conversation starts here. Scout answers meaningful questions, explore possibilities, and understand FYM in real time, in 100+ languages.
            </p>
          </div>

          {/* Hero Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <Button 
              onClick={handleFindMentors}
              className="bg-gmh-amber hover:bg-gmh-amber-dark text-gmh-slate text-sm font-semibold px-6 py-2.5 h-auto rounded-lg shadow-md shadow-gmh-amber/25"
            >
              Become a Finder
            </Button>
            
            <Button 
              onClick={handleBecomeMentor}
              variant="outline"
              className="bg-transparent hover:bg-white/10 text-white text-sm font-semibold px-6 py-2.5 h-auto rounded-lg border border-border/40 hover:border-border/60"
            >
              Become a Mentor
            </Button>
          </div>

          {/* Community & Circles Introduction */}
          <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-white/[0.05] backdrop-blur-sm border border-gmh-sky/20">
            <span className="text-sm font-semibold text-gmh-amber uppercase tracking-wider mb-3 block">Circles</span>
            <p className="text-lg text-border/90 leading-relaxed mb-4">
              Circles are guided learning communities where Finders and Mentors come together around shared intent, experience, and real-world application.
            </p>
            <a
              href="/circles/new"
              className="inline-flex items-center bg-gmh-slate-light hover:bg-gmh-slate-dark text-gmh-amber text-sm font-semibold px-6 py-2.5 rounded-lg border border-gmh-amber/30 hover:border-gmh-amber/50 transition-all duration-300"
            >
              Start a Mentor Circle • Free
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
