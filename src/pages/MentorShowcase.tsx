import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Briefcase, MapPin } from "lucide-react";

const topPros = [
  {
    id: "1",
    name: "Lisa Schermerhorn",
    service: "Life Coaching & Mindset",
    location: "New York, NY",
    rating: 4.9,
    jobsCompleted: 87,
    specialties: ["Mindset Coaching", "Transformation", "Leadership"],
    image: "/lovable-uploads/lisa-schermerhorn-new.jpg",
  },
  {
    id: "2",
    name: "Marcus Rivera",
    service: "Electrical Services",
    location: "Miami, FL",
    rating: 4.8,
    jobsCompleted: 134,
    specialties: ["Residential", "Commercial", "Smart Home"],
    image: "",
  },
  {
    id: "3",
    name: "Denise Okafor",
    service: "Interior Design",
    location: "Atlanta, GA",
    rating: 5.0,
    jobsCompleted: 62,
    specialties: ["Modern Design", "Home Staging", "Remodels"],
    image: "",
  },
  {
    id: "4",
    name: "James Whitfield",
    service: "Plumbing & HVAC",
    location: "Dallas, TX",
    rating: 4.7,
    jobsCompleted: 210,
    specialties: ["Emergency Plumbing", "HVAC Install", "Water Heaters"],
    image: "",
  },
  {
    id: "5",
    name: "Anika Patel",
    service: "Fitness & Wellness",
    location: "Los Angeles, CA",
    rating: 4.9,
    jobsCompleted: 95,
    specialties: ["Personal Training", "Nutrition", "Virtual Sessions"],
    image: "",
  },
  {
    id: "6",
    name: "Carlos Mendez",
    service: "Landscaping",
    location: "Houston, TX",
    rating: 4.8,
    jobsCompleted: 178,
    specialties: ["Lawn Care", "Hardscaping", "Irrigation"],
    image: "",
  },
];

export default function MentorShowcase() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <Header />

      <main className="pt-32 md:pt-36">
        {/* Hero */}
        <section className="py-14 bg-gradient-to-br from-gmh-slate via-gmh-slate/95 to-gmh-sky/60 text-white text-center">
          <div className="container mx-auto px-4 max-w-3xl">
            <Badge className="bg-gmh-amber/20 text-gmh-amber border-gmh-amber/40 mb-4">
              Top Performers
            </Badge>
            <h1 className="text-3xl md:text-5xl font-bold mb-3">Pro Showcase</h1>
            <p className="text-lg text-white/85 max-w-2xl mx-auto">
              These are the highest-rated, most-booked service professionals on Get Myself Help. Quality work, real reviews, proven results.
            </p>
          </div>
        </section>

        {/* Pro Cards */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {topPros.map((pro) => (
                <Card
                  key={pro.id}
                  className="hover:shadow-lg transition-shadow cursor-pointer group"
                  onClick={() => navigate(`/pro/${pro.id}`)}
                >
                  <CardContent className="p-6">
                    {/* Avatar + Name */}
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 bg-gmh-sky rounded-full flex items-center justify-center overflow-hidden ring-2 ring-gmh-sky/30 group-hover:ring-gmh-amber transition-all flex-shrink-0">
                        {pro.image ? (
                          <img
                            src={pro.image}
                            alt={pro.name}
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          <span className="text-white font-bold text-xl">
                            {pro.name.charAt(0)}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gmh-slate group-hover:text-gmh-emerald transition-colors">
                          {pro.name}
                        </h3>
                        <p className="text-sm text-gmh-emerald font-medium">{pro.service}</p>
                      </div>
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-4">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{pro.location}</span>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-6 mb-4">
                      <div className="flex items-center gap-1.5">
                        <Star className="w-4 h-4 text-gmh-amber fill-gmh-amber" />
                        <span className="font-semibold text-gmh-slate">{pro.rating}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <Briefcase className="w-4 h-4 text-gmh-sky" />
                        <span>{pro.jobsCompleted} jobs completed</span>
                      </div>
                    </div>

                    {/* Specialties */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {pro.specialties.map((s, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {s}
                        </Badge>
                      ))}
                    </div>

                    <Button
                      variant="outline"
                      className="w-full border-gmh-slate text-gmh-slate hover:bg-gmh-slate hover:text-white"
                    >
                      View Profile
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-gmh-emerald/5 text-center">
          <div className="container mx-auto px-4 max-w-2xl">
            <h2 className="text-2xl md:text-3xl font-bold text-gmh-slate mb-4">
              Are you a top pro?
            </h2>
            <p className="text-gray-600 mb-6">
              Join Get Myself Help and let your work speak for itself. Great service pros deserve great visibility.
            </p>
            <Button
              onClick={() => navigate("/mentor-package")}
              className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white font-bold px-8 py-3 rounded-full"
            >
              See Pro Plans
            </Button>
          </div>
        </section>
      </main>

      <FooterSection />
    </div>
  );
}
