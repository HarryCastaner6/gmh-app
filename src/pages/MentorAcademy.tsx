import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { BookOpen, TrendingUp, Users, Star, DollarSign, Camera, ArrowRight } from "lucide-react";

const resources = [
  { icon: TrendingUp, title: "Grow Your Client Base", description: "Learn proven strategies to attract more customers through your GMH listing.", tag: "Growth" },
  { icon: Star, title: "Get 5-Star Reviews", description: "Tips on delivering exceptional service that earns you top ratings.", tag: "Reputation" },
  { icon: Camera, title: "Take Great Project Photos", description: "Showcase your work with photos that convert browsers into customers.", tag: "Marketing" },
  { icon: DollarSign, title: "Optimize Your Pricing", description: "Set competitive prices that win jobs and maximize your revenue.", tag: "Pricing" },
  { icon: Users, title: "Communicate With Clients", description: "Best practices for responding to leads and managing customer expectations.", tag: "Communication" },
  { icon: BookOpen, title: "GMH Pro Best Practices", description: "Everything you need to know about succeeding as a service pro on GMH.", tag: "Guide" },
];

export default function MentorAcademy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[72px]">
        <section className="bg-gradient-to-br from-gmh-slate to-gmh-slate-light py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="bg-gmh-emerald/20 text-gmh-emerald border-gmh-emerald/30 mb-4">
              <BookOpen className="w-3 h-3 mr-1" />
              Business Resources
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Grow Your Business on GMH</h1>
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              Resources, tips, and guides to help you get more clients and grow your revenue.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {resources.map((r, i) => (
                <Card key={i} className="hover:shadow-md transition-shadow cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-gmh-emerald/10 flex items-center justify-center group-hover:bg-gmh-emerald/20 transition-colors">
                        <r.icon className="w-5 h-5 text-gmh-emerald" />
                      </div>
                      <Badge variant="outline" className="text-xs">{r.tag}</Badge>
                    </div>
                    <h3 className="font-bold text-foreground mb-2">{r.title}</h3>
                    <p className="text-muted-foreground text-sm">{r.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-gmh-slate text-center">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-4">Ready to Get More Clients?</h2>
            <p className="text-white/70 mb-8">Upgrade your listing or optimize your profile to start seeing results.</p>
            <Button onClick={() => navigate("/mentor-profile")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full px-8 h-12 font-semibold">
              Edit My Profile <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
}
