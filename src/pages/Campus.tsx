import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Star, MapPin, Shield, Wrench, ArrowRight } from "lucide-react";
import { getListings, type ServiceListing } from "@/lib/store";

const CATEGORIES = ["All", "Painting", "Remodeling", "Plumbing", "Electrical", "Landscaping", "Roofing", "Cleaning", "HVAC"];

export default function Campus() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState(initialSearch);

  const allListings = useMemo(() => getListings().filter(l => l.status === "active"), []);

  const filtered = useMemo(() => {
    return allListings.filter((l) => {
      const matchesCategory = filter === "All" || l.category.toLowerCase() === filter.toLowerCase();
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        l.business_name.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [allListings, filter, search]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Title */}
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-2">Browse Service Pros</h1>
            <p className="text-muted-foreground">Find verified local professionals for any job.</p>
          </div>

          {/* Search */}
          <div className="flex items-center gap-2 bg-muted rounded-full px-4 py-2.5 mb-6">
            <Search className="w-5 h-5 text-muted-foreground flex-shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services, businesses, or locations..."
              className="bg-transparent outline-none text-sm w-full"
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-xs text-muted-foreground hover:text-foreground">
                Clear
              </button>
            )}
          </div>

          {/* Category filters */}
          <div className="flex gap-2 mb-8 flex-wrap">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  filter === c
                    ? "bg-gmh-emerald text-white"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Results count */}
          <p className="text-sm text-muted-foreground mb-4">{filtered.length} professionals found</p>

          {/* Listing cards */}
          {filtered.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((listing) => (
                <Card
                  key={listing.id}
                  className="hover:shadow-lg transition-all cursor-pointer group border"
                  onClick={() => navigate(`/circles/${listing.id}`)}
                >
                  <CardContent className="p-5">
                    {/* Photo preview */}
                    {listing.photos.length > 0 && (
                      <div className="aspect-[16/10] rounded-lg overflow-hidden mb-4 bg-muted">
                        <img
                          src={listing.photos[0]}
                          alt={listing.business_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    {listing.photos.length === 0 && (
                      <div className="aspect-[16/10] rounded-lg mb-4 bg-gmh-slate/5 flex items-center justify-center">
                        <Wrench className="w-8 h-8 text-muted-foreground/30" />
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-bold text-foreground group-hover:text-gmh-emerald transition-colors">
                        {listing.business_name}
                      </h3>
                      {listing.verified && (
                        <Badge variant="outline" className="text-[10px] bg-gmh-sky/10 text-gmh-sky border-gmh-sky/30 flex-shrink-0">
                          <Shield className="w-2.5 h-2.5 mr-0.5" />
                          Verified
                        </Badge>
                      )}
                    </div>

                    <Badge variant="outline" className="mb-2 text-xs">{listing.category}</Badge>

                    <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
                      {listing.description.split("\n")[0]}
                    </p>

                    <div className="flex items-center gap-3 text-sm">
                      {listing.rating > 0 && (
                        <span className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-gmh-amber text-gmh-amber" />
                          <span className="font-semibold">{listing.rating}</span>
                          <span className="text-muted-foreground text-xs">({listing.total_reviews})</span>
                        </span>
                      )}
                      {listing.location && (
                        <span className="flex items-center gap-1 text-muted-foreground text-xs">
                          <MapPin className="w-3.5 h-3.5" />
                          {listing.location}
                        </span>
                      )}
                    </div>

                    {listing.price_range && listing.price_range !== "Contact for pricing" && (
                      <p className="text-xs text-muted-foreground mt-2">{listing.price_range}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground mb-4">No service pros found matching your search.</p>
              <Button onClick={() => { setSearch(""); setFilter("All"); }} variant="outline" className="rounded-full">
                Clear Filters
              </Button>
            </Card>
          )}
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
