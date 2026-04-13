import { Button } from "@/components/ui/button";
import { CheckCircle, Users, BookOpen, ShoppingBag, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const PlatformSection = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: CheckCircle,
      title: "AI Matching",
      description: "Aligned mentorship powered by intelligent matching.",
      color: "bg-gmh-amber text-white"
    },
    {
      icon: BookOpen,
      title: "Dual Academies", 
      description: "Personalized learning paths for Finders & Mentors.",
      color: "bg-blue-600 text-white"
    },
    {
      icon: ShoppingBag,
      title: "Marketplace",
      description: "Access content, courses, and events in one place.",
      color: "bg-blue-600 text-white"
    },
    {
      icon: FileText,
      title: "Mentor Pages",
      description: "Public Mentor profiles — no website needed.",
      color: "bg-gmh-amber text-white"
    }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-gmh-slate mb-8 max-w-4xl mx-auto leading-tight">
            The Platform for Unlocking Human Potential
          </h2>
          <p className="text-lg text-gray-600 max-w-4xl mx-auto leading-relaxed">
            Get Myself Help is not just another networking site. We are pioneering a conscious, AI-guided platform designed to honor the uniqueness of every individual. Our tailored approach recognizes that every Finder and every Mentor has their own path - their own story, values, and purpose. Unlike traditional platforms that rely on surface-level skills or generic categories, Get Myself Help creates connections based on resonance, shared goals, and meaningful alignment. And because growth extends beyond people, we also match you with the services, products, and tools that truly support your journey. This is what makes Get Myself Help so different - it's mentorship, reimagined as a personalized movement for human potential.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={feature.title} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className={`w-16 h-16 rounded-full ${feature.color} flex items-center justify-center mb-6`}>
                <feature.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gmh-slate mb-4">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};