import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Calendar, Clock, MapPin, Phone, Mail, CheckCircle, AlertCircle, ArrowRight } from "lucide-react";

const upcomingBookings = [
  { id: "1", service: "Interior Painting", pro: "Martinez Painting Co.", date: "Apr 18, 2026", time: "9:00 AM", location: "123 Main St, Austin TX", status: "confirmed", phone: "(512) 555-0142" },
  { id: "2", service: "Deck Repair", pro: "Brooks Landscaping", date: "Apr 22, 2026", time: "10:00 AM", location: "456 Oak Ave, Austin TX", status: "pending", phone: "(512) 555-0198" },
];

const pastBookings = [
  { id: "3", service: "Drain Cleaning", pro: "Quick Fix Plumbing", date: "Mar 28, 2026", time: "2:00 PM", location: "789 Elm Dr, Austin TX", status: "completed", rated: true },
  { id: "4", service: "Ceiling Fan Install", pro: "Bright Spark Electric", date: "Mar 15, 2026", time: "11:00 AM", location: "321 Pine Ln, Austin TX", status: "completed", rated: false },
];

export default function Bookings() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please log in</h1>
          <p className="text-muted-foreground">Log in to view your bookings.</p>
          <Button onClick={() => navigate("/login")} className="mt-4 bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full">Log In</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">My Bookings</h1>
              <p className="text-muted-foreground mt-1">Manage your upcoming and past service appointments.</p>
            </div>
            <Button onClick={() => navigate("/directory")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full">
              Book a Pro <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          <Tabs defaultValue="upcoming">
            <TabsList className="mb-6">
              <TabsTrigger value="upcoming">Upcoming ({upcomingBookings.length})</TabsTrigger>
              <TabsTrigger value="past">Past ({pastBookings.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming" className="space-y-4">
              {upcomingBookings.map((b) => (
                <Card key={b.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-foreground text-lg">{b.service}</h3>
                          <Badge variant="outline" className={b.status === "confirmed" ? "bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/30" : "bg-gmh-amber/10 text-gmh-amber border-gmh-amber/30"}>
                            {b.status === "confirmed" ? <><CheckCircle className="w-3 h-3 mr-1" />Confirmed</> : <><AlertCircle className="w-3 h-3 mr-1" />Pending</>}
                          </Badge>
                        </div>
                        <p className="text-sm font-medium text-gmh-sky mb-2">{b.pro}</p>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{b.date}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{b.time}</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{b.location}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="rounded-full"><Phone className="w-4 h-4 mr-1" />{b.phone}</Button>
                        <Button variant="outline" size="sm" className="rounded-full text-destructive hover:text-destructive">Cancel</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="past" className="space-y-4">
              {pastBookings.map((b) => (
                <Card key={b.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-foreground text-lg">{b.service}</h3>
                          <Badge variant="outline" className="bg-muted text-muted-foreground">Completed</Badge>
                        </div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">{b.pro}</p>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{b.date}</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{b.location}</span>
                        </div>
                      </div>
                      {!b.rated && (
                        <Button size="sm" className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full">Leave a Review</Button>
                      )}
                      {b.rated && (
                        <Badge className="bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/30">Reviewed</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
