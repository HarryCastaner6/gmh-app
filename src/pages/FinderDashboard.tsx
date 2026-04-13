import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import {
  Search,
  Star,
  MessageSquare,
  Clock,
  ChevronRight,
  Paintbrush,
  Wrench,
  Hammer,
  Zap,
  Droplets,
  TreePine,
  Home,
  ShieldCheck,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Placeholder data — replace with real API calls later
// ---------------------------------------------------------------------------

const POPULAR_CATEGORIES = [
  { label: "Painting", icon: Paintbrush, slug: "painting" },
  { label: "Plumbing", icon: Droplets, slug: "plumbing" },
  { label: "Electrical", icon: Zap, slug: "electrical" },
  { label: "Remodeling", icon: Hammer, slug: "remodeling" },
  { label: "Handyman", icon: Wrench, slug: "handyman" },
  { label: "Landscaping", icon: TreePine, slug: "landscaping" },
  { label: "Roofing", icon: Home, slug: "roofing" },
  { label: "Security", icon: ShieldCheck, slug: "security" },
];

interface ServiceRequest {
  id: string;
  title: string;
  category: string;
  status: "pending" | "matched" | "in_progress" | "completed";
  createdAt: string;
  matchedPros: number;
}

const PLACEHOLDER_REQUESTS: ServiceRequest[] = [
  {
    id: "1",
    title: "Interior painting — living room & hallway",
    category: "Painting",
    status: "matched",
    createdAt: "2026-04-11",
    matchedPros: 3,
  },
  {
    id: "2",
    title: "Fix leaking kitchen faucet",
    category: "Plumbing",
    status: "in_progress",
    createdAt: "2026-04-09",
    matchedPros: 1,
  },
  {
    id: "3",
    title: "Install ceiling fan in bedroom",
    category: "Electrical",
    status: "completed",
    createdAt: "2026-03-28",
    matchedPros: 2,
  },
];

interface SavedPro {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviewCount: number;
  avatarUrl: string | null;
}

const PLACEHOLDER_SAVED_PROS: SavedPro[] = [
  { id: "p1", name: "Carlos Rivera", specialty: "Painting", rating: 4.9, reviewCount: 87, avatarUrl: null },
  { id: "p2", name: "Sarah Kim", specialty: "Plumbing", rating: 4.8, reviewCount: 64, avatarUrl: null },
  { id: "p3", name: "James Mitchell", specialty: "Remodeling", rating: 5.0, reviewCount: 42, avatarUrl: null },
];

interface Message {
  id: string;
  fromName: string;
  preview: string;
  timestamp: string;
  unread: boolean;
}

const PLACEHOLDER_MESSAGES: Message[] = [
  { id: "m1", fromName: "Carlos Rivera", preview: "Hey! I can start the living room painting this Thursday morning if that works.", timestamp: "2h ago", unread: true },
  { id: "m2", fromName: "Sarah Kim", preview: "The faucet part should arrive tomorrow. I'll come by Friday.", timestamp: "5h ago", unread: true },
  { id: "m3", fromName: "GMH Support", preview: "Welcome to GMH! Here are some tips to get started...", timestamp: "2d ago", unread: false },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function statusBadge(status: ServiceRequest["status"]) {
  switch (status) {
    case "pending":
      return <Badge className="bg-gmh-amber/15 text-gmh-amber-700 border-gmh-amber/30 hover:bg-gmh-amber/20">Pending</Badge>;
    case "matched":
      return <Badge className="bg-gmh-sky/15 text-gmh-sky-700 border-gmh-sky/30 hover:bg-gmh-sky/20">Matched</Badge>;
    case "in_progress":
      return <Badge className="bg-gmh-emerald/15 text-gmh-emerald-700 border-gmh-emerald/30 hover:bg-gmh-emerald/20">In Progress</Badge>;
    case "completed":
      return <Badge variant="secondary">Completed</Badge>;
  }
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function FinderDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  const firstName =
    user?.user_metadata?.full_name?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "there";

  const unreadCount = PLACEHOLDER_MESSAGES.filter((m) => m.unread).length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 pt-32 lg:pt-36 max-w-6xl">
        {/* ---- Welcome + Search ---- */}
        <section className="mb-10">
          <h1 className="text-3xl font-bold text-gmh-slate-900 mb-1">
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-gmh-slate-500 mb-6">
            Find trusted local pros for any home project.
          </p>

          <form onSubmit={handleSearch} className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gmh-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What do you need help with? (e.g. paint my kitchen)"
              className="w-full pl-12 pr-28 py-3.5 rounded-xl border border-gmh-slate-200 bg-white text-sm text-gmh-slate-900 placeholder:text-gmh-slate-400 focus:outline-none focus:ring-2 focus:ring-gmh-emerald-500/40 focus:border-gmh-emerald-500 transition"
            />
            <Button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-gmh-emerald-600 hover:bg-gmh-emerald-700 text-white rounded-lg px-5"
            >
              Search
            </Button>
          </form>
        </section>

        {/* ---- Quick Category Grid ---- */}
        <section className="mb-10">
          <h2 className="text-lg font-semibold text-gmh-slate-800 mb-4">Popular Services</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {POPULAR_CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => navigate(`/search?category=${cat.slug}`)}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gmh-slate-100 bg-white hover:border-gmh-emerald-300 hover:shadow-md transition group"
              >
                <div className="p-2.5 rounded-lg bg-gmh-emerald-50 text-gmh-emerald-600 group-hover:bg-gmh-emerald-100 transition">
                  <cat.icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium text-gmh-slate-700">{cat.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* ---- Tabbed Content ---- */}
        <Tabs defaultValue="requests" className="space-y-6">
          <TabsList className="bg-gmh-slate-100">
            <TabsTrigger value="requests" className="data-[state=active]:bg-white">
              <Clock className="h-4 w-4 mr-1.5" />
              My Requests
            </TabsTrigger>
            <TabsTrigger value="saved" className="data-[state=active]:bg-white">
              <Star className="h-4 w-4 mr-1.5" />
              Saved Pros
            </TabsTrigger>
            <TabsTrigger value="messages" className="data-[state=active]:bg-white relative">
              <MessageSquare className="h-4 w-4 mr-1.5" />
              Messages
              {unreadCount > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center h-5 min-w-[20px] px-1 rounded-full bg-gmh-emerald-600 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ---- Requests Tab ---- */}
          <TabsContent value="requests" className="space-y-4">
            {PLACEHOLDER_REQUESTS.length === 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>No Requests Yet</CardTitle>
                  <CardDescription>
                    Search for a service above to create your first request.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              <>
                {PLACEHOLDER_REQUESTS.map((req) => (
                  <Card
                    key={req.id}
                    className="hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => navigate(`/requests/${req.id}`)}
                  >
                    <CardContent className="flex items-center justify-between p-5">
                      <div className="flex-1 min-w-0 mr-4">
                        <div className="flex items-center gap-3 mb-1 flex-wrap">
                          <h3 className="font-semibold text-gmh-slate-900 truncate">{req.title}</h3>
                          {statusBadge(req.status)}
                        </div>
                        <p className="text-sm text-gmh-slate-500">
                          {req.category} &middot; Requested {req.createdAt}
                          {req.matchedPros > 0 && (
                            <span className="text-gmh-emerald-600 font-medium">
                              {" "}&middot; {req.matchedPros} pro{req.matchedPros > 1 ? "s" : ""} matched
                            </span>
                          )}
                        </p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gmh-slate-400 shrink-0" />
                    </CardContent>
                  </Card>
                ))}

                <Button
                  variant="outline"
                  className="w-full border-dashed border-gmh-slate-300 text-gmh-slate-600 hover:border-gmh-emerald-400 hover:text-gmh-emerald-700"
                  onClick={() => navigate("/requests/new")}
                >
                  + New Service Request
                </Button>
              </>
            )}
          </TabsContent>

          {/* ---- Saved Pros Tab ---- */}
          <TabsContent value="saved" className="space-y-4">
            {PLACEHOLDER_SAVED_PROS.length === 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>No Saved Pros</CardTitle>
                  <CardDescription>
                    Tap the heart icon on any pro's profile to save them here for later.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {PLACEHOLDER_SAVED_PROS.map((pro) => (
                  <Card
                    key={pro.id}
                    className="hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => navigate(`/pros/${pro.id}`)}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="h-11 w-11 rounded-full bg-gmh-emerald-100 flex items-center justify-center text-gmh-emerald-700 font-semibold text-sm shrink-0">
                          {pro.name.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gmh-slate-900 truncate">{pro.name}</p>
                          <p className="text-sm text-gmh-slate-500">{pro.specialty}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="h-4 w-4 fill-gmh-amber-400 text-gmh-amber-400" />
                        <span className="font-medium text-gmh-slate-800">{pro.rating}</span>
                        <span className="text-gmh-slate-400">({pro.reviewCount} reviews)</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ---- Messages Tab ---- */}
          <TabsContent value="messages" className="space-y-3">
            {PLACEHOLDER_MESSAGES.length === 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>No Messages</CardTitle>
                  <CardDescription>
                    When a pro responds to your request, the conversation will appear here.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              <>
                {PLACEHOLDER_MESSAGES.map((msg) => (
                  <Card
                    key={msg.id}
                    className={`hover:shadow-md transition-shadow cursor-pointer ${msg.unread ? "border-gmh-emerald-200 bg-gmh-emerald-50/30" : ""}`}
                    onClick={() => navigate(`/messages/${msg.id}`)}
                  >
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className="h-10 w-10 rounded-full bg-gmh-sky-100 flex items-center justify-center text-gmh-sky-700 font-semibold text-sm shrink-0">
                        {msg.fromName.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <p className={`text-sm truncate ${msg.unread ? "font-bold text-gmh-slate-900" : "font-medium text-gmh-slate-700"}`}>
                            {msg.fromName}
                          </p>
                          <span className="text-xs text-gmh-slate-400 shrink-0 ml-2">{msg.timestamp}</span>
                        </div>
                        <p className={`text-sm truncate ${msg.unread ? "text-gmh-slate-700" : "text-gmh-slate-500"}`}>
                          {msg.preview}
                        </p>
                      </div>
                      {msg.unread && (
                        <span className="h-2.5 w-2.5 rounded-full bg-gmh-emerald-500 shrink-0" />
                      )}
                    </CardContent>
                  </Card>
                ))}

                <Button
                  variant="ghost"
                  className="w-full text-gmh-emerald-600 hover:text-gmh-emerald-700 hover:bg-gmh-emerald-50"
                  onClick={() => navigate("/messages")}
                >
                  View all messages
                </Button>
              </>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
