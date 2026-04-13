import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Search, Zap, Shield, Users, Star, DollarSign } from "lucide-react";

const Membership = () => {
  const customerBenefits = [
    "Browse all service pros for free",
    "View ratings, reviews, and portfolios",
    "Pay only $2 per connection request",
    "No monthly fees or commitments",
    "Access to verified, background-checked pros",
    "Secure in-app messaging after connection",
  ];

  const proPlans = [
    {
      name: "Pay Per Lead",
      price: "$5",
      period: "per lead",
      description: "Only pay when a customer reaches out to you. No upfront costs.",
      features: [
        "Receive leads as they come in",
        "Full profile with photos and reviews",
        "Respond to customers directly",
        "No monthly commitment",
        "Cancel anytime",
      ],
      cta: "Get Started",
      highlight: false,
    },
    {
      name: "Pro Monthly",
      price: "$49",
      period: "month",
      description: "Unlimited leads and premium visibility for serious service pros.",
      features: [
        "Unlimited lead access",
        "Priority listing in search results",
        "Verified Pro badge on your profile",
        "Analytics dashboard",
        "Priority customer support",
        "Featured in weekly email to customers",
      ],
      cta: "Go Pro",
      highlight: true,
    },
  ];

  const faqs = [
    {
      q: "Is it really free to browse as a customer?",
      a: "Yes. Customers can search, filter, and view service pro profiles at no cost. You only pay a small $2 fee when you want to connect directly with a pro.",
    },
    {
      q: "How does pay-per-lead work for pros?",
      a: "When a customer sends you a connection request, you are charged a flat $5 fee. You only pay for real leads from real customers in your area.",
    },
    {
      q: "Can I switch between Pro plans?",
      a: "Absolutely. You can upgrade to Pro Monthly or downgrade to Pay Per Lead at any time. Changes take effect at your next billing cycle.",
    },
    {
      q: "What is a Verified Pro badge?",
      a: "Pro Monthly subscribers receive a Verified Pro badge on their profile, giving customers extra confidence when choosing you for a job.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main>
        {/* Hero */}
        <section className="pt-32 md:pt-36 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6 px-4 py-2 text-sm">
              GMH Membership
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-[hsl(var(--gmh-slate))] mb-6">
              Simple, Transparent Pricing
            </h1>
            <p className="text-xl text-[hsl(var(--gmh-slate))]/70 mb-8 leading-relaxed max-w-3xl mx-auto">
              Whether you need a service or provide one, GMH keeps it straightforward. Customers browse free, pros get real leads.
            </p>
          </div>
        </section>

        {/* For Customers */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Search className="w-6 h-6 text-[hsl(var(--gmh-sky))]" />
                  <h2 className="text-3xl font-bold text-[hsl(var(--gmh-slate))]">For Customers</h2>
                </div>
                <p className="text-lg text-[hsl(var(--gmh-slate))]/70 mb-6">
                  Find the right local pro without paying a dime to browse. Only pay when you are ready to connect.
                </p>
                <ul className="space-y-3">
                  {customerBenefits.map((benefit, i) => (
                    <li key={i} className="flex items-center text-[hsl(var(--gmh-slate))]/80">
                      <Check className="w-5 h-5 text-[hsl(var(--gmh-emerald))] mr-3 flex-shrink-0" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
              <Card className="p-8 text-center border-[hsl(var(--gmh-sky))]/20 bg-[hsl(var(--gmh-sky))]/5">
                <DollarSign className="w-16 h-16 text-[hsl(var(--gmh-sky))] mx-auto mb-4" />
                <div className="text-5xl font-bold text-[hsl(var(--gmh-slate))] mb-2">Free</div>
                <div className="text-[hsl(var(--gmh-slate))]/60 mb-1">to browse and search</div>
                <div className="text-lg font-semibold text-[hsl(var(--gmh-sky))] mt-4">$2 per connection</div>
                <p className="text-sm text-[hsl(var(--gmh-slate))]/50 mt-2">Only pay when you reach out to a pro</p>
                <Button className="mt-6 w-full bg-[hsl(var(--gmh-emerald))] hover:bg-[hsl(var(--gmh-emerald))]/90 text-white" size="lg">
                  Start Browsing
                </Button>
              </Card>
            </div>
          </div>
        </section>

        {/* For Pros */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Wrench className="w-6 h-6 text-[hsl(var(--gmh-amber))]" />
                <h2 className="text-3xl font-bold text-[hsl(var(--gmh-slate))]">For Service Pros</h2>
              </div>
              <p className="text-lg text-[hsl(var(--gmh-slate))]/70 max-w-2xl mx-auto">
                Choose the plan that fits your business. Start with pay-per-lead or go all-in with a monthly subscription.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {proPlans.map((plan, index) => (
                <Card
                  key={index}
                  className={`p-8 transition-all duration-300 relative ${
                    plan.highlight
                      ? "ring-2 ring-[hsl(var(--gmh-emerald))] shadow-lg"
                      : "border-border"
                  }`}
                >
                  {plan.highlight && (
                    <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-[hsl(var(--gmh-emerald))] text-white">
                      Best Value
                    </Badge>
                  )}
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-[hsl(var(--gmh-slate))] mb-2">{plan.name}</h3>
                    <div className="mb-2">
                      <span className="text-4xl font-bold text-[hsl(var(--gmh-emerald))]">{plan.price}</span>
                      <span className="text-[hsl(var(--gmh-slate))]/60">/{plan.period}</span>
                    </div>
                    <p className="text-sm text-[hsl(var(--gmh-slate))]/70">{plan.description}</p>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, fi) => (
                      <li key={fi} className="flex items-center text-sm text-[hsl(var(--gmh-slate))]/80">
                        <Check className="w-4 h-4 text-[hsl(var(--gmh-emerald))] mr-3 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`w-full ${
                      plan.highlight
                        ? "bg-[hsl(var(--gmh-emerald))] hover:bg-[hsl(var(--gmh-emerald))]/90 text-white"
                        : ""
                    }`}
                    variant={plan.highlight ? "default" : "outline"}
                    size="lg"
                  >
                    {plan.cta}
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-[hsl(var(--gmh-slate))] text-center mb-12">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              {faqs.map((faq, index) => (
                <Card key={index} className="p-6">
                  <h3 className="text-lg font-semibold text-[hsl(var(--gmh-slate))] mb-2">{faq.q}</h3>
                  <p className="text-[hsl(var(--gmh-slate))]/70 leading-relaxed">{faq.a}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[hsl(var(--gmh-slate))]">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-white/80 mb-8">
              Join thousands of customers and service pros already using GMH.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-[hsl(var(--gmh-emerald))] hover:bg-[hsl(var(--gmh-emerald))]/90 text-white">
                Find a Pro
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-[hsl(var(--gmh-slate))]">
                List Your Services
              </Button>
            </div>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

const Wrench = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </svg>
);

export default Membership;
