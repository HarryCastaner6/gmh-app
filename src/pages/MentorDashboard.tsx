import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import {
  Users,
  DollarSign,
  Star,
  TrendingUp,
  MessageSquare,
  Wrench,
  ClipboardList,
  BarChart3,
  UserCog,
  Clock,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Placeholder data — replace with real API calls later
// ---------------------------------------------------------------------------

const BUSINESS_NAME = "Castaner Home Services";

const STATS = {
  totalLeads: 47,
  activeJobs: 5,
  revenueThisMonth: 8_320,
  rating: 4.8,
  reviewCount: 124,
};

interface Lead {
  id: string;
  customerName: string;
  service: string;
  date: string;
  status: "new" | "contacted" | "quoted";
  phone: string;
  email: string;
  location: string;
}

const LEADS: Lead[] = [
  {
    id: "l-1",
    customerName: "Maria Gonzalez",
    service: "Interior Painting",
    date: "Apr 12, 2026",
    status: "new",
    phone: "(305) 555-1234",
    email: "maria.g@email.com",
    location: "Miami, FL",
  },
  {
    id: "l-2",
    customerName: "James O'Brien",
    service: "Kitchen Remodel",
    date: "Apr 11, 2026",
    status: "contacted",
    phone: "(786) 555-9876",
    email: "jobrien@email.com",
    location: "Coral Gables, FL",
  },
  {
    id: "l-3",
    customerName: "Aisha Patel",
    service: "Bathroom Plumbing",
    date: "Apr 10, 2026",
    status: "quoted",
    phone: "(954) 555-4321",
    email: "aisha.p@email.com",
    location: "Fort Lauderdale, FL",
  },
  {
    id: "l-4",
    customerName: "David Kim",
    service: "Exterior Painting",
    date: "Apr 9, 2026",
    status: "new",
    phone: "(305) 555-8765",
    email: "dkim@email.com",
    location: "Doral, FL",
  },
];

interface ServiceListing {
  id: string;
  title: string;
  category: string;
  status: "active" | "paused";
  impressions: number;
  leads: number;
}

const SERVICE_LISTINGS: ServiceListing[] = [
  {
    id: "s-1",
    title: "Interior & Exterior Painting",
    category: "Painting",
    status: "active",
    impressions: 1_240,
    leads: 18,
  },
  {
    id: "s-2",
    title: "Full Kitchen Remodeling",
    category: "Remodeling",
    status: "active",
    impressions: 890,
    leads: 12,
  },
  {
    id: "s-3",
    title: "Residential Plumbing Repair",
    category: "Plumbing",
    status: "active",
    impressions: 670,
    leads: 9,
  },
  {
    id: "s-4",
    title: "Bathroom Renovation",
    category: "Remodeling",
    status: "paused",
    impressions: 320,
    leads: 4,
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const leadStatusConfig: Record<Lead["status"], { label: string; className: string }> = {
  new: { label: "New", className: "bg-gmh-emerald/15 text-gmh-emerald border-gmh-emerald/30" },
  contacted: { label: "Contacted", className: "bg-gmh-sky/15 text-gmh-sky border-gmh-sky/30" },
  quoted: { label: "Quoted", className: "bg-gmh-amber/15 text-gmh-amber border-gmh-amber/30" },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function MentorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("leads");

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 pt-32 lg:pt-36 space-y-8">
        {/* ---- Welcome Banner ---- */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gmh-slate">
              Welcome back, {BUSINESS_NAME}
            </h1>
            <p className="text-muted-foreground mt-1">
              Here is what is happening with your business today.
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => navigate("/profile/edit")}
              className="border-gmh-slate/20"
            >
              <UserCog className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
            <Button
              onClick={() => navigate("/analytics")}
              className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              View Analytics
            </Button>
          </div>
        </div>

        {/* ---- Stats Overview ---- */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Leads */}
          <Card className="border-gmh-emerald/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Leads
              </CardTitle>
              <div className="rounded-md bg-gmh-emerald/10 p-2">
                <Users className="h-4 w-4 text-gmh-emerald" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gmh-slate">{STATS.totalLeads}</div>
              <p className="text-xs text-gmh-emerald mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> +12% from last month
              </p>
            </CardContent>
          </Card>

          {/* Active Jobs */}
          <Card className="border-gmh-sky/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Jobs
              </CardTitle>
              <div className="rounded-md bg-gmh-sky/10 p-2">
                <Wrench className="h-4 w-4 text-gmh-sky" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gmh-slate">{STATS.activeJobs}</div>
              <p className="text-xs text-muted-foreground mt-1">2 starting this week</p>
            </CardContent>
          </Card>

          {/* Revenue This Month */}
          <Card className="border-gmh-amber/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Revenue This Month
              </CardTitle>
              <div className="rounded-md bg-gmh-amber/10 p-2">
                <DollarSign className="h-4 w-4 text-gmh-amber" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gmh-slate">
                ${STATS.revenueThisMonth.toLocaleString()}
              </div>
              <p className="text-xs text-gmh-emerald mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> +8% from last month
              </p>
            </CardContent>
          </Card>

          {/* Rating */}
          <Card className="border-gmh-emerald/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Rating
              </CardTitle>
              <div className="rounded-md bg-gmh-emerald/10 p-2">
                <Star className="h-4 w-4 text-gmh-emerald" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gmh-slate">{STATS.rating}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Based on {STATS.reviewCount} reviews
              </p>
            </CardContent>
          </Card>
        </div>

        {/* ---- Tabbed Content ---- */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="leads" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Recent Leads
              <Badge className="ml-1 bg-gmh-emerald/15 text-gmh-emerald border-gmh-emerald/30 text-xs">
                {LEADS.filter((l) => l.status === "new").length} new
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="listings" className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4" />
              Service Listings
            </TabsTrigger>
          </TabsList>

          {/* ---- Leads Tab ---- */}
          <TabsContent value="leads" className="space-y-4">
            {LEADS.map((lead) => {
              const badge = leadStatusConfig[lead.status];
              return (
                <Card
                  key={lead.id}
                  className="hover:shadow-md transition-shadow border-l-4 border-l-gmh-emerald/60"
                >
                  <CardContent className="p-5">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      {/* Left — customer info */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-gmh-slate text-lg">
                            {lead.customerName}
                          </h3>
                          <Badge variant="outline" className={badge.className}>
                            {badge.label}
                          </Badge>
                        </div>
                        <p className="text-sm font-medium text-gmh-emerald">{lead.service}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {lead.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {lead.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {lead.phone}
                          </span>
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {lead.email}
                          </span>
                        </div>
                      </div>

                      {/* Right — actions */}
                      <div className="flex gap-2 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-gmh-slate/20"
                        >
                          View Details
                        </Button>
                        <Button
                          size="sm"
                          className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white"
                        >
                          Respond
                          <ArrowRight className="h-3.5 w-3.5 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            <div className="text-center pt-2">
              <Button variant="link" className="text-gmh-emerald">
                View all leads
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </TabsContent>

          {/* ---- Service Listings Tab ---- */}
          <TabsContent value="listings" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {SERVICE_LISTINGS.map((listing) => (
                <Card
                  key={listing.id}
                  className="hover:shadow-md transition-shadow"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg text-gmh-slate">
                          {listing.title}
                        </CardTitle>
                        <CardDescription>{listing.category}</CardDescription>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          listing.status === "active"
                            ? "bg-gmh-emerald/15 text-gmh-emerald border-gmh-emerald/30"
                            : "bg-gmh-amber/15 text-gmh-amber border-gmh-amber/30"
                        }
                      >
                        {listing.status === "active" ? "Active" : "Paused"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Impressions</span>
                      <span className="font-medium text-gmh-slate">
                        {listing.impressions.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Leads Generated</span>
                      <span className="font-medium text-gmh-slate">{listing.leads}</span>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 border-gmh-slate/20"
                      >
                        Edit Listing
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 bg-gmh-sky hover:bg-gmh-sky/90 text-white"
                      >
                        <BarChart3 className="h-3.5 w-3.5 mr-1" />
                        Stats
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center pt-2">
              <Button className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white">
                + Add New Service Listing
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {/* ---- Quick Actions Footer ---- */}
        <Card className="border-gmh-slate/10 bg-gmh-slate/[0.02]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-gmh-slate">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => navigate("/profile/edit")}
                className="border-gmh-slate/20"
              >
                <UserCog className="h-4 w-4 mr-2" />
                Edit Business Profile
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/analytics")}
                className="border-gmh-sky/30 text-gmh-sky hover:bg-gmh-sky/10"
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                View Full Analytics
              </Button>
              <Button
                variant="outline"
                onClick={() => setActiveTab("leads")}
                className="border-gmh-emerald/30 text-gmh-emerald hover:bg-gmh-emerald/10"
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Respond to Leads
              </Button>
              <Button
                variant="outline"
                onClick={() => setActiveTab("listings")}
                className="border-gmh-amber/30 text-gmh-amber hover:bg-gmh-amber/10"
              >
                <ClipboardList className="h-4 w-4 mr-2" />
                Manage Listings
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
