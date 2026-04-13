import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Gift, Star, Users, Heart, CheckCircle, Crown, Award, Brain } from "lucide-react";

const Benefits = () => {
  const membershipBenefits = [
    {
      icon: Users,
      title: "Global Network Access",
      description: "Connect with over 15,000 mentors and mentees across 120 countries",
      category: "Community"
    },
    {
      icon: Brain,
      title: "AI-Powered Matching",
      description: "Get matched with the perfect mentor using our advanced AI algorithms",
      category: "Technology"
    },
    {
      icon: Star,
      title: "Quality Assurance",
      description: "All mentors are vetted and verified industry professionals",
      category: "Quality"
    },
    {
      icon: Heart,
      title: "Personal Growth",
      description: "Track your progress and celebrate milestones on your journey",
      category: "Development"
    }
  ];

  const tierBenefits = [
    {
      tier: "Free Member",
      icon: Users,
      benefits: [
        "Access to mentor directory",
        "2 matching requests per month",
        "Community forum access",
        "Basic profile creation",
        "Standard support"
      ],
      highlighted: false
    },
    {
      tier: "Pro Member",
      icon: Crown,
      benefits: [
        "Unlimited matching requests",
        "Priority mentor access",
        "Advanced analytics dashboard",
        "Exclusive events access",
        "Personal success manager",
        "24/7 priority support",
        "Pro badge on profile"
      ],
      highlighted: true
    },
    {
      tier: "Enterprise",
      icon: Award,
      benefits: [
        "All Pro features",
        "Team management tools",
        "Custom integrations",
        "White-label options",
        "Dedicated account manager",
        "Advanced reporting suite"
      ],
      highlighted: false
    }
  ];

  const exclusivePerks = [
    {
      title: "Monthly Expert Webinars",
      description: "Live sessions with industry leaders sharing insights and strategies",
      icon: "🎯"
    },
    {
      title: "Career Resource Library",
      description: "Access to templates, guides, and tools for career advancement",
      icon: "📚"
    },
    {
      title: "Networking Events",
      description: "Exclusive in-person and virtual networking opportunities",
      icon: "🤝"
    },
    {
      title: "Achievement Badges",
      description: "Earn recognition for completing mentorship milestones",
      icon: "🏆"
    },
    {
      title: "Early Access",
      description: "Be first to try new features and platform updates",
      icon: "⚡"
    },
    {
      title: "Community Recognition",
      description: "Featured member spotlights and success story features",
      icon: "⭐"
    }
  ];

  const successMetrics = [
    { metric: "87%", description: "of members report career advancement within 6 months" },
    { metric: "92%", description: "satisfaction rate among active members" },
    { metric: "76%", description: "receive promotion or role change within 1 year" },
    { metric: "94%", description: "would recommend our platform to colleagues" }
  ];

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32 md:pt-36">
        {/* Hero Section */}
        <section className="py-20 bg-gradient-hero text-white">
          <div className="container mx-auto px-4 text-center">
            <Gift className="w-16 h-16 text-gmh-amber mx-auto mb-6" />
            <h1 className="text-5xl font-bold mb-6">Membership Benefits</h1>
            <p className="text-xl max-w-3xl mx-auto opacity-90">
              Discover all the amazing benefits and perks that come with being part of the Get Myself Help community
            </p>
          </div>
        </section>

        {/* Core Benefits */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-12">Core Platform Benefits</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {membershipBenefits.map((benefit, index) => (
                <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow">
                  <div className="w-16 h-16 bg-gmh-amber rounded-full flex items-center justify-center mx-auto mb-4">
                    <benefit.icon className="w-8 h-8 text-white" />
                  </div>
                  <Badge variant="secondary" className="mb-3">{benefit.category}</Badge>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-3">{benefit.title}</h3>
                  <p className="text-gray-600">{benefit.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Tier Comparison */}
        <section className="py-16 bg-muted-light">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-12">Benefits by Membership Tier</h2>
            <div className="grid lg:grid-cols-3 gap-8">
              {tierBenefits.map((tier, index) => (
                <Card key={index} className={`p-6 ${tier.highlighted ? 'border-gmh-amber border-2 bg-white' : ''}`}>
                  {tier.highlighted && (
                    <Badge className="bg-gmh-amber text-gmh-slate mb-4 w-full justify-center">
                      Most Popular
                    </Badge>
                  )}
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-gmh-amber rounded-full flex items-center justify-center mx-auto mb-4">
                      <tier.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gmh-slate">{tier.tier}</h3>
                  </div>
                  <ul className="space-y-3 mb-6">
                    {tier.benefits.map((benefit, benefitIndex) => (
                      <li key={benefitIndex} className="flex items-start gap-3">
                        <CheckCircle className="w-5 h-5 text-gmh-amber flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className={`w-full ${tier.highlighted ? 'bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate' : ''}`}
                    variant={tier.highlighted ? 'default' : 'outline'}
                  >
                    {tier.tier === 'Free Member' ? 'Current Plan' : 
                     tier.tier === 'Pro Member' ? 'Upgrade to Pro' : 'Contact Sales'}
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Exclusive Perks */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-12">Exclusive Member Perks</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {exclusivePerks.map((perk, index) => (
                <Card key={index} className="p-6 hover:shadow-md transition-shadow">
                  <div className="text-4xl mb-4">{perk.icon}</div>
                  <h3 className="text-lg font-semibold text-gmh-slate mb-2">{perk.title}</h3>
                  <p className="text-gray-600">{perk.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Success Metrics */}
        <section className="py-16 bg-muted-light">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-12">Member Success Statistics</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {successMetrics.map((stat, index) => (
                <Card key={index} className="p-6 text-center hover:shadow-md transition-shadow">
                  <div className="text-4xl font-bold text-gmh-amber mb-4">{stat.metric}</div>
                  <p className="text-gray-700">{stat.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Value Proposition */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl font-bold text-gmh-slate mb-6">Why Choose Get Myself Help?</h2>
              <div className="grid md:grid-cols-2 gap-8 text-left">
                <div>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-4">Proven Results</h3>
                  <p className="text-gray-600 mb-6">
                    Our members consistently achieve their career goals faster than those going it alone. 
                    With personalized guidance and expert support, you'll accelerate your professional growth.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-4">Quality Mentors</h3>
                  <p className="text-gray-600 mb-6">
                    Every mentor in our network is carefully vetted and verified. You'll connect with 
                    experienced professionals who are passionate about helping others succeed.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-4">Flexible Learning</h3>
                  <p className="text-gray-600 mb-6">
                    Learn at your own pace with flexible scheduling and multiple communication options. 
                    Whether you prefer video calls, messages, or in-person meetings, we've got you covered.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-4">Ongoing Support</h3>
                  <p className="text-gray-600 mb-6">
                    Our dedicated support team is here to help you every step of the way. From technical 
                    issues to mentorship advice, we're committed to your success.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-gradient-hero text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-6">Ready to Unlock These Benefits?</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Accelerate your career with the power of meaningful mentorship
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="hero" size="lg" className="bg-gmh-amber hover:bg-gmh-amber/90">
                Get Started Free
              </Button>
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-gmh-slate">
                Upgrade to Pro
              </Button>
            </div>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default Benefits;