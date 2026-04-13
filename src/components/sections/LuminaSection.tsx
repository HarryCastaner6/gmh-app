import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { ScoutIcon } from "@/components/ui/scout-icon";

export const LuminaSection = () => {
  const navigate = useNavigate();

  const leftFeatures = [
    {
      title: "Why Scout?",
      content: "The word Scout evokes the North Star — a timeless symbol of guidance, direction, and clarity. Just as the North Star has guided travelers for millennia, Scout brings illumination, insight, and direction to your mentorship journey. It embodies the wisdom of human experience amplified by technology."
    },
    {
      title: "Conscious Matching",
      content: "Ethical AI affirms aligned, meaningful connections between Finders & Mentors."
    }
  ];

  const rightFeatures = [
    {
      title: "The Bridge of Mentorship", 
      content: "Scout strengthens both paths: empowering Finders to embrace their growth and supporting Mentors with insights to guide with precision and care. By harmonizing wisdom and AI, Scout ensures every mentorship journey becomes more aligned, conscious, and impactful."
    },
    {
      title: "Personal Guidance",
      content: "Refines understanding over time, offering tailored support for every unique journey."
    }
  ];

  const bottomFeatures = [
    {
      title: "Mentor Empowerment",
      content: "Gives mentors deeper insights to serve with mastery, growth, and impact."
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-gmh-slate via-gmh-slate-light to-gmh-slate-dark relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-20 w-64 h-64 bg-blue-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-purple-500 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="text-white/80 text-sm font-medium mb-4 tracking-wide">
            AI Companion • Ethical Matching • Personal Guide
          </div>
          <h2 className="text-5xl lg:text-6xl font-bold text-white mb-8">
            Meet <span className="text-scout-purple">Scout</span>
          </h2>
          <p className="text-lg text-white/90 max-w-5xl mx-auto leading-relaxed mb-4">
            Scout is your personal guide within Get Myself Help, here to help you navigate the platform, understand your growth journey, and help you find with the right mentors, services, and tools. She&apos;s still in learning mode, so please be patient as she grows alongside you.
          </p>
          <p className="text-lg text-white/90 max-w-5xl mx-auto leading-relaxed font-medium mb-6">
            Conscious AI Matching designed to align values, goals, and personal growth journeys.
          </p>
          
          {/* CTA Button - Moved under headline */}
          <div className="text-center mb-8">
            <Button
              onClick={() => navigate("/ai-matching")}
              className="bg-scout-purple hover:bg-scout-purple/90 text-white px-8 py-4 text-lg font-bold rounded-full min-w-[200px] flex items-center gap-2 mx-auto"
            >
              <div className="flex items-center gap-1">
                <ScoutIcon size="sm" animated={true} />
              </div>
              Scout GMH guide
            </Button>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 max-w-4xl mx-auto">
            <p className="text-lg text-white font-medium text-center">
              Your journey is yours — Scout AI respects your privacy, ensures confidentiality, and gives you full ownership of your data.
            </p>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Left Column */}
          <div className="space-y-8">
            {leftFeatures.map((feature, index) => (
              <div key={index} className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
                <h3 className="text-2xl font-bold text-white mb-4">
                  {feature.title}
                </h3>
                <p className="text-white/80 leading-relaxed">
                  {feature.content}
                </p>
              </div>
            ))}
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {rightFeatures.map((feature, index) => (
              <div key={index} className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
                <h3 className="text-2xl font-bold text-white mb-4">
                  {feature.title}
                </h3>
                <p className="text-white/80 leading-relaxed">
                  {feature.content}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 text-center">
            <h4 className="text-lg font-bold text-white mb-3">Conscious Matching</h4>
            <p className="text-white/80 text-sm">Ethical AI affirms aligned, meaningful connections between Finders & Mentors.</p>
          </div>
          
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 text-center">
            <h4 className="text-lg font-bold text-white mb-3">Personal Guidance</h4>
            <p className="text-white/80 text-sm">Refines understanding over time, offering tailored support for every unique journey.</p>
          </div>
          
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 text-center">
            <h4 className="text-lg font-bold text-white mb-3">Mentor Empowerment</h4>
            <p className="text-white/80 text-sm">Gives mentors deeper insights to serve with mastery, growth, and impact.</p>
          </div>
        </div>
      </div>
    </section>
  );
};