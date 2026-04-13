import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, ChevronRight, Zap, Shield, Star, Users, ArrowRight } from "lucide-react";
import { cn } from '@/lib/utils';

const Pricing = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 pt-[72px]">
        {/* Hero */}
        <section className="bg-gradient-to-br from-gmh-slate via-gmh-slate-light to-[hsl(215,28%,22%)] py-20 sm:py-28">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="bg-gmh-emerald/20 text-gmh-emerald border-gmh-emerald/30 mb-6">
              Simple, Transparent Pricing
            </Badge>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6">
              Grow Your Business<br />
              <span className="text-gmh-emerald">With GMH</span>
            </h1>
            <p className="text-white/70 text-lg sm:text-xl max-w-2xl mx-auto">
              Choose the plan that fits your business. Pay monthly for unlimited leads, or only pay when customers reach out.
            </p>
          </div>
        </section>

        {/* For Service Pros */}
        <section className="py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground mb-3">
                Plans for Service Professionals
              </h2>
              <p className="text-muted-foreground text-lg">
                Get listed, get found, and grow your client base.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {/* Pay Per Lead */}
              <div className="bg-white rounded-2xl border border-border p-8 flex flex-col hover:shadow-lg transition-shadow">
                <div className="mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gmh-sky/10 flex items-center justify-center mb-4">
                    <Zap className="w-6 h-6 text-gmh-sky" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-1">Pay Per Lead</h3>
                  <p className="text-muted-foreground text-sm">Only pay when a customer contacts you</p>
                </div>

                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-foreground">$5</span>
                    <span className="text-muted-foreground text-sm">/ per lead</span>
                  </div>
                  <p className="text-muted-foreground text-xs mt-1">No monthly commitment</p>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {[
                    "Basic business listing",
                    "Show up in search results",
                    "Customer reviews & ratings",
                    "Direct message from customers",
                    "Pay only for real inquiries",
                    "Cancel anytime",
                  ].map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="w-4 h-4 text-gmh-emerald mt-0.5 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => navigate('/get-started')}
                  variant="outline"
                  className="w-full rounded-full h-12 font-semibold"
                >
                  Get Started
                </Button>
              </div>

              {/* Monthly Pro */}
              <div className="bg-white rounded-2xl border-2 border-gmh-emerald p-8 flex flex-col relative hover:shadow-xl transition-shadow">
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gmh-emerald text-white border-0 px-4">
                  Most Popular
                </Badge>

                <div className="mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gmh-emerald/10 flex items-center justify-center mb-4">
                    <Star className="w-6 h-6 text-gmh-emerald" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-1">Pro Monthly</h3>
                  <p className="text-muted-foreground text-sm">Unlimited leads, maximum exposure</p>
                </div>

                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-foreground">$49</span>
                    <span className="text-muted-foreground text-sm">/ month</span>
                  </div>
                  <p className="text-muted-foreground text-xs mt-1">Billed monthly, cancel anytime</p>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {[
                    "Everything in Pay Per Lead",
                    "Unlimited customer leads",
                    "Priority placement in search",
                    "Featured pro badge",
                    "Business analytics dashboard",
                    "Portfolio & photo gallery",
                    "Instant notifications",
                    "Dedicated support",
                  ].map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="w-4 h-4 text-gmh-emerald mt-0.5 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => navigate('/get-started')}
                  className="w-full rounded-full h-12 font-semibold bg-gmh-emerald hover:bg-gmh-emerald-dark text-white"
                >
                  Start Pro Plan
                </Button>
              </div>

              {/* Pro Annual */}
              <div className="bg-white rounded-2xl border border-border p-8 flex flex-col hover:shadow-lg transition-shadow">
                <div className="mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gmh-amber/10 flex items-center justify-center mb-4">
                    <Shield className="w-6 h-6 text-gmh-amber" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-1">Pro Annual</h3>
                  <p className="text-muted-foreground text-sm">Best value — save 35%</p>
                </div>

                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-foreground">$29</span>
                    <span className="text-muted-foreground text-sm">/ month</span>
                  </div>
                  <p className="text-muted-foreground text-xs mt-1">Billed annually ($348/yr)</p>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {[
                    "Everything in Pro Monthly",
                    "Save 35% vs monthly",
                    "Verified pro badge",
                    "Top placement boost",
                    "Quarterly business review",
                    "Early access to new features",
                  ].map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="w-4 h-4 text-gmh-emerald mt-0.5 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => navigate('/get-started')}
                  variant="outline"
                  className="w-full rounded-full h-12 font-semibold"
                >
                  Start Annual Plan
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* For Customers */}
        <section className="py-16 sm:py-20 bg-muted/50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground mb-3">
                For Customers
              </h2>
              <p className="text-muted-foreground text-lg">
                Finding help should be easy and affordable.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-border p-8 sm:p-12 max-w-2xl mx-auto text-center">
              <div className="w-16 h-16 rounded-2xl bg-gmh-emerald/10 flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-gmh-emerald" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-3">Browse Free, Connect for Less</h3>
              <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
                Searching and browsing service professionals is completely free. When you find the right pro and want to reach out, there's a small connection fee to ensure serious inquiries.
              </p>

              <div className="flex items-baseline justify-center gap-1 mb-6">
                <span className="text-5xl font-extrabold text-foreground">$2</span>
                <span className="text-muted-foreground text-lg">/ per connection</span>
              </div>

              <ul className="space-y-3 text-left max-w-sm mx-auto mb-8">
                {[
                  "Browse unlimited service pros for free",
                  "Read reviews and view portfolios",
                  "Filter by location, rating, and service type",
                  "Small fee to contact a pro directly",
                  "Money-back guarantee if pro doesn't respond",
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-foreground">
                    <Check className="w-4 h-4 text-gmh-emerald mt-0.5 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                onClick={() => navigate('/get-started')}
                className="rounded-full h-12 px-8 font-semibold bg-gmh-emerald hover:bg-gmh-emerald-dark text-white"
              >
                Find a Pro Now
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 sm:py-20 bg-gmh-slate text-white text-center">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-white/70 text-lg mb-8 max-w-xl mx-auto">
              Whether you need help or you're a pro looking for clients — GMH connects you in seconds.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => navigate('/directory')}
                className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full px-8 h-12 font-semibold text-base"
              >
                Find a Service Pro
                <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
              <Button
                onClick={() => navigate('/get-started')}
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 rounded-full px-8 h-12 font-semibold text-base"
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

export default Pricing;
