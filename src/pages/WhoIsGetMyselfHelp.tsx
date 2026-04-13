import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { Users, ShieldCheck, Zap, Heart } from "lucide-react";

const WhoIsGetMyselfHelp = () => {
  return (
    <div className="min-h-screen">
      <Header />

      <main className="pt-32 md:pt-36">
        {/* Hero */}
        <section className="py-20 md:py-28 bg-gradient-to-br from-gmh-slate via-gmh-slate/95 to-gmh-emerald/60 text-white relative overflow-hidden">
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-gmh-amber/5 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-gmh-emerald/5 rounded-full blur-3xl" />
          <div className="container relative mx-auto px-4 max-w-4xl text-center">
            <Badge className="bg-gmh-amber/20 text-gmh-amber border-gmh-amber/40 mb-6">
              About GMH
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Who Is Get Myself Help?
            </h1>
            <p className="text-xl md:text-2xl text-white/85 leading-relaxed max-w-2xl mx-auto">
              A service marketplace that connects people who need help with trusted local professionals who can deliver.
            </p>
          </div>
        </section>

        {/* What GMH Is */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 max-w-3xl">
            <div className="text-center space-y-8">
              <h2 className="text-3xl md:text-4xl font-bold text-gmh-slate">
                The Problem We Solve
              </h2>
              <p className="text-lg text-gray-700 leading-relaxed">
                Finding a reliable service professional is harder than it should be. You search, you scroll, you read reviews that might be fake, and you still end up guessing. Get Myself Help exists to fix that.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                We are building a marketplace where real service pros -- electricians, coaches, designers, trainers, plumbers, consultants -- can list their services and connect directly with customers. No middlemen inflating prices. No fake reviews. No mystery.
              </p>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="py-16 md:py-24 bg-gray-50">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 className="text-3xl md:text-4xl font-bold text-gmh-slate text-center mb-12">
              What We Stand For
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: ShieldCheck,
                  label: "Trust First",
                  desc: "Every pro is verified. Every review is from a real customer. No games.",
                },
                {
                  icon: Zap,
                  label: "Simple & Fast",
                  desc: "Find help in minutes, not hours. Search, compare, book. Done.",
                },
                {
                  icon: Users,
                  label: "Pro-Friendly",
                  desc: "Fair pricing for pros. No ridiculous commissions eating into their earnings.",
                },
                {
                  icon: Heart,
                  label: "Community Built",
                  desc: "Built by people who have been on both sides -- hiring help and providing it.",
                },
              ].map((item, i) => (
                <Card key={i} className="text-center hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-full bg-gmh-emerald/10 flex items-center justify-center mx-auto mb-4">
                      <item.icon className="w-6 h-6 text-gmh-emerald" />
                    </div>
                    <h3 className="font-semibold text-gmh-slate mb-2">{item.label}</h3>
                    <p className="text-sm text-gray-600">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Who Built It */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-3xl md:text-4xl font-bold text-gmh-slate text-center mb-8">
              Who Built This
            </h2>
            <div className="space-y-6 text-lg text-gray-700 leading-relaxed">
              <p>
                Get Myself Help was built by a small team that got tired of the same broken experience: overpriced platforms that take huge cuts from service pros and deliver inconsistent quality to customers.
              </p>
              <p>
                We come from backgrounds in technology, small business, and trades. We know what it is like to search for a good contractor at 10 PM. We also know what it is like to be a service professional trying to find steady work without giving away 20-30% of every job to a platform.
              </p>
              <p>
                GMH is our answer. A marketplace that works for both sides. Fair fees for pros, transparent listings for customers, and zero tolerance for fake anything.
              </p>
            </div>
          </div>
        </section>

        {/* Why Now */}
        <section className="py-16 md:py-24 bg-gradient-to-br from-gmh-slate to-gmh-slate/90 text-white">
          <div className="container mx-auto px-4 max-w-3xl text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Why Now</h2>
            <p className="text-xl text-white/85 leading-relaxed mb-4">
              The service industry is massive and still dominated by word of mouth, outdated directories, and platforms that charge too much. People deserve a better way to find help, and pros deserve a better way to find work.
            </p>
            <p className="text-2xl font-semibold text-gmh-amber mt-8">
              Get Myself Help is that better way.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 text-center">
          <div className="container mx-auto px-4 max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold text-gmh-slate mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Whether you need help or you provide it, GMH is the place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white px-8 py-3 text-lg font-semibold rounded-full"
              >
                <Link to="/directory">Find a Pro</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-gmh-slate text-gmh-slate hover:bg-gmh-slate hover:text-white px-8 py-3 text-lg font-semibold rounded-full"
              >
                <Link to="/mentor-package">Join as a Pro</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <FooterSection />
    </div>
  );
};

export default WhoIsGetMyselfHelp;
