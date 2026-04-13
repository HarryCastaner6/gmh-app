import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, ShieldCheck, Users, Heart, MapPin, Handshake } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Mission = () => {
  const navigate = useNavigate();

  const values = [
    {
      icon: Eye,
      title: "Transparency",
      description: "No hidden fees, no fake reviews, no bait-and-switch. What you see on GMH is what you get — for customers and pros alike."
    },
    {
      icon: ShieldCheck,
      title: "Trust",
      description: "Every professional is verified, background-checked, and accountable. We do the vetting so you do not have to."
    },
    {
      icon: MapPin,
      title: "Local Community",
      description: "We believe in strengthening neighborhoods by connecting people with the skilled professionals right around the corner."
    },
    {
      icon: Heart,
      title: "Fairness",
      description: "Affordable for customers, sustainable for pros. GMH is designed so both sides get real value without being overcharged."
    },
    {
      icon: Handshake,
      title: "Reliability",
      description: "When you find a pro through GMH, you can count on them showing up, doing quality work, and standing behind it."
    },
    {
      icon: Users,
      title: "Accessibility",
      description: "Everyone deserves access to trustworthy service help — regardless of where they live or how much they can spend."
    }
  ];

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32 md:pt-36">
        {/* Hero Section */}
        <section className="py-20 bg-gradient-hero text-white">
          <div className="container mx-auto px-4 text-center">
            <Badge variant="secondary" className="mb-6 px-4 py-2 text-sm bg-white/20 text-white border-white/30">
              Our Mission
            </Badge>
            <h1 className="text-5xl font-bold mb-6">Making Help Easy to Find</h1>
            <p className="text-xl max-w-3xl mx-auto opacity-90">
              GMH exists to make finding trusted local service help simple, affordable, and reliable for everyone.
            </p>
          </div>
        </section>

        {/* Mission Statement */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl font-bold text-gmh-slate mb-8">Why We Built GMH</h2>
              <p className="text-lg text-gray-700 leading-relaxed mb-6">
                Finding a good plumber, painter, or remodeler should not feel like a gamble. Too many homeowners waste time scrolling through unverified listings, reading questionable reviews, and hoping for the best. Meanwhile, honest service professionals struggle to get noticed without spending a fortune on ads.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                We built Get Myself Help to fix that. GMH is a straightforward marketplace that connects customers with verified local pros — no middlemen, no inflated costs, no guesswork. Just real people helping real people get things done.
              </p>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="py-16 bg-muted-light">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gmh-slate mb-4">What We Stand For</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                These values are not just words on a page. They shape every decision we make and every feature we build.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {values.map((value, index) => (
                <Card key={index} className="p-6 bg-white shadow-md hover:shadow-lg transition-shadow">
                  <div className="w-16 h-16 bg-gmh-emerald rounded-full flex items-center justify-center mb-4">
                    <value.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-3">{value.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{value.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Vision Statement */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl font-bold text-gmh-slate mb-8">Where We Are Headed</h2>
              <p className="text-lg text-gray-700 leading-relaxed mb-6">
                Our vision is a world where every homeowner can find a trustworthy local pro in minutes — and every skilled tradesperson can build a thriving business on reputation alone, not advertising budgets.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                We are starting with the services people need most — painting, plumbing, electrical, remodeling, landscaping — and expanding from there. Every city, every neighborhood, every job. If someone needs help, GMH will be there.
              </p>
            </div>
          </div>
        </section>

        {/* Community Section */}
        <section className="py-16 bg-gmh-slate text-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl font-bold mb-6">Stronger Communities, One Job at a Time</h2>
              <p className="text-lg opacity-90 leading-relaxed mb-8">
                Every connection on GMH supports a local business, helps a homeowner, and strengthens a community.
                When you hire through GMH, your money stays local and goes to someone who earned your trust through quality work — not paid advertising.
              </p>
              <div className="grid md:grid-cols-3 gap-8 mt-12">
                <div className="text-center">
                  <div className="text-4xl font-bold text-gmh-amber mb-2">1,200+</div>
                  <div className="text-white/80">Local Pros Listed</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-gmh-amber mb-2">85+</div>
                  <div className="text-white/80">Cities Served</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-gmh-amber mb-2">$2M+</div>
                  <div className="text-white/80">Earned by Local Pros</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-gradient-hero text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-6">Join the GMH Mission</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Whether you need a hand or you are the helping hand, there is a place for you on GMH.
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

export default Mission;
