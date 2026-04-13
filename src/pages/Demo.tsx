import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Search, Star, MapPin, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Demo = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[72px]">
        <section className="bg-gradient-to-br from-gmh-slate to-gmh-slate-light py-20 sm:py-28">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="bg-gmh-emerald/20 text-gmh-emerald border-gmh-emerald/30 mb-6">Live Demo</Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-6">See GMH in Action</h1>
            <p className="text-white/70 text-lg mb-8 max-w-2xl mx-auto">
              Experience how easy it is to find and connect with trusted local service professionals.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="space-y-8">
              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gmh-emerald text-white flex items-center justify-center font-bold">1</div>
                  <div>
                    <h3 className="font-bold text-lg mb-2">Search for a Service</h3>
                    <p className="text-muted-foreground mb-4">Type what you need — "painter", "plumber", "kitchen remodel" — and instantly see matching pros near you.</p>
                    <div className="bg-muted rounded-full p-3 flex items-center gap-2">
                      <Search className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground text-sm">Try: "I need a painter for my living room"</span>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gmh-emerald text-white flex items-center justify-center font-bold">2</div>
                  <div>
                    <h3 className="font-bold text-lg mb-2">Compare Pros</h3>
                    <p className="text-muted-foreground mb-4">Browse profiles with ratings, reviews, photos of past work, and pricing.</p>
                    <div className="grid grid-cols-2 gap-3">
                      {[{name: "Martinez Painting", rating: 4.9}, {name: "Premium Painters", rating: 4.7}].map((p, i) => (
                        <div key={i} className="bg-muted rounded-xl p-3">
                          <p className="font-semibold text-sm">{p.name}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="w-3 h-3 fill-gmh-amber text-gmh-amber" />
                            <span className="text-xs">{p.rating}</span>
                            <Badge variant="outline" className="text-[10px] ml-1"><Shield className="w-2 h-2 mr-0.5" />Verified</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gmh-emerald text-white flex items-center justify-center font-bold">3</div>
                  <div>
                    <h3 className="font-bold text-lg mb-2">Connect & Get It Done</h3>
                    <p className="text-muted-foreground mb-4">Pay a small $2 connection fee to contact the pro directly. Discuss your project, get a quote, and get started.</p>
                  </div>
                </div>
              </Card>
            </div>

            <div className="text-center mt-12">
              <Button onClick={() => navigate("/directory")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full px-8 h-12 font-semibold text-base">
                Try It Now <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default Demo;
