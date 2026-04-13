import { useNavigate } from "react-router-dom";
import { GraduationCap, Star, Diamond } from "lucide-react";
import { Button } from "@/components/ui/button";


export const WhoItsForSection = () => {
  const navigate = useNavigate();
  const userTypes = [
    {
      icon: GraduationCap,
      emoji: "🎓",
      title: "Finders",
      description: "Seeking clarity, career change, personal transformation",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      ctaText: "Start as a Finder",
      ctaVariant: "outline" as const
    },
    {
      icon: Star,
      emoji: "🌟", 
      title: "Mentors",
      description: "Ready to guide, grow visibility, build a business",
      color: "text-gmh-amber",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
      ctaText: "Apply to Become a Mentor",
      ctaVariant: "default" as const
    },
    {
      icon: Diamond,
      emoji: "💎",
      title: "Partners", 
      description: "Visionaries who shape the future of GMH",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      ctaText: "Join Partners",
      ctaVariant: "navy" as const
    }
  ];

  return (
    <section className="py-20 bg-gradient-subtle">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          {/* Headline */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gmh-slate mb-8">
            A Platform for Every Stage of Your Growth
          </h2>
        </div>

        {/* Three Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {userTypes.map((type, index) => {
            const IconComponent = type.icon;
            return (
              <div key={index} className={`bg-white rounded-2xl p-8 shadow-card hover:shadow-elegant transition-all duration-300 border-2 ${type.borderColor} group hover:scale-105`}>
                {/* Icon */}
                <div className={`w-16 h-16 ${type.bgColor} rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300`}>
                  <div className="text-3xl">{type.emoji}</div>
                </div>

                {/* Title */}
                <h3 className={`text-2xl font-bold mb-4 text-center ${type.color}`}>
                  {type.title}
                </h3>

                {/* Description */}
                <p className="text-gmh-slate/70 text-center mb-6 leading-relaxed">
                  {type.description}
                </p>

                {/* CTA Button */}
                <div className="text-center">
                  <Button 
                    variant={type.ctaVariant}
                    className="w-full"
                    onClick={() => {
                      if (type.title === "Finders") {
                        navigate("/signup");
                      } else if (type.title === "Mentors") {
                        navigate("/mentor-profile");
                      } else if (type.title === "Partners") {
                        navigate("/founding-members");
                      }
                    }}
                  >
                    {type.ctaText}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Important Note */}
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-white rounded-xl p-6 shadow-card border border-border">
            <p className="text-gmh-slate font-medium text-lg">
              <span className="text-gmh-amber font-bold">Note:</span> Everyone starts as a Finder. 
              Mentors must apply and be approved.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};