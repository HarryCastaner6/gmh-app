import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { DollarSign, Users, Star, TrendingUp, Shield, Zap, MapPin, BarChart3, ArrowRight, Check } from "lucide-react";

const ForMentors = () => {
  const navigate = useNavigate();

  const benefits = [
    {
      icon: Users,
      title: "Get Found by Customers",
      description: "Customers in your area actively searching for your services will find your listing and reach out directly.",
    },
    {
      icon: DollarSign,
      title: "Pay Only for Results",
      description: "Choose pay-per-lead ($5/lead) or go unlimited with our monthly plan ($49/mo). No wasted ad spend.",
    },
    {
      icon: Star,
      title: "Build Your Reputation",
      description: "Collect verified reviews from real customers. A strong rating means more leads and higher conversion.",
    },
    {
      icon: TrendingUp,
      title: "Grow Your Business",
      description: "Our pros report an average 40% increase in new business within the first 3 months on GMH.",
    },
    {
      icon: Shield,
      title: "Verified Pro Badge",
      description: "Get verified to stand out from the competition. Customers trust verified pros and hire them faster.",
    },
    {
      icon: BarChart3,
      title: "Track Your Performance",
      description: "See how many people view your profile, how many leads come in, and track your revenue growth.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[72px]">
        {/* Hero */}
        <section className="bg-gradient-to-br from-gmh-slate via-gmh-slate-light to-[hsl(215,28%,22%)] py-20 sm:py-28">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="bg-gmh-emerald/20 text-gmh-emerald border-gmh-emerald/30 mb-6">For Service Professionals</Badge>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6">
              Get More Clients.<br /><span className="text-gmh-emerald">Grow Your Business.</span>
            </h1>
            <p className="text-white/70 text-lg sm:text-xl max-w-2xl mx-auto mb-10">
              Join hundreds of service professionals who are growing their business on GMH. Get listed, get found, and only pay for real results.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => navigate("/get-started")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full px-8 h-12 font-semibold text-base">
                List Your Business Free <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
              <Button onClick={() => navigate("/pricing")} variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-full px-8 h-12 text-base">
                See Pricing
              </Button>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground mb-4">
                Why Pros Choose GMH
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Everything you need to find new clients and grow your service business.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {benefits.map((b, i) => (
                <Card key={i} className="border hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="w-10 h-10 rounded-lg bg-gmh-emerald/10 flex items-center justify-center mb-4">
                      <b.icon className="w-5 h-5 text-gmh-emerald" />
                    </div>
                    <h3 className="font-bold text-foreground mb-2">{b.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{b.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section className="py-16 sm:py-20 bg-muted/50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground text-center mb-12">
              Getting Started is Easy
            </h2>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { step: "1", title: "Sign Up", desc: "Create your free account in under 2 minutes." },
                { step: "2", title: "Build Your Profile", desc: "Add your services, photos, and service area." },
                { step: "3", title: "Get Found", desc: "Customers search and find your listing." },
                { step: "4", title: "Get Hired", desc: "Respond to leads and grow your business." },
              ].map((s) => (
                <div key={s.step} className="text-center">
                  <div className="w-12 h-12 rounded-full bg-gmh-emerald text-white flex items-center justify-center text-lg font-bold mx-auto mb-3">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-foreground mb-1">{s.title}</h3>
                  <p className="text-muted-foreground text-sm">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Preview */}
        <section className="py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground text-center mb-12">
              Simple, Fair Pricing
            </h2>
            <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              <Card className="border p-6">
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-extrabold">$5</span>
                  <span className="text-muted-foreground">/ per lead</span>
                </div>
                <h3 className="font-bold mb-2">Pay Per Lead</h3>
                <p className="text-muted-foreground text-sm mb-4">Only pay when a customer contacts you. No monthly fees.</p>
                <ul className="space-y-2 text-sm">
                  {["Basic listing", "Customer reviews", "Pay only for leads", "Cancel anytime"].map(f => (
                    <li key={f} className="flex items-center gap-2"><Check className="w-4 h-4 text-gmh-emerald" />{f}</li>
                  ))}
                </ul>
              </Card>
              <Card className="border-2 border-gmh-emerald p-6 relative">
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gmh-emerald text-white border-0">Best Value</Badge>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-extrabold">$49</span>
                  <span className="text-muted-foreground">/ month</span>
                </div>
                <h3 className="font-bold mb-2">Pro Monthly</h3>
                <p className="text-muted-foreground text-sm mb-4">Unlimited leads and priority placement.</p>
                <ul className="space-y-2 text-sm">
                  {["Unlimited leads", "Priority search placement", "Verified badge", "Analytics dashboard"].map(f => (
                    <li key={f} className="flex items-center gap-2"><Check className="w-4 h-4 text-gmh-emerald" />{f}</li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 sm:py-20 bg-gmh-slate text-center">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Ready to Grow Your Business?
            </h2>
            <p className="text-white/70 text-lg mb-8">
              Join GMH today and start getting quality leads from customers in your area.
            </p>
            <Button onClick={() => navigate("/get-started")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full px-10 h-12 font-semibold text-base">
              Get Started Now <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default ForMentors;
