import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, Wrench, Star, TrendingUp, Building2 } from "lucide-react";

const ImpactMapPage = () => {
  const stats = [
    {
      icon: MapPin,
      value: "38",
      label: "Cities Covered",
      description: "Metro areas with active GMH service pros",
    },
    {
      icon: Users,
      value: "2,450+",
      label: "Active Pros",
      description: "Verified local service professionals",
    },
    {
      icon: Wrench,
      value: "14,800",
      label: "Jobs Completed",
      description: "Services booked and finished through GMH",
    },
    {
      icon: Star,
      value: "4.8",
      label: "Avg. Rating",
      description: "Average customer rating across all pros",
    },
  ];

  const regions = [
    {
      name: "Southeast",
      cities: ["Atlanta", "Miami", "Charlotte", "Tampa"],
      activePros: 680,
      jobsCompleted: 4200,
      growth: "+22%",
      topCategories: ["Plumbing", "Lawn Care", "Painting"],
    },
    {
      name: "Northeast",
      cities: ["New York", "Boston", "Philadelphia"],
      activePros: 520,
      jobsCompleted: 3800,
      growth: "+18%",
      topCategories: ["Electrical", "Cleaning", "HVAC"],
    },
    {
      name: "Southwest",
      cities: ["Houston", "Dallas", "Phoenix", "Austin"],
      activePros: 610,
      jobsCompleted: 3600,
      growth: "+26%",
      topCategories: ["Roofing", "Landscaping", "Plumbing"],
    },
    {
      name: "West Coast",
      cities: ["Los Angeles", "San Diego", "Portland"],
      activePros: 440,
      jobsCompleted: 2900,
      growth: "+15%",
      topCategories: ["Handyman", "Cleaning", "Moving"],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main className="pt-32 md:pt-36">
        {/* Hero */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-4 bg-[hsl(var(--gmh-sky))] text-white">
              <MapPin className="w-3 h-3 mr-1" />
              Coverage Map
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-[hsl(var(--gmh-slate))] mb-6">
              Where GMH Operates
            </h1>
            <p className="text-lg text-[hsl(var(--gmh-slate))]/70 max-w-2xl mx-auto">
              We are growing fast. See where GMH is connecting customers with trusted local service pros right now.
            </p>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow">
                  <div className="w-14 h-14 bg-[hsl(var(--gmh-emerald))] rounded-full flex items-center justify-center mx-auto mb-4">
                    <stat.icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="text-3xl font-bold text-[hsl(var(--gmh-slate))] mb-1">{stat.value}</div>
                  <div className="text-base font-semibold text-[hsl(var(--gmh-slate))]/80 mb-1">{stat.label}</div>
                  <div className="text-sm text-[hsl(var(--gmh-slate))]/50">{stat.description}</div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Map Placeholder */}
        <section className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <Card className="overflow-hidden">
              <div className="h-[400px] bg-[hsl(var(--gmh-slate))]/5 flex items-center justify-center">
                <div className="text-center">
                  <Building2 className="w-16 h-16 text-[hsl(var(--gmh-slate))]/20 mx-auto mb-4" />
                  <p className="text-lg font-medium text-[hsl(var(--gmh-slate))]/40">Interactive coverage map coming soon</p>
                  <p className="text-sm text-[hsl(var(--gmh-slate))]/30 mt-1">38 cities and counting</p>
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* Regional Breakdown */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-[hsl(var(--gmh-slate))] text-center mb-12">Regional Breakdown</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {regions.map((region, index) => (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="w-5 h-5 text-[hsl(var(--gmh-amber))]" />
                    <h3 className="text-xl font-semibold text-[hsl(var(--gmh-slate))]">{region.name}</h3>
                  </div>

                  <div className="text-xs text-[hsl(var(--gmh-slate))]/50 mb-4">
                    {region.cities.join(" / ")}
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-[hsl(var(--gmh-slate))]/60">Active Pros</span>
                      <span className="font-semibold text-[hsl(var(--gmh-slate))]">{region.activePros.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[hsl(var(--gmh-slate))]/60">Jobs Done</span>
                      <span className="font-semibold text-[hsl(var(--gmh-slate))]">{region.jobsCompleted.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[hsl(var(--gmh-slate))]/60">Growth</span>
                      <span className="font-semibold text-[hsl(var(--gmh-emerald))]">{region.growth}</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-[hsl(var(--gmh-slate))]/50 mb-2">Top Categories</div>
                    <div className="flex flex-wrap gap-1">
                      {region.topCategories.map((cat, ci) => (
                        <Badge key={ci} variant="secondary" className="text-xs">
                          {cat}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[hsl(var(--gmh-slate))]">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Not in your area yet?</h2>
            <p className="text-lg text-white/70 mb-6">
              Sign up for early access and we will let you know when GMH launches near you.
            </p>
            <Badge className="bg-[hsl(var(--gmh-amber))] text-white text-sm px-4 py-2">
              <TrendingUp className="w-4 h-4 mr-1" />
              Expanding to 15 new cities this quarter
            </Badge>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default ImpactMapPage;
