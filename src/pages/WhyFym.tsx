import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, DollarSign, MapPin, Star, Users, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";

const WhyFym = () => {
  const navigate = useNavigate();

  const reasons = [
    {
      icon: ShieldCheck,
      title: "Verified Professionals",
      description: "Every service pro on GMH is background-checked, licensed, and insured. No guesswork, no risk."
    },
    {
      icon: DollarSign,
      title: "Transparent Pricing",
      description: "Customers pay a small connection fee. Pros choose monthly or per-lead pricing. No hidden costs on either side."
    },
    {
      icon: MapPin,
      title: "Local Focus",
      description: "GMH connects you with professionals who actually work in your neighborhood. Faster service, stronger accountability."
    },
    {
      icon: Star,
      title: "Real Reviews",
      description: "Every review comes from a verified customer interaction. No fake ratings, no paid placements — just honest feedback."
    },
    {
      icon: Users,
      title: "Built for Both Sides",
      description: "Customers get trusted help fast. Pros get real leads without overspending. GMH works because it works for everyone."
    },
    {
      icon: Lock,
      title: "No Contracts or Lock-Ins",
      description: "Service pros can cancel anytime. Customers are never locked in. We earn your trust, not your obligation."
    }
  ];

  const stats = [
    { number: "1,200+", label: "Verified Pros" },
    { number: "50,000+", label: "Monthly Searches" },
    { number: "98%", label: "Customer Satisfaction" },
    { number: "4.8/5", label: "Average Pro Rating" }
  ];

  const comparisons = [
    {
      feature: "Verified & background-checked pros",
      gmh: true,
      others: false
    },
    {
      feature: "Transparent, upfront pricing",
      gmh: true,
      others: false
    },
    {
      feature: "No long-term contracts",
      gmh: true,
      others: false
    },
    {
      feature: "Real reviews from verified customers",
      gmh: true,
      others: false
    },
    {
      feature: "Local-first matching",
      gmh: true,
      others: false
    },
    {
      feature: "Fair pricing for service pros",
      gmh: true,
      others: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main>
        {/* Hero Section */}
        <section className="pt-32 md:pt-36 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6 px-4 py-2 text-sm">
              Why Choose GMH
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-gmh-slate mb-6">
              Why Get Myself Help?
            </h1>
            <p className="text-xl text-gmh-slate/80 mb-8 leading-relaxed max-w-3xl mx-auto">
              Because finding a trusted local pro should not be a gamble.
              GMH makes it simple, transparent, and reliable for customers and service professionals alike.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="hero" size="lg" onClick={() => navigate("/services")}>
                Find a Pro
              </Button>
              <Button variant="navy-outline" size="lg" onClick={() => navigate("/list-business")}>
                List Your Business
              </Button>
            </div>
          </div>
        </section>

        {/* Reasons Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gmh-slate mb-4">
                What Sets GMH Apart
              </h2>
              <p className="text-lg text-gmh-slate/70 max-w-2xl mx-auto">
                We built GMH to fix everything that is broken about finding and hiring local service help.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reasons.map((reason, index) => (
                <Card key={index} className="p-6 bg-gradient-card border-border shadow-card hover:shadow-elegant transition-all duration-300">
                  <div className="w-12 h-12 bg-gradient-gold rounded-full flex items-center justify-center mb-4">
                    <reason.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-3">
                    {reason.title}
                  </h3>
                  <p className="text-gmh-slate/70 leading-relaxed">
                    {reason.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gmh-slate">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                GMH by the Numbers
              </h2>
              <p className="text-lg text-white/80 max-w-2xl mx-auto">
                The results speak for themselves.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-gmh-amber mb-2">
                    {stat.number}
                  </div>
                  <div className="text-white/80 text-lg">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gmh-slate mb-4">
                GMH vs. the Rest
              </h2>
              <p className="text-lg text-gmh-slate/70 max-w-2xl mx-auto">
                See how GMH stacks up against other ways to find service pros.
              </p>
            </div>
            <Card className="overflow-hidden border-border shadow-elegant">
              <div className="grid grid-cols-3 bg-gmh-slate text-white font-semibold text-center">
                <div className="p-4 text-left">Feature</div>
                <div className="p-4">GMH</div>
                <div className="p-4">Others</div>
              </div>
              {comparisons.map((row, index) => (
                <div key={index} className={`grid grid-cols-3 text-center ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}`}>
                  <div className="p-4 text-left text-gmh-slate font-medium">{row.feature}</div>
                  <div className="p-4 text-gmh-emerald font-bold text-lg">Yes</div>
                  <div className="p-4 text-gray-400 font-bold text-lg">No</div>
                </div>
              ))}
            </Card>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-hero">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Try a Better Way?
            </h2>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              Whether you need help or you are the help, GMH is built for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="hero" size="lg" onClick={() => navigate("/services")}>
                Find a Pro
              </Button>
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-gmh-slate" onClick={() => navigate("/list-business")}>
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

export default WhyFym;
