import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, CheckCircle, Globe, Facebook, Instagram } from "lucide-react";

const foundingPartners = [
  {
    id: "1",
    name: "Lisa Schermerhorn",
    title: "Transformational Coach",
    service: "Life Coaching & Mindset",
    bio: "Transformational leader and bestselling author helping clients unlock their full potential.",
    image_url: "/lovable-uploads/lisa-schermerhorn-new.jpg",
    badges: ["Founding Partner", "Verified Pro", "Top Rated"],
    joinedDate: "Jan 2025",
    website: "https://www.lisamindset.com/",
    facebook: "https://www.facebook.com/lisa.friedmanschermerhorn",
    instagram: "https://www.instagram.com/lisafriedmanschermerhorn",
  },
  {
    id: "2",
    name: "Marcus Rivera",
    title: "Licensed Electrician",
    service: "Electrical Services",
    bio: "15 years of residential and commercial electrical work. Fast, reliable, and fully insured.",
    image_url: "",
    badges: ["Founding Partner", "Verified Pro"],
    joinedDate: "Feb 2025",
  },
  {
    id: "3",
    name: "Denise Okafor",
    title: "Interior Designer",
    service: "Home Design & Staging",
    bio: "Award-winning designer specializing in modern, functional spaces for real people.",
    image_url: "",
    badges: ["Founding Partner", "Verified Pro", "Featured"],
    joinedDate: "Feb 2025",
  },
  {
    id: "4",
    name: "James Whitfield",
    title: "Plumbing Contractor",
    service: "Plumbing & HVAC",
    bio: "Family-owned plumbing business serving the community for over a decade.",
    image_url: "",
    badges: ["Founding Partner", "Verified Pro"],
    joinedDate: "Mar 2025",
  },
  {
    id: "5",
    name: "Anika Patel",
    title: "Personal Trainer",
    service: "Fitness & Wellness",
    bio: "Certified personal trainer and nutrition coach. In-home and virtual sessions available.",
    image_url: "",
    badges: ["Founding Partner", "Verified Pro"],
    joinedDate: "Mar 2025",
  },
  {
    id: "6",
    name: "Carlos Mendez",
    title: "Landscaping Pro",
    service: "Landscaping & Lawn Care",
    bio: "Full-service landscaping from design to maintenance. Residential and commercial.",
    image_url: "",
    badges: ["Founding Partner", "Verified Pro"],
    joinedDate: "Apr 2025",
  },
];

const FoundingMembers = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32 md:pt-36">
        {/* Hero Section */}
        <section className="pt-safe py-10 sm:py-14 bg-gradient-to-br from-gmh-slate via-gmh-slate/90 to-gmh-emerald/80 text-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="bg-gmh-amber/20 text-gmh-amber border-gmh-amber/40 mb-4 text-sm px-3 py-1">
              The First Pros on GMH
            </Badge>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-3">
              Founding Partners
            </h1>
            <p className="text-sm sm:text-base md:text-lg max-w-xs sm:max-w-lg md:max-w-2xl mx-auto opacity-90 leading-relaxed">
              Meet the service professionals who believed in Get Myself Help from day one. These are the pros who got in early and helped shape the marketplace.
            </p>
          </div>
        </section>

        {/* Partners Grid */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {foundingPartners.map((partner) => (
                <Card
                  key={partner.id}
                  className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer group"
                  onClick={() => navigate(`/pro/${partner.id}`)}
                >
                  <div className="w-24 h-24 bg-gmh-emerald rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden ring-2 ring-gmh-emerald/30 group-hover:ring-gmh-amber transition-all">
                    {partner.image_url ? (
                      <img
                        src={partner.image_url}
                        alt={partner.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <div className="text-white font-bold text-2xl">
                        {partner.name.charAt(0)}
                      </div>
                    )}
                  </div>

                  <h3 className="text-xl font-semibold text-gmh-slate mb-1 group-hover:text-gmh-emerald transition-colors">
                    {partner.name}
                  </h3>
                  <div className="text-gmh-emerald font-medium text-sm mb-1">
                    {partner.title}
                  </div>
                  <div className="text-gmh-sky font-medium text-xs mb-3">
                    {partner.service}
                  </div>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {partner.bio}
                  </p>

                  <div className="flex flex-wrap justify-center gap-1.5 mb-4">
                    {partner.badges.map((badge, i) => (
                      <div key={i} className="flex items-center gap-1 text-xs">
                        <CheckCircle className="w-3 h-3 text-gmh-amber" />
                        <span className="text-gray-600">{badge}</span>
                      </div>
                    ))}
                  </div>

                  {(partner.website || partner.facebook || partner.instagram) && (
                    <div
                      className="flex justify-center gap-3 mb-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {partner.website && (
                        <Button variant="outline" size="sm" className="p-2" asChild>
                          <a href={partner.website} target="_blank" rel="noopener noreferrer">
                            <Globe className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                      {partner.facebook && (
                        <Button variant="outline" size="sm" className="p-2" asChild>
                          <a href={partner.facebook} target="_blank" rel="noopener noreferrer">
                            <Facebook className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                      {partner.instagram && (
                        <Button variant="outline" size="sm" className="p-2" asChild>
                          <a href={partner.instagram} target="_blank" rel="noopener noreferrer">
                            <Instagram className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <Badge variant="secondary">{partner.service}</Badge>
                    <div className="text-xs text-gray-500">
                      Joined: {partner.joinedDate}
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full mt-4 border-gmh-slate text-gmh-slate hover:bg-gmh-slate hover:text-white"
                  >
                    View Profile
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-gmh-slate text-white text-center">
          <div className="container mx-auto px-4 max-w-2xl">
            <Star className="w-10 h-10 text-gmh-amber mx-auto mb-4" />
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Want to be a Founding Partner?
            </h2>
            <p className="text-white/80 mb-6">
              We are still accepting a limited number of Founding Partners. Lock in lifetime benefits and get listed before the marketplace opens to everyone.
            </p>
            <Button
              onClick={() => navigate("/founding-member-benefits")}
              className="bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate font-bold px-8 py-3 rounded-full"
            >
              See Founding Partner Benefits
            </Button>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default FoundingMembers;
