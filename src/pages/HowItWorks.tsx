import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { UserPlus, Search, MessageSquare, Trophy, ArrowRight, Star, Shield, Clock, MapPin, CreditCard, Headphones } from "lucide-react";

const HowItWorks = () => {
  const navigate = useNavigate();

  const steps = [
    {
      step: "01",
      icon: Search,
      title: "Search for a Service",
      description: "Tell us what you need — painting, plumbing, remodeling, or anything else.",
      details: [
        "Type in the service you need",
        "Filter by location, rating, and availability",
        "Browse detailed pro profiles"
      ]
    },
    {
      step: "02",
      icon: Star,
      title: "Compare & Choose",
      description: "Review ratings, portfolios, and verified reviews to find the right pro.",
      details: [
        "Read real customer reviews",
        "View past project photos",
        "Compare pricing and availability"
      ]
    },
    {
      step: "03",
      icon: MessageSquare,
      title: "Connect & Discuss",
      description: "Reach out directly to discuss your project and get a quote.",
      details: [
        "Send a message with project details",
        "Get a response within hours",
        "Agree on scope, timeline, and pricing"
      ]
    },
    {
      step: "04",
      icon: Trophy,
      title: "Get the Job Done",
      description: "Your pro completes the work, and you leave a review to help others.",
      details: [
        "Pro completes your project",
        "Rate and review the experience",
        "Build lasting relationships with trusted pros"
      ]
    }
  ];

  const features = [
    {
      icon: Shield,
      title: "Verified Professionals",
      description: "Every pro on GMH is vetted and verified so you can hire with confidence."
    },
    {
      icon: Star,
      title: "Real Reviews",
      description: "Honest ratings and reviews from real customers who've hired these pros."
    },
    {
      icon: MapPin,
      title: "Local Results",
      description: "Find service professionals right in your area, ready to help today."
    },
    {
      icon: CreditCard,
      title: "Transparent Pricing",
      description: "No hidden fees. Pros set their rates and you agree before any work begins."
    },
    {
      icon: Clock,
      title: "Fast Connections",
      description: "Most pros respond within hours, so your project gets started quickly."
    },
    {
      icon: Headphones,
      title: "Dedicated Support",
      description: "Our team is here to help if anything goes wrong with your experience."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        {/* Hero */}
        <section className="pt-[72px]">
          <div className="bg-gradient-to-br from-gmh-slate via-gmh-slate-light to-[hsl(215,28%,22%)] py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center">
              <Badge className="bg-gmh-emerald/20 text-gmh-emerald border-gmh-emerald/30 mb-6">
                How It Works
              </Badge>
              <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6">
                Finding Help Has<br />Never Been Easier
              </h1>
              <p className="text-xl text-white/70 mb-8 leading-relaxed max-w-3xl mx-auto">
                Four simple steps to connect with the perfect service professional for your project.
              </p>
              <Button
                onClick={() => navigate('/directory')}
                className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white font-semibold rounded-full px-8 h-12 text-base"
              >
                Find a Pro Now
              </Button>
            </div>
          </div>
        </section>

        {/* Steps */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="space-y-16">
              {steps.map((step, index) => (
                <div key={index} className={`flex flex-col lg:flex-row items-center gap-8 ${index % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
                  <div className="flex-1">
                    <Card className="p-8 border hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center mb-6">
                        <div className="w-14 h-14 bg-gmh-emerald rounded-2xl flex items-center justify-center mr-4">
                          <step.icon className="w-7 h-7 text-white" />
                        </div>
                        <div>
                          <div className="text-2xl font-extrabold text-gmh-emerald mb-0.5">
                            {step.step}
                          </div>
                          <h3 className="text-xl font-bold text-foreground">
                            {step.title}
                          </h3>
                        </div>
                      </div>
                      <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                        {step.description}
                      </p>
                      <ul className="space-y-3">
                        {step.details.map((detail, detailIndex) => (
                          <li key={detailIndex} className="flex items-center text-foreground/70">
                            <ArrowRight className="w-4 h-4 text-gmh-emerald mr-3 flex-shrink-0" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  </div>
                  <div className="flex-1 text-center">
                    <div className="text-8xl md:text-9xl font-extrabold text-muted/80">
                      {step.step}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-muted/50">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
                Why Choose GMH
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to find and hire the right service professional.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <Card key={index} className="p-6 border hover:shadow-md transition-all duration-300">
                  <div className="w-10 h-10 rounded-lg bg-gmh-emerald/10 flex items-center justify-center mb-4">
                    <feature.icon className="w-5 h-5 text-gmh-emerald" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed text-sm">
                    {feature.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-gmh-slate">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-6">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-white/70 mb-8 leading-relaxed">
              Find the perfect service professional for your next project.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => navigate('/directory')}
                className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white font-semibold rounded-full px-8 h-12 text-base"
              >
                Find a Pro
              </Button>
              <Button
                onClick={() => navigate('/get-started')}
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 rounded-full px-8 h-12 text-base"
              >
                List Your Business
              </Button>
            </div>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default HowItWorks;
