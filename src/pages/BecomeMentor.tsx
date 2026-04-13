import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Star, Eye, CheckCircle, ArrowRight, DollarSign } from "lucide-react";
import { useNavigate } from "react-router-dom";

const BecomeMentor = () => {
  const navigate = useNavigate();

  const benefits = [
    {
      icon: Eye,
      title: "Get Found by Customers",
      description: "Your business shows up when local customers search for the services you offer. No cold calling required."
    },
    {
      icon: Users,
      title: "Qualified Leads",
      description: "Every customer who contacts you through GMH is actively looking for your service and ready to hire."
    },
    {
      icon: Star,
      title: "Build Your Reputation",
      description: "Collect verified reviews from real customers and stand out from the competition in your area."
    },
    {
      icon: TrendingUp,
      title: "Grow Your Business",
      description: "Expand your customer base with a steady stream of local leads without expensive advertising."
    }
  ];

  const pricingOptions = [
    {
      title: "Monthly Plan",
      price: "$49",
      period: "/month",
      description: "Flat monthly rate for unlimited visibility",
      features: [
        "Full business profile listing",
        "Unlimited customer inquiries",
        "Verified Pro badge",
        "Review collection tools",
        "Priority placement in search"
      ],
      recommended: true
    },
    {
      title: "Pay Per Lead",
      price: "$9",
      period: "/lead",
      description: "Only pay when a customer reaches out",
      features: [
        "Full business profile listing",
        "Pay only for actual leads",
        "Verified Pro badge",
        "Review collection tools",
        "No monthly commitment"
      ],
      recommended: false
    }
  ];

  const process = [
    {
      step: 1,
      title: "Create Your Profile",
      description: "Sign up and tell us about your business, services, service area, and experience."
    },
    {
      step: 2,
      title: "Get Verified",
      description: "We verify your license, insurance, and background so customers can trust you."
    },
    {
      step: 3,
      title: "Choose Your Plan",
      description: "Pick monthly or per-lead pricing — whatever works best for your business."
    },
    {
      step: 4,
      title: "Start Getting Jobs",
      description: "Your profile goes live and local customers start finding and contacting you."
    }
  ];

  const whyList = [
    "No long-term contracts — cancel anytime",
    "Transparent pricing with no hidden fees",
    "Dedicated support for service professionals",
    "Full control over your profile and availability",
    "Built-in tools to manage leads and reviews"
  ];

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32 md:pt-36">
        {/* Hero Section */}
        <section className="py-20 bg-gradient-hero text-white">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge variant="secondary" className="mb-6 px-4 py-2 text-sm bg-white/20 text-white border-white/30">
                  For Service Professionals
                </Badge>
                <h1 className="text-5xl font-bold mb-6">List Your Business on GMH</h1>
                <p className="text-xl mb-8 opacity-90">
                  Get found by customers in your area who need exactly what you offer.
                  Painters, plumbers, remodelers, electricians — if you do the work, we bring the customers.
                </p>
                <Button variant="hero" size="lg" className="bg-gmh-emerald hover:bg-gmh-emerald/90" onClick={() => navigate("/pro-signup")}>
                  List Your Business
                </Button>
              </div>
              <div className="text-center">
                <div className="inline-block bg-white/10 rounded-2xl p-8">
                  <div className="text-4xl font-bold mb-2">1,200+</div>
                  <div className="text-lg opacity-90 mb-6">Service Pros Listed</div>
                  <div className="text-4xl font-bold mb-2">50,000+</div>
                  <div className="text-lg opacity-90">Customer Searches / Month</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-12">Why List on GMH?</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {benefits.map((benefit, index) => (
                <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow">
                  <div className="w-16 h-16 bg-gmh-emerald rounded-full flex items-center justify-center mx-auto mb-4">
                    <benefit.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-3">{benefit.title}</h3>
                  <p className="text-gray-600">{benefit.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-16 bg-muted-light">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gmh-slate mb-4">Simple, Fair Pricing</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Choose the plan that fits your business. No hidden fees, no surprises.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {pricingOptions.map((plan, index) => (
                <Card key={index} className={`p-8 bg-white shadow-lg relative ${plan.recommended ? "border-2 border-gmh-emerald" : ""}`}>
                  {plan.recommended && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gmh-emerald text-white px-4 py-1">
                      Most Popular
                    </Badge>
                  )}
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-gmh-slate mb-2">{plan.title}</h3>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-bold text-gmh-slate">{plan.price}</span>
                      <span className="text-gray-500">{plan.period}</span>
                    </div>
                    <p className="text-gray-600 mt-2">{plan.description}</p>
                  </div>
                  <div className="space-y-3 mb-8">
                    {plan.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-gmh-emerald flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                  <Button
                    className="w-full"
                    size="lg"
                    variant={plan.recommended ? "hero" : "navy-outline"}
                    onClick={() => navigate("/pro-signup")}
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Why GMH for Pros */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
              <div>
                <h2 className="text-3xl font-bold text-gmh-slate mb-6">Built for Service Pros</h2>
                <p className="text-lg text-gray-600 mb-8">
                  We built GMH to make it easy for honest, hardworking professionals to grow their business without overpaying for advertising.
                </p>
                <div className="space-y-4">
                  {whyList.map((item, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-6 h-6 text-gmh-amber flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Card className="p-8 bg-white shadow-lg">
                <div className="text-center">
                  <DollarSign className="w-12 h-12 text-gmh-emerald mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gmh-slate mb-4">Ready to Grow?</h3>
                  <p className="text-gray-600 mb-6">
                    Join over 1,200 service professionals already getting customers through GMH. Setup takes less than 10 minutes.
                  </p>
                  <Button className="w-full" size="lg" onClick={() => navigate("/pro-signup")}>
                    List Your Business
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Process Section */}
        <section className="py-16 bg-muted-light">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-12">How It Works</h2>
            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {process.map((item) => (
                  <div key={item.step} className="text-center">
                    <div className="w-16 h-16 bg-gmh-emerald rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-white font-bold text-xl">{item.step}</span>
                    </div>
                    <h3 className="text-xl font-semibold text-gmh-slate mb-3">{item.title}</h3>
                    <p className="text-gray-600">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-gradient-hero text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-6">Start Getting Customers Today</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              List your business on GMH and let local customers come to you. No contracts, no hassle.
            </p>
            <Button variant="hero" size="lg" className="bg-gmh-emerald hover:bg-gmh-emerald/90" onClick={() => navigate("/pro-signup")}>
              List Your Business Now
            </Button>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default BecomeMentor;
