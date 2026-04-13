import { Button } from "@/components/ui/button";
import { Brain, BookOpen, Globe, Map, ShoppingBag, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const WhyChooseFymSection = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Brain,
      title: "Scout AI Matching",
      description: "Our ethical AI guide that illuminates connections, ensuring every match is aligned and meaningful."
    },
    {
      icon: BookOpen,
      title: "Dual Academies", 
      description: "Help Center for Finders and Business Resources for guides — both tailored to unique growth paths."
    },
    {
      icon: Globe,
      title: "Public Mentor Pages",
      description: "A professional web presence for mentors — no website needed, instantly visible to Finders worldwide."
    },
    {
      icon: Map,
      title: "Impact Map",
      description: "Visualize mentorship impact across the globe — track growth, guidance, and transformation in real time."
    },
    {
      icon: ShoppingBag,
      title: "Marketplace & Events",
      description: "Access courses, content, and live events created by mentors and aligned with your growth goals."
    },
    {
      icon: Users,
      title: "Global Community",
      description: "Connect with a worldwide network of conscious mentors and ambitious Finders, united in purposeful growth."
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-gmh-slate mb-8">
            Why Choose <span className="text-blue-600">Get Myself Help</span>?
          </h2>
          <div className="max-w-5xl mx-auto text-lg text-gray-600 leading-relaxed space-y-4">
            <p>
              We're not just launching another platform — we're igniting a mentorship revolution. With years of preparation, careful planning, and visionary design, Get Myself Help begins with a powerful foundation of features — and this is only the beginning of our growth journey.
            </p>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => (
            <div key={index} className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                <feature.icon className="w-8 h-8 text-blue-600" />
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

        {/* Bottom Message */}
        <div className="text-center">
          <p className="text-lg text-gray-600 max-w-4xl mx-auto mb-8 leading-relaxed">
            This is just the beginning. With a treasure of features in development — from advanced AI recommendations to a global mentorship campus — GMH is built to evolve, expand, and serve humanity for decades to come. We have been preparing for years, and the time is now.
          </p>
          
          <Button
            onClick={() => navigate("/about")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 text-lg font-semibold rounded-full"
          >
            Discover GMH's Full Power
          </Button>
        </div>
      </div>
    </section>
  );
};