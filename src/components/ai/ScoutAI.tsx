import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Send, Star, MapPin, ArrowRight, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getListings, type ServiceListing } from "@/lib/store";

function findMatches(query: string): ServiceListing[] {
  const q = query.toLowerCase();
  const listings = getListings().filter(l => l.status === "active");

  const categoryMap: Record<string, string[]> = {
    painting: ["paint", "painter", "walls", "ceiling", "stain", "color", "cabinet"],
    remodeling: ["remodel", "renovation", "kitchen", "bathroom", "basement", "tile"],
    plumbing: ["plumb", "plumber", "leak", "drain", "pipe", "water heater", "faucet", "toilet", "clog"],
    electrical: ["electric", "electrician", "wiring", "outlet", "panel", "ceiling fan", "light"],
    landscaping: ["landscape", "lawn", "yard", "tree", "garden", "patio", "deck"],
    roofing: ["roof", "roofer", "shingle", "gutter", "storm damage"],
    cleaning: ["clean", "cleaner", "maid", "deep clean", "carpet", "window"],
    hvac: ["hvac", "ac", "air conditioning", "heating", "furnace", "thermostat"],
  };

  const scored = listings.map(listing => {
    let score = 0;
    if (listing.business_name.toLowerCase().includes(q)) score += 10;
    if (listing.category.toLowerCase().includes(q)) score += 8;
    if (listing.description.toLowerCase().includes(q)) score += 3;
    if (listing.location.toLowerCase().includes(q)) score += 5;
    for (const [category, keywords] of Object.entries(categoryMap)) {
      if (keywords.some(kw => q.includes(kw)) && listing.category.toLowerCase() === category) score += 8;
    }
    if (listing.verified) score += 1;
    if (listing.rating >= 4.8) score += 1;
    return { listing, score };
  });

  return scored.filter(s => s.score > 0).sort((a, b) => b.score - a.score).slice(0, 4).map(s => s.listing);
}

export function ScoutAI() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ServiceListing[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const navigate = useNavigate();

  const handleSearch = () => {
    if (!query.trim()) return;
    setResults(findMatches(query));
    setHasSearched(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-gmh-emerald/10 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-gmh-emerald" />
        </div>
        <div>
          <h3 className="font-bold text-foreground">Scout AI</h3>
          <p className="text-xs text-muted-foreground">Smart service matching</p>
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Describe what you need help with..."
          className="flex-1 h-11 rounded-xl border border-border px-4 text-sm outline-none focus:border-gmh-emerald"
        />
        <Button onClick={handleSearch} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-xl h-11 px-4">
          <Send className="w-4 h-4" />
        </Button>
      </div>

      {hasSearched && results.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Found {results.length} matching pros for "<span className="font-medium text-foreground">{query}</span>"
          </p>
          {results.map((pro) => (
            <Card key={pro.id} className="cursor-pointer hover:shadow-md hover:border-gmh-emerald/50 transition-all" onClick={() => navigate(`/circles/${pro.id}`)}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gmh-emerald/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-gmh-emerald font-bold text-lg">{pro.business_name.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-foreground truncate">{pro.business_name}</h4>
                    {pro.verified && <Badge variant="outline" className="text-[10px] bg-gmh-sky/10 text-gmh-sky border-gmh-sky/30"><Shield className="w-2 h-2 mr-0.5" />Verified</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">{pro.category}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    {pro.rating > 0 && <span className="flex items-center gap-0.5"><Star className="w-3 h-3 fill-gmh-amber text-gmh-amber" />{pro.rating}</span>}
                    {pro.location && <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" />{pro.location}</span>}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {hasSearched && results.length === 0 && (
        <Card className="p-6 text-center">
          <p className="text-muted-foreground text-sm mb-3">No exact matches found for "{query}".</p>
          <Button onClick={() => navigate("/directory")} variant="outline" className="rounded-full">
            Browse All Pros
          </Button>
        </Card>
      )}
    </div>
  );
}
