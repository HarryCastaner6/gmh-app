import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { FooterSection } from "@/components/sections/FooterSection";
import { Search, Star, MapPin, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

interface ServicePro {
  id: string;
  businessName: string;
  category: string;
  description: string;
  location: string;
  rating: number;
  reviews: number;
  priceRange: string;
  imageUrl: string;
  verified: boolean;
}

const CATEGORIES = [
  "All",
  "Painting",
  "Plumbing",
  "Electrical",
  "HVAC",
  "Landscaping",
  "Roofing",
  "Carpentry",
  "Cleaning",
  "Handyman",
  "Moving",
  "Pest Control",
  "Flooring",
];

const SERVICE_PROS: ServicePro[] = [
  {
    id: "1",
    businessName: "Mike's Premium Painting",
    category: "Painting",
    description: "Interior & exterior residential painting. 10+ years of experience with clean, on-time finishes.",
    location: "Miami, FL",
    rating: 4.8,
    reviews: 34,
    priceRange: "$200 - $2,000",
    imageUrl: "https://placehold.co/400x300/10b981/ffffff?text=Painting",
    verified: true,
  },
  {
    id: "2",
    businessName: "Elite Plumbing Solutions",
    category: "Plumbing",
    description: "24/7 emergency plumbing, fixture installs, leak repairs, and full bathroom remodels.",
    location: "Fort Lauderdale, FL",
    rating: 4.9,
    reviews: 87,
    priceRange: "$100 - $3,000",
    imageUrl: "https://placehold.co/400x300/3b82f6/ffffff?text=Plumbing",
    verified: true,
  },
  {
    id: "3",
    businessName: "Spark Electric Co.",
    category: "Electrical",
    description: "Licensed electrician for panel upgrades, outlet installs, and smart home wiring.",
    location: "Miami, FL",
    rating: 4.7,
    reviews: 45,
    priceRange: "$150 - $5,000",
    imageUrl: "https://placehold.co/400x300/f59e0b/ffffff?text=Electrical",
    verified: true,
  },
  {
    id: "4",
    businessName: "Sunshine Landscaping",
    category: "Landscaping",
    description: "Lawn care, garden design, tree trimming, and irrigation system installs.",
    location: "Miami, FL",
    rating: 4.7,
    reviews: 52,
    priceRange: "$50 - $1,500",
    imageUrl: "https://placehold.co/400x300/22c55e/ffffff?text=Landscaping",
    verified: false,
  },
  {
    id: "5",
    businessName: "Cool Breeze HVAC",
    category: "HVAC",
    description: "AC repair, installation, and maintenance. Same-day service available.",
    location: "Boca Raton, FL",
    rating: 4.6,
    reviews: 29,
    priceRange: "$80 - $4,000",
    imageUrl: "https://placehold.co/400x300/0ea5e9/ffffff?text=HVAC",
    verified: true,
  },
  {
    id: "6",
    businessName: "TopNotch Roofing",
    category: "Roofing",
    description: "Roof repair, replacement, and storm damage restoration. Free inspections.",
    location: "West Palm Beach, FL",
    rating: 4.5,
    reviews: 18,
    priceRange: "$500 - $15,000",
    imageUrl: "https://placehold.co/400x300/ef4444/ffffff?text=Roofing",
    verified: false,
  },
  {
    id: "7",
    businessName: "Handy Harry",
    category: "Handyman",
    description: "General repairs, furniture assembly, drywall patching, and odd jobs.",
    location: "Miami, FL",
    rating: 4.4,
    reviews: 63,
    priceRange: "$50 - $500",
    imageUrl: "https://placehold.co/400x300/8b5cf6/ffffff?text=Handyman",
    verified: true,
  },
  {
    id: "8",
    businessName: "Spotless Clean Co.",
    category: "Cleaning",
    description: "Deep cleaning, move-in/out cleaning, and recurring house cleaning services.",
    location: "Coral Gables, FL",
    rating: 4.8,
    reviews: 41,
    priceRange: "$80 - $600",
    imageUrl: "https://placehold.co/400x300/ec4899/ffffff?text=Cleaning",
    verified: true,
  },
];

export default function Circles() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = SERVICE_PROS.filter((pro) => {
    const matchesCategory =
      activeCategory === "All" || pro.category === activeCategory;
    const matchesSearch =
      !searchTerm ||
      pro.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pro.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pro.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pro.location.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative pt-[calc(var(--header-height,4rem)+var(--banner-height,0px))] pb-6 px-4 bg-gradient-to-b from-gmh-slate via-gmh-slate to-gmh-slate/95">
        <div className="relative max-w-3xl mx-auto text-center pt-10 pb-2">
          <Badge className="mb-3 bg-white/10 text-white border-white/20">
            <Filter className="w-3.5 h-3.5 mr-1" />
            Service Directory
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            Browse Services
          </h1>
          <p className="text-lg text-white/70 mb-6">
            Find trusted local professionals for any home service need.
          </p>

          {/* Search */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search by service, name, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-14 pr-4 h-14 text-base bg-white border-0 rounded-full shadow-lg focus:ring-2 focus:ring-gmh-emerald"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category Filters */}
      <section className="border-b border-border bg-white sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4">
          <div
            className="flex gap-1 overflow-x-auto py-3 scrollbar-hide"
            style={{ scrollbarWidth: "none" }}
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  activeCategory === cat
                    ? "bg-gmh-emerald text-white"
                    : "bg-gray-100 text-gmh-slate hover:bg-gray-200"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">
              {filtered.length} service{filtered.length !== 1 ? "s" : ""} found
              {activeCategory !== "All" && (
                <span>
                  {" "}
                  in <span className="font-medium text-gmh-slate">{activeCategory}</span>
                </span>
              )}
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <Search className="w-14 h-14 text-muted-foreground/40 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gmh-slate mb-2">
                No services found
              </h3>
              <p className="text-muted-foreground mb-4">
                Try a different category or search term.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setActiveCategory("All");
                }}
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map((pro) => (
                <Card
                  key={pro.id}
                  onClick={() => navigate(`/circles/${pro.id}`)}
                  className="cursor-pointer group overflow-hidden border border-border/60 hover:shadow-md transition-shadow"
                >
                  <div className="aspect-[16/10] overflow-hidden relative">
                    <img
                      src={pro.imageUrl}
                      alt={pro.businessName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {pro.verified && (
                      <Badge className="absolute top-2 right-2 bg-gmh-sky text-white border-0 text-[10px]">
                        Verified
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-semibold text-gmh-slate text-base truncate flex-1">
                        {pro.businessName}
                      </h3>
                    </div>
                    <p className="text-sm text-gmh-emerald font-medium mb-2">
                      {pro.category}
                    </p>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {pro.description}
                    </p>

                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {pro.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-gmh-amber text-gmh-amber" />
                        {pro.rating} ({pro.reviews})
                      </span>
                    </div>

                    <div className="text-sm font-medium text-gmh-slate">
                      {pro.priceRange}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      <FooterSection />
    </div>
  );
}
