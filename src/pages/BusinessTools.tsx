import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Users, Target, TrendingUp, Calendar, FileText, Settings } from "lucide-react";

const BusinessTools = () => {
  const tools = [
    {
      icon: BarChart3,
      title: "Analytics Dashboard",
      description: "Track engagement, success rates, and ROI of your mentorship programs",
      features: ["Real-time metrics", "Custom reports", "Performance insights", "Data export"]
    },
    {
      icon: Users,
      title: "Team Management",
      description: "Organize and manage mentorship programs across your organization",
      features: ["Bulk enrollment", "Role management", "Progress tracking", "Team insights"]
    },
    {
      icon: Target,
      title: "Goal Alignment",
      description: "Align individual mentorship goals with business objectives",
      features: ["OKR integration", "Goal templates", "Progress monitoring", "Success metrics"]
    },
    {
      icon: Calendar,
      title: "Program Scheduling",
      description: "Schedule and coordinate mentorship sessions across time zones",
      features: ["Smart scheduling", "Calendar sync", "Automated reminders", "Time zone support"]
    }
  ];

  const integrations = [
    { name: "Slack", description: "Direct integration with team communication" },
    { name: "Microsoft Teams", description: "Seamless workflow integration" },
    { name: "HRIS Systems", description: "Employee data synchronization" },
    { name: "Learning Platforms", description: "Connect with existing L&D tools" },
    { name: "Calendar Apps", description: "Google Calendar & Outlook sync" },
    { name: "Analytics Tools", description: "Enhanced reporting capabilities" }
  ];

  const plans = [
    {
      name: "Starter",
      price: "$99",
      period: "per month",
      description: "Perfect for small teams getting started",
      features: [
        "Up to 50 employees",
        "Basic analytics",
        "Email support",
        "Standard integrations"
      ]
    },
    {
      name: "Professional",
      price: "$299",
      period: "per month",
      description: "Advanced features for growing organizations",
      features: [
        "Up to 500 employees",
        "Advanced analytics",
        "Priority support",
        "Custom integrations",
        "Goal alignment tools"
      ],
      popular: true
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "pricing",
      description: "Scalable solution for large organizations",
      features: [
        "Unlimited employees",
        "Full feature access",
        "Dedicated support",
        "Custom development",
        "White-label options"
      ]
    }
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
                <h1 className="text-5xl font-bold mb-6">Business Tools</h1>
                <p className="text-xl mb-8 opacity-90">
                  Powerful enterprise tools to scale mentorship across your organization and measure real business impact.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button variant="hero" size="lg" className="bg-gmh-amber hover:bg-gmh-amber/90">
                    Start Free Trial
                  </Button>
                  <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-gmh-slate">
                    Book Demo
                  </Button>
                </div>
              </div>
              <div className="text-center">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/10 rounded-lg p-6 backdrop-blur">
                    <div className="text-3xl font-bold mb-2">89%</div>
                    <div className="text-sm opacity-90">Employee Retention</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-6 backdrop-blur">
                    <div className="text-3xl font-bold mb-2">73%</div>
                    <div className="text-sm opacity-90">Faster Promotion</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-6 backdrop-blur">
                    <div className="text-3xl font-bold mb-2">4.2x</div>
                    <div className="text-sm opacity-90">ROI Increase</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-6 backdrop-blur">
                    <div className="text-3xl font-bold mb-2">95%</div>
                    <div className="text-sm opacity-90">Satisfaction Rate</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tools Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-12">Enterprise-Grade Tools</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {tools.map((tool, index) => (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="w-16 h-16 bg-gmh-amber rounded-full flex items-center justify-center mx-auto mb-4">
                    <tool.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-3 text-center">{tool.title}</h3>
                  <p className="text-gray-600 text-center mb-4">{tool.description}</p>
                  <ul className="space-y-2">
                    {tool.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="text-sm text-gray-600 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-gmh-amber rounded-full"></div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Integrations Section */}
        <section className="py-16 bg-muted-light">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gmh-slate mb-4">Seamless Integrations</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Connect with your existing tools and workflows for a unified experience
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {integrations.map((integration, index) => (
                <Card key={index} className="p-6 text-center hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-gmh-amber rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Settings className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gmh-slate mb-2">{integration.name}</h3>
                  <p className="text-sm text-gray-600">{integration.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gmh-slate mb-4">Choose Your Plan</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Flexible pricing options to meet your organization's needs
              </p>
            </div>
            <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {plans.map((plan, index) => (
                <Card key={index} className={`p-8 relative ${plan.popular ? 'border-gmh-amber border-2' : ''}`}>
                  {plan.popular && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gmh-amber text-white">
                      Most Popular
                    </Badge>
                  )}
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-gmh-slate mb-2">{plan.name}</h3>
                    <div className="text-4xl font-bold text-gmh-amber mb-1">{plan.price}</div>
                    <div className="text-gray-600">{plan.period}</div>
                    <p className="text-sm text-gray-600 mt-2">{plan.description}</p>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center gap-3">
                        <div className="w-5 h-5 bg-gmh-amber rounded-full flex items-center justify-center flex-shrink-0">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className={`w-full ${plan.popular ? 'bg-gmh-amber hover:bg-gmh-amber/90' : ''}`} 
                    variant={plan.popular ? 'default' : 'outline'}
                  >
                    {plan.name === 'Enterprise' ? 'Contact Sales' : 'Get Started'}
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-gradient-hero text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-6">Ready to Transform Your Organization?</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Join hundreds of companies that have revolutionized their talent development with our business tools
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="hero" size="lg" className="bg-gmh-amber hover:bg-gmh-amber/90">
                Start Free Trial
              </Button>
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-gmh-slate">
                Schedule Demo
              </Button>
            </div>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default BusinessTools;