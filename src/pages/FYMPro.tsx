import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Users, Star, CheckCircle, ArrowRight, Sparkles, Target } from "lucide-react";

const FYMPro = () => {
  const features = [
    {
      icon: Star,
      title: "Priority Matching",
      description: "Get matched with top-tier mentors within 24 hours with our advanced AI algorithms",
      highlight: true
    },
    {
      icon: Users,
      title: "Unlimited Sessions",
      description: "No limits on mentoring sessions - grow at your own pace with full flexibility"
    },
    {
      icon: Star,
      title: "Executive Mentors",
      description: "Access to C-level executives and industry leaders not available to standard members"
    },
    {
      icon: Target,
      title: "Personal Success Manager",
      description: "Dedicated support specialist to optimize your mentorship journey and track progress"
    },
    {
      icon: Sparkles,
      title: "Exclusive Events",
      description: "VIP access to private networking events, masterclasses, and industry summits"
    },
    {
      icon: Crown,
      title: "Pro Badge",
      description: "Distinguished profile badge that showcases your commitment to professional growth"
    }
  ];

  const plans = [
    {
      name: "FYM Standard",
      price: "Free",
      period: "",
      description: "Perfect for getting started with mentorship",
      features: [
        "Basic mentor matching",
        "2 sessions per month",
        "Community access",
        "Standard support"
      ],
      buttonText: "Current Plan",
      popular: false
    },
    {
      name: "GMH Pro",
      price: "$99",
      period: "per month",
      description: "Accelerate your growth with premium features",
      features: [
        "Priority mentor matching",
        "Unlimited sessions",
        "Executive mentor access",
        "Personal success manager",
        "Exclusive events access",
        "Advanced analytics",
        "Pro profile badge",
        "24/7 priority support"
      ],
      buttonText: "Upgrade to Pro",
      popular: true
    },
    {
      name: "FYM Enterprise",
      price: "Custom",
      period: "pricing",
      description: "Tailored solutions for organizations",
      features: [
        "All Pro features",
        "Team management tools",
        "Custom integrations",
        "Dedicated account manager",
        "White-label options",
        "Advanced reporting"
      ],
      buttonText: "Contact Sales",
      popular: false
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      title: "VP of Engineering",
      company: "TechCorp",
      quote: "GMH Pro transformed my career trajectory. The executive mentors and priority matching helped me land my dream role in just 3 months.",
      avatar: "SJ"
    },
    {
      name: "Michael Chen",
      title: "Product Manager",
      company: "Innovation Labs",
      quote: "The unlimited sessions and personal success manager made all the difference. I've grown more in 6 months than in the previous 2 years.",
      avatar: "MC"
    },
    {
      name: "Elena Rodriguez",
      title: "Startup Founder",
      company: "GrowthCo",
      quote: "Access to C-level executives through GMH Pro was invaluable for scaling my startup. The exclusive events opened doors I never knew existed.",
      avatar: "ER"
    }
  ];

  const stats = [
    { value: "3x", label: "Faster Goal Achievement" },
    { value: "95%", label: "Member Satisfaction" },
    { value: "2,500+", label: "Pro Members" },
    { value: "48hr", label: "Average Match Time" }
  ];

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32 md:pt-36">
        {/* Hero Section */}
        <section className="py-20 bg-gradient-hero text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('/placeholder.svg')] opacity-10"></div>
          <div className="container mx-auto px-4 relative">
            <div className="text-center">
              <div className="flex items-center justify-center gap-3 mb-6">
                <Crown className="w-12 h-12 text-gmh-amber" />
                <Badge className="bg-gmh-amber text-gmh-slate font-bold px-4 py-2 text-lg">PRO</Badge>
              </div>
              <h1 className="text-6xl font-bold mb-6">GMH Pro</h1>
              <p className="text-2xl mb-8 opacity-90 max-w-3xl mx-auto">
                Unlock your full potential with premium mentorship features designed for ambitious professionals
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="hero" size="lg" className="bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate font-bold">
                  Start 14-Day Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-gmh-slate">
                  Watch Demo
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-muted-light">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-4 gap-8 text-center">
              {stats.map((stat, index) => (
                <div key={index}>
                  <div className="text-4xl font-bold text-gmh-amber mb-2">{stat.value}</div>
                  <div className="text-gmh-slate font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-gmh-slate text-center mb-4">Exclusive Pro Features</h2>
            <p className="text-xl text-gray-600 text-center mb-12 max-w-2xl mx-auto">
              Everything you need to accelerate your career and achieve your goals faster
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <Card key={index} className={`p-6 hover:shadow-lg transition-all duration-300 ${feature.highlight ? 'border-gmh-amber border-2 bg-gradient-to-br from-gmh-amber/5 to-transparent' : ''}`}>
                  {feature.highlight && (
                    <Badge className="bg-gmh-amber text-gmh-slate mb-4">Most Popular</Badge>
                  )}
                  <div className="w-16 h-16 bg-gmh-amber rounded-full flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-3 text-center">{feature.title}</h3>
                  <p className="text-gray-600 text-center">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-16 bg-muted-light">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gmh-slate mb-4">Choose Your Plan</h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Upgrade to Pro and unlock the full potential of mentorship
              </p>
            </div>
            <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {plans.map((plan, index) => (
                <Card key={index} className={`p-8 relative ${plan.popular ? 'border-gmh-amber border-2 scale-105' : ''}`}>
                  {plan.popular && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gmh-amber text-gmh-slate font-bold px-6 py-2">
                      Most Popular
                    </Badge>
                  )}
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-gmh-slate mb-2">{plan.name}</h3>
                    <div className="text-5xl font-bold text-gmh-amber mb-2">{plan.price}</div>
                    {plan.period && <div className="text-gray-600">{plan.period}</div>}
                    <p className="text-sm text-gray-600 mt-2">{plan.description}</p>
                  </div>
                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-gmh-amber flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className={`w-full ${plan.popular ? 'bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate' : ''}`} 
                    variant={plan.popular ? 'default' : 'outline'}
                    size="lg"
                  >
                    {plan.buttonText}
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-gmh-slate text-center mb-12">What Pro Members Say</h2>
            <div className="grid lg:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-gmh-amber rounded-full flex items-center justify-center">
                      <span className="text-white font-bold">{testimonial.avatar}</span>
                    </div>
                    <div>
                      <div className="font-semibold text-gmh-slate">{testimonial.name}</div>
                      <div className="text-sm text-gray-600">{testimonial.title}</div>
                      <div className="text-sm text-gmh-amber">{testimonial.company}</div>
                    </div>
                  </div>
                  <p className="text-gray-700 italic">"{testimonial.quote}"</p>
                  <div className="flex items-center gap-1 mt-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-gmh-amber text-gmh-amber" />
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-hero text-white">
          <div className="container mx-auto px-4 text-center">
            <Crown className="w-16 h-16 text-gmh-amber mx-auto mb-6" />
            <h2 className="text-4xl font-bold mb-6">Ready to Go Pro?</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Join thousands of ambitious professionals who have accelerated their careers with GMH Pro
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="hero" size="lg" className="bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate font-bold text-lg px-8">
                Start Free Trial
                <Sparkles className="w-5 h-5 ml-2" />
              </Button>
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-gmh-slate text-lg px-8">
                Learn More
              </Button>
            </div>
            <p className="text-sm opacity-75 mt-4">No credit card required • Cancel anytime</p>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default FYMPro;