import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Calendar, Clock, MapPin, MessageSquare, Star, ArrowRight } from "lucide-react";

const placeholderJobs = [
  {
    id: "1",
    service: "Kitchen Remodel",
    pro: "Elite Home Remodeling",
    date: "2026-04-15",
    time: "9:00 AM",
    status: "in_progress",
    location: "123 Main St, Austin TX",
  },
  {
    id: "2",
    service: "Exterior Painting",
    pro: "Martinez Painting Co.",
    date: "2026-04-20",
    time: "8:00 AM",
    status: "scheduled",
    location: "456 Oak Ave, Austin TX",
  },
  {
    id: "3",
    service: "Bathroom Plumbing",
    pro: "Quick Fix Plumbing",
    date: "2026-04-10",
    time: "2:00 PM",
    status: "completed",
    location: "789 Elm Dr, Austin TX",
  },
];

const statusStyles: Record<string, { label: string; className: string }> = {
  scheduled: { label: "Scheduled", className: "bg-gmh-sky/10 text-gmh-sky border-gmh-sky/30" },
  in_progress: { label: "In Progress", className: "bg-gmh-amber/10 text-gmh-amber border-gmh-amber/30" },
  completed: { label: "Completed", className: "bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/30" },
};

export default function Sessions() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please log in</h1>
          <p className="text-muted-foreground">You need to be logged in to view your service requests.</p>
          <Button onClick={() => navigate("/login")} className="mt-4 bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full">
            Log In
          </Button>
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
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">My Service Requests</h1>
              <p className="text-muted-foreground mt-1">Track all your active and past service jobs.</p>
            </div>
            <Button onClick={() => navigate("/directory")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full">
              Find a Pro
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          <div className="space-y-4">
            {placeholderJobs.map((job) => {
              const status = statusStyles[job.status];
              return (
                <Card key={job.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-foreground text-lg">{job.service}</h3>
                          <Badge variant="outline" className={status.className}>
                            {status.label}
                          </Badge>
                        </div>
                        <p className="text-sm font-medium text-gmh-emerald mb-2">{job.pro}</p>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{job.date}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{job.time}</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="rounded-full">
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Message
                        </Button>
                        {job.status === "completed" && (
                          <Button variant="outline" size="sm" className="rounded-full">
                            <Star className="w-4 h-4 mr-1" />
                            Review
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {placeholderJobs.length === 0 && (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground mb-4">No service requests yet.</p>
              <Button onClick={() => navigate("/directory")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full">
                Find a Service Pro
              </Button>
            </Card>
          )}
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
