import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Star, Zap, Shield, Clock, ArrowRight } from "lucide-react";

const AIMatching = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/directory?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const features = [
    {
      icon: Search,
      title: "Smart Search",
      description: "Describe what you need in plain language and we'll find the best matching service pros in your area.",
    },
    {
      icon: MapPin,
      title: "Location-Based Results",
      description: "Results are prioritized by proximity so you always see the most relevant local professionals first.",
    },
    {
      icon: Star,
      title: "Quality Ranked",
      description: "Our algorithm weighs ratings, reviews, response time, and completion rate to surface the best pros.",
    },
    {
      icon: Shield,
      title: "Verified Pros Only",
      description: "Every professional in our results is verified and vetted for quality and reliability.",
    },
  ];

  const exampleSearches = [
    "I need my house painted before summer",
    "Emergency plumbing leak in my kitchen",
    "Looking for someone to remodel my bathroom",
    "Need an electrician to install a ceiling fan",
    "Landscaper for backyard design and patio",
    "Deep cleaning before moving into new house",
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[72px]">
        {/* Hero */}
        <section className="bg-gradient-to-br from-gmh-slate via-gmh-slate-light to-[hsl(215,28%,22%)] py-20 sm:py-28">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="bg-gmh-emerald/20 text-gmh-emerald border-gmh-emerald/30 mb-6">
              <Zap className="w-3 h-3 mr-1" />
              Smart Matching
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-6">
              Tell Us What You Need
            </h1>
            <p className="text-white/70 text-lg mb-10 max-w-xl mx-auto">
              Describe your project and we'll instantly match you with the best local pros for the job.
            </p>

            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="flex items-center bg-white rounded-full shadow-2xl p-1.5 sm:p-2">
                <div className="flex items-center gap-2 flex-1 px-4">
                  <Search className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Describe what you need help with..."
                    className="border-0 shadow-none focus-visible:ring-0 text-base"
                  />
                </div>
                <Button type="submit" className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white font-semibold rounded-full px-6 sm:px-8 py-3">
                  Find Pros
                </Button>
              </div>
            </form>

            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {exampleSearches.map((search) => (
                <button
                  key={search}
                  onClick={() => { setSearchQuery(search); navigate(`/directory?search=${encodeURIComponent(search)}`); }}
                  className="text-white/50 hover:text-white text-xs bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full transition-colors border border-white/10"
                >
                  {search}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section className="py-16 sm:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-foreground mb-12">
              How Smart Matching Works
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, i) => (
                <Card key={i} className="p-6 border hover:shadow-md transition-shadow text-center">
                  <div className="w-12 h-12 rounded-xl bg-gmh-emerald/10 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-6 h-6 text-gmh-emerald" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-gmh-slate text-center">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-3xl font-extrabold text-white mb-4">Ready to Get Help?</h2>
            <p className="text-white/70 mb-8">Browse our directory of verified pros or let us match you automatically.</p>
            <Button onClick={() => navigate("/directory")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full px-8 h-12 font-semibold text-base">
              Browse All Pros <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default AIMatching;
