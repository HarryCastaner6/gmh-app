import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Paintbrush, Wrench, Zap, TrendingUp, Star, ArrowRight } from "lucide-react";

const categories = [
  { icon: BookOpen, title: "Getting Started", description: "New to GMH? Learn how to make the most of the platform.", count: 5 },
  { icon: Paintbrush, title: "Home Improvement Tips", description: "Expert advice on painting, remodeling, and more.", count: 8 },
  { icon: Wrench, title: "Hiring Guides", description: "How to find, vet, and hire the right service pro.", count: 6 },
  { icon: TrendingUp, title: "For Service Pros", description: "Grow your business, get more clients, earn more.", count: 7 },
  { icon: Star, title: "Reviews & Ratings", description: "Tips on leaving helpful reviews and building trust.", count: 4 },
  { icon: Zap, title: "DIY vs Pro", description: "When to do it yourself vs when to hire a professional.", count: 5 },
];

export default function Academy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[72px]">
        <section className="bg-gradient-to-br from-gmh-slate to-gmh-slate-light py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="bg-gmh-emerald/20 text-gmh-emerald border-gmh-emerald/30 mb-4">
              <BookOpen className="w-3 h-3 mr-1" />Learning Center
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">GMH Learning Center</h1>
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              Guides, tips, and resources for customers and service professionals.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {categories.map((cat, i) => (
                <Card key={i} className="hover:shadow-md transition-shadow cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-gmh-emerald/10 flex items-center justify-center mb-4 group-hover:bg-gmh-emerald/20 transition-colors">
                      <cat.icon className="w-6 h-6 text-gmh-emerald" />
                    </div>
                    <h3 className="font-bold text-foreground mb-1">{cat.title}</h3>
                    <p className="text-muted-foreground text-sm mb-3">{cat.description}</p>
                    <p className="text-xs text-muted-foreground">{cat.count} articles</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
}
