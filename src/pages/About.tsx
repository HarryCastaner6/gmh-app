import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { Shield, Heart, MapPin, Users, Star, Wrench, ArrowRight, Target, Eye } from "lucide-react";

const About = () => {
  const navigate = useNavigate();

  const values = [
    { icon: Shield, title: "Trust & Safety", description: "Every pro on our platform is verified. We check licenses, insurance, and reviews so you don't have to." },
    { icon: Eye, title: "Transparency", description: "No hidden fees, no bait-and-switch. You see real ratings, real reviews, and real pricing upfront." },
    { icon: MapPin, title: "Local First", description: "We connect you with professionals in your area. Local pros who know your community." },
    { icon: Heart, title: "Fair for Everyone", description: "Affordable for customers, profitable for pros. Our pricing model works for both sides." },
    { icon: Star, title: "Quality Matters", description: "We hold our pros to high standards. Consistent quality is what keeps our community thriving." },
    { icon: Users, title: "Community Driven", description: "Built by people who were tired of unreliable contractor experiences. We get it." },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[72px]">
        {/* Hero */}
        <section className="bg-gradient-to-br from-gmh-slate via-gmh-slate-light to-[hsl(215,28%,22%)] py-20 sm:py-28">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="bg-gmh-emerald/20 text-gmh-emerald border-gmh-emerald/30 mb-6">About GMH</Badge>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6">
              Finding Help<br />Should Be <span className="text-gmh-emerald">Simple</span>
            </h1>
            <p className="text-white/70 text-lg sm:text-xl max-w-2xl mx-auto">
              Get Myself Help is the easiest way to find trusted, local service professionals for any job — from painters to plumbers, remodelers to roofers.
            </p>
          </div>
        </section>

        {/* The Problem */}
        <section className="py-16 sm:py-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-4">Why We Built GMH</h2>
            </div>
            <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
              <p>
                We've all been there. You need a painter, a plumber, or someone to fix your roof — and you have no idea who to call. You search online, get overwhelmed by ads, read fake reviews, and end up hiring someone who doesn't show up or overcharges.
              </p>
              <p>
                <strong className="text-foreground">We built GMH to fix that.</strong> A simple platform where you can browse verified local professionals, see real reviews from real customers, and connect directly — no middlemen, no games.
              </p>
              <p>
                For service professionals, we built a platform that actually works. No expensive ad spend, no bidding wars. Just quality leads from customers who are ready to hire.
              </p>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-16 sm:py-20 bg-muted/50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-4">What We Stand For</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Our platform is built on principles that serve both customers and service professionals.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {values.map((v, i) => (
                <Card key={i} className="border hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="w-10 h-10 rounded-lg bg-gmh-emerald/10 flex items-center justify-center mb-4">
                      <v.icon className="w-5 h-5 text-gmh-emerald" />
                    </div>
                    <h3 className="font-bold text-foreground mb-2">{v.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{v.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-16 sm:py-20 bg-gmh-emerald">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold">500+</div>
                <div className="text-white/80 text-sm mt-1">Verified Pros</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold">50+</div>
                <div className="text-white/80 text-sm mt-1">Service Categories</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold">10K+</div>
                <div className="text-white/80 text-sm mt-1">Jobs Completed</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold">4.8</div>
                <div className="text-white/80 text-sm mt-1">Average Rating</div>
              </div>
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-16 sm:py-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-4">Built by People Who Get It</h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8">
              GMH was built by a team of entrepreneurs and homeowners who were frustrated with the broken process of finding reliable service professionals. We set out to create something better — a platform that's fair, transparent, and actually works for everyone.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 sm:py-20 bg-gmh-slate text-center">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Ready to Get Started?</h2>
            <p className="text-white/70 text-lg mb-8">
              Whether you need help or you're a pro looking for clients — GMH is for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => navigate("/directory")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full px-8 h-12 font-semibold text-base">
                Find a Pro <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
              <Button onClick={() => navigate("/get-started")} variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-full px-8 h-12 font-semibold text-base">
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

export default About;
