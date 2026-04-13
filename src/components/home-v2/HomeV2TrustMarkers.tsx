import { Shield, Brain, Users, Lock, Heart, Lightbulb } from "lucide-react";

export const HomeV2TrustMarkers = () => {
  const markers = [
    {
      icon: Brain,
      label: "Ethical AI Matching"
    },
    {
      icon: Lock,
      label: "Private by Default"
    },
    {
      icon: Users,
      label: "Curated Communities"
    },
    {
      icon: Heart,
      label: "Values-First Approach"
    },
    {
      icon: Shield,
      label: "Safe Containers"
    },
    {
      icon: Lightbulb,
      label: "Human Intelligence"
    }
  ];

  return (
    <section className="py-16 bg-gmh-slate/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 lg:gap-16">
          {markers.map((marker, index) => {
            const IconComponent = marker.icon;
            return (
              <div 
                key={index}
                className="flex items-center gap-3 text-gmh-slate/70"
              >
                <IconComponent className="h-5 w-5 text-gmh-amber" />
                <span className="text-sm font-medium whitespace-nowrap">{marker.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
