import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { BookOpen, Paintbrush, Wrench, Zap, Hammer, Shield, ArrowRight, Search } from "lucide-react";

const guides = [
  { icon: Paintbrush, title: "How to Hire a Painter", description: "What to look for, questions to ask, and red flags to avoid when hiring a painting pro.", tag: "Painting" },
  { icon: Wrench, title: "Plumbing 101 for Homeowners", description: "Common plumbing issues, when to DIY vs hire a pro, and what to expect on costs.", tag: "Plumbing" },
  { icon: Zap, title: "Electrical Safety Guide", description: "When to call an electrician, understanding your panel, and safety tips.", tag: "Electrical" },
  { icon: Hammer, title: "Planning a Remodel", description: "Step-by-step guide to planning a kitchen or bathroom remodel on budget.", tag: "Remodeling" },
  { icon: Shield, title: "Protecting Yourself", description: "How to verify licenses, insurance, and get the most from your service warranty.", tag: "Safety" },
  { icon: Search, title: "Getting the Best Quote", description: "How to compare quotes from multiple pros and negotiate fair pricing.", tag: "Tips" },
];

export default function PersonalAcademy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[72px]">
        <section className="bg-gradient-to-br from-gmh-slate to-gmh-slate-light py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="bg-gmh-sky/20 text-gmh-sky border-gmh-sky/30 mb-4">
              <BookOpen className="w-3 h-3 mr-1" />
              Help Center
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Homeowner Help Center</h1>
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              Guides and tips to help you make smart decisions when hiring service professionals.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {guides.map((g, i) => (
                <Card key={i} className="hover:shadow-md transition-shadow cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-gmh-sky/10 flex items-center justify-center group-hover:bg-gmh-sky/20 transition-colors">
                        <g.icon className="w-5 h-5 text-gmh-sky" />
                      </div>
                      <Badge variant="outline" className="text-xs">{g.tag}</Badge>
                    </div>
                    <h3 className="font-bold text-foreground mb-2">{g.title}</h3>
                    <p className="text-muted-foreground text-sm">{g.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/50 text-center">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-4">Need Help With a Project?</h2>
            <p className="text-muted-foreground mb-8">Find a verified local pro to get the job done right.</p>
            <Button onClick={() => navigate("/directory")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full px-8 h-12 font-semibold">
              Find a Pro <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
}
