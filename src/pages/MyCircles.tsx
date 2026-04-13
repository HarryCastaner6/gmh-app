import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { FooterSection } from "@/components/sections/FooterSection";
import {
  Search,
  Plus,
  Briefcase,
  Bookmark,
  Star,
  MapPin,
  Eye,
  Settings,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ServiceListing {
  id: string;
  name: string;
  category: string;
  description: string;
  location: string;
  rating: number;
  reviews: number;
  priceRange: string;
  imageUrl: string;
  status: "active" | "pending" | "draft";
}

// Placeholder data — pro's own listings
const MY_LISTINGS: ServiceListing[] = [
  {
    id: "1",
    name: "Mike's Premium Painting",
    category: "Painting",
    description: "Interior & exterior residential painting with 10+ years experience.",
    location: "Miami, FL",
    rating: 4.8,
    reviews: 34,
    priceRange: "$200 - $2,000",
    imageUrl: "https://placehold.co/400x300/10b981/ffffff?text=Painting",
    status: "active",
  },
  {
    id: "2",
    name: "Mike's Drywall Repair",
    category: "Handyman",
    description: "Drywall patching, texturing, and finishing for any room.",
    location: "Miami, FL",
    rating: 4.6,
    reviews: 12,
    priceRange: "$75 - $500",
    imageUrl: "https://placehold.co/400x300/0ea5e9/ffffff?text=Drywall",
    status: "active",
  },
  {
    id: "3",
    name: "Exterior Power Washing",
    category: "Cleaning",
    description: "Driveways, patios, siding — professional pressure washing.",
    location: "Miami, FL",
    rating: 0,
    reviews: 0,
    priceRange: "$100 - $400",
    imageUrl: "https://placehold.co/400x300/f59e0b/ffffff?text=Washing",
    status: "draft",
  },
];

// Placeholder data — customer's saved services
const SAVED_SERVICES: ServiceListing[] = [
  {
    id: "10",
    name: "Elite Plumbing Solutions",
    category: "Plumbing",
    description: "24/7 emergency plumbing, fixture installs, and pipe repair.",
    location: "Fort Lauderdale, FL",
    rating: 4.9,
    reviews: 87,
    priceRange: "$100 - $3,000",
    imageUrl: "https://placehold.co/400x300/3b82f6/ffffff?text=Plumbing",
    status: "active",
  },
  {
    id: "11",
    name: "Sunshine Landscaping",
    category: "Landscaping",
    description: "Lawn care, garden design, tree trimming, and irrigation.",
    location: "Miami, FL",
    rating: 4.7,
    reviews: 52,
    priceRange: "$50 - $1,500",
    imageUrl: "https://placehold.co/400x300/22c55e/ffffff?text=Landscaping",
    status: "active",
  },
];

const STATUS_STYLES: Record<string, string> = {
  active: "bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/20",
  pending: "bg-gmh-amber/10 text-gmh-amber border-gmh-amber/20",
  draft: "bg-gray-100 text-gray-500 border-gray-200",
};

function ServiceCard({
  listing,
  isOwned,
  onView,
  onManage,
}: {
  listing: ServiceListing;
  isOwned?: boolean;
  onView: () => void;
  onManage?: () => void;
}) {
  return (
    <Card
      onClick={onView}
      className="cursor-pointer group overflow-hidden border border-border/60 hover:shadow-md transition-shadow"
    >
      <div className="aspect-[16/10] overflow-hidden">
        <img
          src={listing.imageUrl}
          alt={listing.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gmh-slate text-base truncate">
              {listing.name}
            </h3>
            <p className="text-sm text-muted-foreground">{listing.category}</p>
          </div>
          <Badge
            variant="outline"
            className={cn("text-[10px] capitalize ml-2 shrink-0", STATUS_STYLES[listing.status])}
          >
            {listing.status}
          </Badge>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {listing.description}
        </p>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {listing.location}
          </span>
          {listing.rating > 0 && (
            <span className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-gmh-amber text-gmh-amber" />
              {listing.rating} ({listing.reviews})
            </span>
          )}
        </div>

        <div className="text-sm font-medium text-gmh-slate mt-2">
          {listing.priceRange}
        </div>

        {isOwned && (
          <div className="flex gap-2 mt-3">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 text-xs h-8"
              onClick={(e) => {
                e.stopPropagation();
                onView();
              }}
            >
              <Eye className="h-3 w-3 mr-1" />
              View
            </Button>
            <Button
              size="sm"
              className="flex-1 text-xs h-8 bg-gmh-slate hover:bg-gmh-slate/90 text-white"
              onClick={(e) => {
                e.stopPropagation();
                onManage?.();
              }}
            >
              <Settings className="h-3 w-3 mr-1" />
              Manage
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function MyCircles() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"listings" | "saved">("listings");

  const filteredListings = MY_LISTINGS.filter(
    (l) =>
      !searchQuery ||
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSaved = SAVED_SERVICES.filter(
    (l) =>
      !searchQuery ||
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabs = [
    {
      key: "listings" as const,
      label: "My Listings",
      icon: <Briefcase className="w-4 h-4" />,
      count: MY_LISTINGS.length,
    },
    {
      key: "saved" as const,
      label: "Saved Services",
      icon: <Bookmark className="w-4 h-4" />,
      count: SAVED_SERVICES.length,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main>
        {/* Hero */}
        <section className="relative pt-[calc(var(--header-height,4rem)+var(--banner-height,0px))] pb-4 md:pb-6 px-4 bg-gradient-to-b from-gmh-slate via-gmh-slate to-gmh-slate/95 overflow-hidden">
          <div className="relative max-w-3xl mx-auto text-center pt-8 pb-2">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
              My Services
            </h1>
            <p className="text-lg text-white/70 mb-5">
              Manage your listings or view services you have saved.
            </p>

            {/* Search */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search your services..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-14 pr-4 h-14 text-base bg-white border-0 rounded-full shadow-lg focus:ring-2 focus:ring-gmh-emerald"
                />
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Tabs + Content */}
        <section className="py-6 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between border-b border-border mb-6">
              <div className="flex items-center gap-6">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      "pb-3 text-sm font-medium transition-colors relative flex items-center gap-1.5",
                      activeTab === tab.key
                        ? "text-gmh-emerald"
                        : "text-gmh-slate hover:text-gmh-slate/70"
                    )}
                  >
                    {tab.icon}
                    {tab.label} ({tab.count})
                    {activeTab === tab.key && (
                      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gmh-emerald" />
                    )}
                  </button>
                ))}
              </div>

              <Button
                onClick={() => navigate("/create-listing")}
                className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white gap-2"
              >
                <Plus className="h-4 w-4" />
                New Listing
              </Button>
            </div>

            {/* My Listings tab */}
            {activeTab === "listings" && (
              <>
                {filteredListings.length === 0 ? (
                  <div className="text-center py-16">
                    <Briefcase className="w-14 h-14 text-muted-foreground/40 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2 text-gmh-slate">
                      No listings yet
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      Create your first service listing to start getting customers.
                    </p>
                    <Button
                      onClick={() => navigate("/create-listing")}
                      className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create a Listing
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredListings.map((listing) => (
                      <ServiceCard
                        key={listing.id}
                        listing={listing}
                        isOwned
                        onView={() => navigate(`/services/${listing.id}`)}
                        onManage={() => navigate(`/services/${listing.id}?tab=manage`)}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Saved Services tab */}
            {activeTab === "saved" && (
              <>
                {filteredSaved.length === 0 ? (
                  <div className="text-center py-16">
                    <Bookmark className="w-14 h-14 text-muted-foreground/40 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2 text-gmh-slate">
                      No saved services
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      Browse the directory and save services you are interested in.
                    </p>
                    <Button
                      onClick={() => navigate("/browse")}
                      className="bg-gmh-slate hover:bg-gmh-slate/90 text-white"
                    >
                      Browse Services
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredSaved.map((listing) => (
                      <ServiceCard
                        key={listing.id}
                        listing={listing}
                        onView={() => navigate(`/services/${listing.id}`)}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>

      <FooterSection />
    </div>
  );
}
