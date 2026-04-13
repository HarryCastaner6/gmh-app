import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Paintbrush, Hammer, Wrench, Zap, Droplets, TreePine, Truck, Shield, ChevronRight, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const serviceCategories = [
  { icon: Paintbrush, label: "Painters", color: "bg-blue-500" },
  { icon: Hammer, label: "Remodelers", color: "bg-amber-500" },
  { icon: Wrench, label: "Plumbers", color: "bg-cyan-500" },
  { icon: Zap, label: "Electricians", color: "bg-yellow-500" },
  { icon: Droplets, label: "Cleaners", color: "bg-teal-500" },
  { icon: TreePine, label: "Landscapers", color: "bg-green-500" },
  { icon: Truck, label: "Movers", color: "bg-orange-500" },
  { icon: Shield, label: "Roofers", color: "bg-red-500" },
];

const featuredPros = [
  { name: "Martinez Painting Co.", service: "Interior & Exterior Painting", rating: 4.9, reviews: 127, location: "Austin, TX" },
  { name: "Elite Home Remodeling", service: "Kitchen & Bath Remodels", rating: 4.8, reviews: 89, location: "Dallas, TX" },
  { name: "Quick Fix Plumbing", service: "Residential Plumbing", rating: 4.9, reviews: 203, location: "Houston, TX" },
  { name: "Bright Spark Electric", service: "Electrical Services", rating: 4.7, reviews: 156, location: "San Antonio, TX" },
];

export const HomeV2VideoHero = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/directory?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <section className="relative w-full overflow-hidden">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-gmh-slate via-gmh-slate-light to-[hsl(215,28%,22%)] pt-28 sm:pt-36 pb-20 sm:pb-32">
        {/* Subtle grid pattern overlay */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }} />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Headline */}
          <h1
            className={`text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-tight mb-6 transition-all duration-1000 ${
              isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            Find Trusted Pros<br />
            <span className="text-gmh-emerald">For Any Job</span>
          </h1>

          <p
            className={`text-white/70 text-lg sm:text-xl max-w-2xl mx-auto mb-10 transition-all duration-1000 delay-200 ${
              isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            Painters, remodelers, plumbers, electricians and more — browse verified local service professionals, read reviews, and get connected instantly.
          </p>

          {/* Search Bar */}
          <div
            className={`max-w-2xl mx-auto mb-12 transition-all duration-1000 delay-300 ${
              isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div className="flex items-center bg-white rounded-full shadow-2xl p-1.5 sm:p-2">
              <div className="flex items-center gap-2 flex-1 px-4">
                <Search className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="What service do you need?"
                  className="w-full bg-transparent outline-none text-foreground text-base placeholder:text-muted-foreground"
                />
              </div>
              <Button
                onClick={handleSearch}
                className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white font-semibold rounded-full px-6 sm:px-8 py-3 text-sm sm:text-base transition-all"
              >
                Search
              </Button>
            </div>
          </div>

          {/* Service Category Pills */}
          <div
            className={`flex flex-wrap justify-center gap-3 transition-all duration-1000 delay-500 ${
              isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            {serviceCategories.map((cat) => (
              <button
                key={cat.label}
                onClick={() => navigate(`/directory?search=${encodeURIComponent(cat.label)}`)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105 border border-white/10"
              >
                <cat.icon className="h-4 w-4" />
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-gmh-emerald py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold">500+</div>
              <div className="text-white/80 text-sm">Service Pros</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold">50+</div>
              <div className="text-white/80 text-sm">Service Categories</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold">10K+</div>
              <div className="text-white/80 text-sm">Jobs Completed</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold">4.8</div>
              <div className="text-white/80 text-sm">Avg. Rating</div>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Pros Section */}
      <div className="bg-white py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground mb-4">
              Top-Rated <span className="text-gmh-emerald">Service Pros</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Browse verified professionals ready to help with your next project.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredPros.map((pro, i) => (
              <button
                key={i}
                onClick={() => navigate('/directory')}
                className="bg-white rounded-2xl border border-border p-5 text-left hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
              >
                {/* Avatar placeholder */}
                <div className="w-14 h-14 rounded-xl bg-gmh-slate/10 flex items-center justify-center mb-4 group-hover:bg-gmh-emerald/10 transition-colors">
                  <Wrench className="w-6 h-6 text-gmh-slate group-hover:text-gmh-emerald transition-colors" />
                </div>

                <h3 className="font-bold text-foreground text-base mb-1">{pro.name}</h3>
                <p className="text-muted-foreground text-sm mb-3">{pro.service}</p>

                <div className="flex items-center gap-1 mb-2">
                  <Star className="w-4 h-4 fill-gmh-amber text-gmh-amber" />
                  <span className="font-semibold text-sm">{pro.rating}</span>
                  <span className="text-muted-foreground text-xs">({pro.reviews} reviews)</span>
                </div>

                <div className="flex items-center gap-1 text-muted-foreground text-xs">
                  <MapPin className="w-3.5 h-3.5" />
                  {pro.location}
                </div>
              </button>
            ))}
          </div>

          <div className="text-center mt-10">
            <Button
              onClick={() => navigate('/directory')}
              className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white font-semibold rounded-full px-8 py-3 h-auto text-base transition-all hover:scale-105"
            >
              Browse All Pros
              <ChevronRight className="w-5 h-5 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
