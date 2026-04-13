import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { Settings, Users, BarChart3, DollarSign, Edit, Eye, ArrowRight } from "lucide-react";

const listings = [
  { id: "1", name: "Interior & Exterior Painting", status: "active", leads: 24, views: 340, revenue: 1200 },
  { id: "2", name: "Cabinet Refinishing", status: "active", leads: 12, views: 180, revenue: 600 },
  { id: "3", name: "Deck Staining", status: "paused", leads: 5, views: 90, revenue: 250 },
];

export default function CircleManagement() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Manage Listings</h1>
              <p className="text-muted-foreground mt-1">Manage your service listings, track performance, and respond to leads.</p>
            </div>
            <Button onClick={() => navigate("/create-circle")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full">
              New Listing
            </Button>
          </div>

          <Tabs defaultValue="listings">
            <TabsList className="mb-6">
              <TabsTrigger value="listings">My Listings</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="listings" className="space-y-4">
              {listings.map((listing) => (
                <Card key={listing.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-foreground">{listing.name}</h3>
                          <Badge variant="outline" className={listing.status === "active" ? "bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/30" : "bg-muted text-muted-foreground"}>
                            {listing.status === "active" ? "Active" : "Paused"}
                          </Badge>
                        </div>
                        <div className="flex gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{listing.views} views</span>
                          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{listing.leads} leads</span>
                          <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />${listing.revenue}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="rounded-full"><Edit className="w-4 h-4 mr-1" />Edit</Button>
                        <Button variant="outline" size="sm" className="rounded-full"><BarChart3 className="w-4 h-4 mr-1" />Stats</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="analytics">
              <div className="grid sm:grid-cols-3 gap-4 mb-8">
                <Card><CardContent className="p-5 text-center"><p className="text-3xl font-extrabold text-gmh-emerald">41</p><p className="text-sm text-muted-foreground">Total Leads</p></CardContent></Card>
                <Card><CardContent className="p-5 text-center"><p className="text-3xl font-extrabold text-gmh-sky">610</p><p className="text-sm text-muted-foreground">Total Views</p></CardContent></Card>
                <Card><CardContent className="p-5 text-center"><p className="text-3xl font-extrabold text-gmh-amber">$2,050</p><p className="text-sm text-muted-foreground">Revenue</p></CardContent></Card>
              </div>
              <Card className="p-8 text-center text-muted-foreground">
                <p>Detailed analytics charts coming soon.</p>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
