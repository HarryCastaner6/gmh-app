import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Star, Shield, Gift, Users, Award, DollarSign } from "lucide-react";

const benefits = [
  {
    icon: DollarSign,
    title: "Zero Platform Fees Forever",
    description: "Founding Partners never pay commission on jobs booked through GMH. That deal is locked in for life.",
    category: "Financial",
  },
  {
    icon: Star,
    title: "Priority Placement",
    description: "Your profile shows up first in search results and category listings. More visibility, more leads.",
    category: "Visibility",
  },
  {
    icon: Shield,
    title: "Verified Pro Badge",
    description: "A permanent 'Founding Partner' badge on your profile that builds instant trust with customers.",
    category: "Trust",
  },
  {
    icon: Crown,
    title: "Reserved Profile URL",
    description: "Lock in your custom GMH URL early: getmyselfhelp.com/pro/your-name.",
    category: "Branding",
  },
  {
    icon: Users,
    title: "Early Access to New Features",
    description: "Be the first to try new tools, integrations, and marketplace features before they go public.",
    category: "Access",
  },
  {
    icon: Gift,
    title: "Boosted Referral Commissions",
    description: "Earn higher affiliate payouts when you refer other service pros to join GMH.",
    category: "Earnings",
  },
  {
    icon: Award,
    title: "Founding Partner Certificate",
    description: "Digital certificate and badge assets you can use on your website, social media, and marketing materials.",
    category: "Recognition",
  },
  {
    icon: Users,
    title: "Concierge Onboarding Support",
    description: "Dedicated support to help you set up your profile, add photos, set pricing, and start getting leads.",
    category: "Support",
  },
];

const FoundingMemberBenefits = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <Header />

      <main className="pt-32 md:pt-36 pb-16">
        {/* Hero */}
        <section className="py-20 bg-gradient-to-br from-gmh-slate via-gmh-slate/95 to-gmh-emerald/70 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Crown className="w-12 h-12 text-gmh-amber" />
            </div>
            <Badge className="bg-gmh-amber/20 text-gmh-amber border-gmh-amber/40 mb-6 text-base px-4 py-2">
              Limited Spots Available
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Founding Partner Benefits
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed mb-8">
              The first service professionals on Get Myself Help get perks that no one else will ever get.
              Zero fees, priority placement, and lifetime recognition as someone who helped build this marketplace.
            </p>
          </div>
        </section>

        {/* Benefits Grid */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-4">
              What You Get as a Founding Partner
            </h2>
            <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
              These benefits are exclusive to the first wave of pros. Once the window closes, they are gone.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {benefits.map((benefit, index) => (
                <Card key={index} className="hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="bg-gmh-emerald/10 p-3 rounded-full w-fit mb-4">
                      <benefit.icon className="w-6 h-6 text-gmh-emerald" />
                    </div>
                    <Badge variant="outline" className="text-xs mb-2 border-gmh-amber/30 text-gmh-amber">
                      {benefit.category}
                    </Badge>
                    <h3 className="font-semibold text-gmh-slate mb-2">{benefit.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{benefit.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Quick Summary */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-10">
              The Short Version
            </h2>
            <div className="space-y-4 max-w-2xl mx-auto">
              {[
                "Zero commission on every job, forever",
                "Your profile ranks higher than standard pros",
                "Permanent Founding Partner badge",
                "Custom GMH profile URL reserved for you",
                "First access to every new feature",
                "Higher referral payouts",
                "Dedicated onboarding support",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-lg shadow-sm">
                  <Check className="w-5 h-5 text-gmh-emerald flex-shrink-0" />
                  <span className="text-gmh-slate font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-gradient-to-br from-gmh-slate via-gmh-slate/95 to-gmh-emerald/70">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-6">
              Ready to Lock In Your Spot?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Join the founding wave of service professionals on Get Myself Help. These benefits are first-come, first-served.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => navigate("/founding-member-registration")}
                className="bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate px-8 py-4 text-lg font-bold rounded-full min-w-[280px]"
              >
                Become a Founding Partner
              </Button>
              <Button
                onClick={() => navigate("/founding-members")}
                variant="outline"
                className="border-white text-white hover:bg-white/10 px-8 py-4 text-lg font-semibold rounded-full"
              >
                See Current Partners
              </Button>
            </div>
          </div>
        </section>
      </main>

      <FooterSection />
    </div>
  );
};

export default FoundingMemberBenefits;
