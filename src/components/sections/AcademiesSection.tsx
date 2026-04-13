import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const AcademiesSection = () => {
  const navigate = useNavigate();

  const personalFeatures = [
    "Guided self-assessment and growth tracking",
    "Personalized mentor recommendations", 
    "Tools for clarity, focus, and motivation",
    "Lifetime access — your journey, your archive"
  ];

  const mentorFeatures = [
    "Structured tools to refine mentoring skills",
    "Content creation & knowledge sharing modules",
    "Peer collaboration and mentor-to-mentor growth", 
    "Career and leadership development pathways"
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-gmh-slate mb-8 max-w-5xl mx-auto leading-tight">
            Personal & Mentor Academies — A Reverse-Engineered Path to Growth
          </h2>
          <div className="max-w-5xl mx-auto text-lg text-gray-600 leading-relaxed space-y-4">
            <p>
              Growth always begins with understanding where you are. That's why every journey on GMH starts with your{" "}
              <span className="text-blue-600 font-medium">Help Center</span> — a guided space to explore your unique path, challenges, and opportunities. For mentors, the{" "}
              <span className="text-blue-600 font-medium">Business Resources</span> is a dedicated space to evolve as guides, deepen expertise, and refine the art of service — building sustainable careers while transforming lives.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Help Center */}
          <div className="bg-gray-50 rounded-3xl p-8 lg:p-10">
            <h3 className="text-2xl lg:text-3xl font-bold text-gmh-slate mb-6">
              The Help Center
            </h3>
            <p className="text-gray-600 mb-8 leading-relaxed">
              A safe, private, and intelligent dashboard tailored to each Finder. Track progress, access resources, and receive guided suggestions from Scout to accelerate personal and professional transformation.
            </p>
            <div className="space-y-4">
              {personalFeatures.map((feature, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Business Resources */}
          <div className="bg-gray-50 rounded-3xl p-8 lg:p-10">
            <h3 className="text-2xl lg:text-3xl font-bold text-gmh-slate mb-6">
              The Business Resources
            </h3>
            <p className="text-gray-600 mb-8 leading-relaxed">
              A professional hub for mentors designed to support growth as teachers, coaches, and leaders. Beyond monetization, this is about mastery, credibility, and leaving a legacy of guidance.
            </p>
            <div className="space-y-4">
              {mentorFeatures.map((feature, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center">
          <Button
            onClick={() => navigate("/academy")}
            className="bg-gmh-amber hover:bg-gmh-amber/90 text-white px-8 py-4 text-lg font-semibold rounded-full min-w-[240px]"
          >
            Explore the Academies
          </Button>
        </div>
      </div>
    </section>
  );
};