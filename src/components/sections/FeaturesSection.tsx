import { Brain, Users, Trophy, Target, Sparkles, Globe } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const FeaturesSection = () => {
  const features = [
    {
      icon: Brain,
      title: "Scout AI Matching",
      description: "Our advanced AI-powered algorithm matches you with mentors who align with your specific goals, interests, and learning style for maximum impact.",
      color: "text-gmh-amber",
      bgColor: "bg-gmh-amber/10"
    },
    {
      icon: Users,
      title: "Help Center",
      description: "Access your personalized learning hub that tracks your progress, provides self-assessments, and guides you through your development journey.",
      color: "text-gmh-slate",
      bgColor: "bg-gmh-slate/10"
    },
    {
      icon: Trophy,
      title: "Business Resources",
      description: "Mentors get their own dedicated space with business tools, content management, client relationships, and marketing assistance to grow their practice.",
      color: "text-gmh-amber",
      bgColor: "bg-gmh-amber/10"
    },
    {
      icon: Target,
      title: "Swipe to Connect",
      description: "Discover mentors through an fun, Tinder-style interface that learns from your preferences and improves recommendations over time.",
      color: "text-gmh-slate",
      bgColor: "bg-gmh-slate/10"
    },
    {
      icon: Sparkles,
      title: "Impact Map (I AM)",
      description: "Visualize your global impact and see how our community is growing worldwide, connecting humans across cultures and continents.",
      color: "text-gmh-amber",
      bgColor: "bg-gmh-amber/10"
    },
    {
      icon: Globe,
      title: "Partners",
      description: "Join our exclusive community of 333 Partners with advisor privileges, highest affiliate rates, and direct access to founders.",
      color: "text-gmh-slate",
      bgColor: "bg-gmh-slate/10"
    }
  ];

  return (
    <section className="py-20 bg-gradient-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gmh-slate mb-6">
            Why Choose Get Myself Help?
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            We're revolutionizing the way people connect with mentors through our unique 
            reverse-engineered approach powered by Scout AI
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="group hover:shadow-elegant transition-all duration-300 hover:-translate-y-2 bg-gradient-card border-border">
              <CardContent className="p-8">
                <div className={`w-16 h-16 ${feature.bgColor} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`w-8 h-8 ${feature.color}`} />
                </div>
                
                <h3 className="text-xl font-semibold text-gmh-slate mb-4">
                  {feature.title}
                </h3>
                
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl md:text-4xl font-bold text-gmh-slate mb-2">1B+</div>
            <div className="text-muted-foreground">Vision: Users Globally</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-bold text-gmh-amber mb-2">333</div>
            <div className="text-muted-foreground">Partners</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-bold text-gmh-slate mb-2">12+</div>
            <div className="text-muted-foreground">Languages Supported</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-bold text-gmh-amber mb-2">∞</div>
            <div className="text-muted-foreground">Human Potential</div>
          </div>
        </div>
      </div>
    </section>
  );
};