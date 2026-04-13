import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "react-router-dom";

import { 
  CheckCircle, 
  Star, 
  Zap, 
  Crown, 
  Users,
  MessageCircle,
  Calendar,
  Target,
  Brain,
  Shield
} from "lucide-react";

export const PricingSection = () => {
  const navigate = useNavigate();

  const plans = [
    {
      name: "Free Explorer",
      price: "Free",
      period: "Forever",
      description: "Perfect for getting started with mentorship",
      popular: false,
      features: [
        "Browse mentor profiles",
        "Basic AI matching",
        "1 mentor connection/month",
        "Community access",
        "Basic progress tracking",
        "Email support"
      ],
      limitations: [
        "Limited to 1 active mentor relationship",
        "Basic matching algorithm",
        "No priority support"
      ],
      cta: "Start Free",
      variant: "outline" as const
    },
    {
      name: "Growth Accelerator",
      price: "$29",
      period: "/month",
      description: "For serious learners ready to accelerate their growth",
      popular: true,
      features: [
        "Everything in Free",
        "Unlimited mentor connections",
        "Advanced AI matching with personality analysis", 
        "Priority mentor matching",
        "Goal tracking & analytics",
        "1-on-1 video sessions",
        "Personalized learning paths",
        "Priority support",
        "Early access to new features"
      ],
      limitations: [],
      cta: "Start Growing",
      variant: "hero" as const
    },
    {
      name: "Professional Elite",
      price: "$99",
      period: "/month",
      description: "For executives and leaders seeking transformation",
      popular: false,
      features: [
        "Everything in Growth",
        "Executive mentor network access",
        "Dedicated account manager",
        "Custom mentorship programs",
        "Leadership assessments",
        "360-degree feedback tools",
        "Unlimited video sessions",
        "White-glove onboarding",
        "Phone & chat support"
      ],
      limitations: [],
      cta: "Go Elite",
      variant: "gold-glow" as const
    }
  ];

  const addOns = [
    {
      name: "1-on-1 Deep Dive Session",
      price: "$149",
      description: "90-minute intensive session with top-tier mentor",
      icon: MessageCircle
    },
    {
      name: "Career Assessment Pro",
      price: "$79", 
      description: "Comprehensive personality & skills analysis",
      icon: Target
    },
    {
      name: "Priority Mentor Matching",
      price: "$39",
      description: "Get matched with mentors within 24 hours",
      icon: Target
    }
  ];

  const testimonials = [
    {
      text: "The Growth plan transformed my career trajectory. The AI matching connected me with Sarah who helped me land my dream job at Google.",
      author: "Marcus Kim",
      role: "Software Engineer at Google",
      rating: 5
    },
    {
      text: "As a CEO, the Elite plan gives me access to world-class mentors and the support I need to scale my company effectively.",
      author: "Jennifer Rodriguez", 
      role: "CEO, InnovateAI",
      rating: 5
    }
  ];

  return (
    <section className="py-24 bg-gradient-subtle">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-gmh-amber text-white">
            Transparent Pricing
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-gmh-slate mb-6">
            Invest in Your <span className="text-gmh-amber">Future</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Choose the perfect plan for your growth journey. Upgrade or downgrade anytime, 
            with no hidden fees or long-term commitments.
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Shield className="h-4 w-4 text-green-500" />
            <span>30-day money-back guarantee</span>
          </div>
        </div>

        {/* Main Plans */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, index) => (
            <Card 
              key={plan.name} 
              className={`relative ${
                plan.popular 
                  ? 'ring-2 ring-gmh-amber shadow-gold-glow scale-105 transform' 
                  : 'hover:shadow-elegant'
              } transition-all duration-300`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-gmh-amber text-white px-6 py-1 text-sm">
                    <Star className="h-3 w-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-8">
                <CardTitle className="text-2xl font-bold text-gmh-slate mb-2">
                  {plan.name}
                </CardTitle>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-gmh-amber">{plan.price}</span>
                  {plan.period && (
                    <span className="text-muted-foreground ml-1">{plan.period}</span>
                  )}
                </div>
                <p className="text-muted-foreground text-sm">
                  {plan.description}
                </p>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Features */}
                <div className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <Button
                  variant={plan.variant}
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    navigate('/signup');
                  }}
                >
                  {plan.cta}
                </Button>

                {/* Trial info */}
                <p className="text-xs text-muted-foreground text-center">
                  {plan.price === "Free" ? "No credit card required" : "Start with 7-day free trial"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Add-ons */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-gmh-slate text-center mb-8">
            Optional Add-ons
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {addOns.map((addon, index) => (
              <Card key={addon.name} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <addon.icon className="h-8 w-8 text-gmh-amber mx-auto mb-4" />
                  <h4 className="font-semibold text-gmh-slate mb-2">{addon.name}</h4>
                  <div className="text-2xl font-bold text-gmh-amber mb-2">{addon.price}</div>
                  <p className="text-sm text-muted-foreground mb-4">{addon.description}</p>
                  <Button variant="outline" size="sm" className="w-full">
                    Add to Plan
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-gmh-slate text-center mb-8">
            What Our Members Say
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-white/70 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <blockquote className="text-muted-foreground mb-4 italic">
                    "{testimonial.text}"
                  </blockquote>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gmh-amber rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {testimonial.author[0]}
                      </span>
                    </div>
                    <div>
                      <div className="font-semibold text-gmh-slate">{testimonial.author}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* FAQ Preview */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-gmh-slate mb-4">
            Questions About Pricing?
          </h3>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            We're here to help you find the perfect plan for your growth journey. 
            Check out our detailed FAQ or speak with our team.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="outline" onClick={() => navigate('/pricing')}>
              View Full Pricing FAQ
            </Button>
            <Button variant="hero" onClick={() => navigate('/contact')}>
              Talk to Sales Team
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};