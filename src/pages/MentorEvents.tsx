import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { Calendar, Clock, MapPin, Users, Plus, Video } from "lucide-react";

const myEvents = [
  { id: "1", title: "Free Painting Consultation Day", date: "Apr 25, 2026", time: "10:00 AM - 4:00 PM", location: "Martinez Painting HQ, Austin TX", attendees: 12, type: "In Person" },
  { id: "2", title: "DIY Tips: Prep Your Walls Right", date: "May 2, 2026", time: "7:00 PM", location: "Online (Zoom)", attendees: 45, type: "Virtual" },
];

export default function MentorEvents() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">My Events</h1>
              <p className="text-muted-foreground mt-1">Host workshops and events to attract new customers.</p>
            </div>
            <Button className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full">
              <Plus className="w-4 h-4 mr-1" />Create Event
            </Button>
          </div>

          <div className="space-y-4">
            {myEvents.map((event) => (
              <Card key={event.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-foreground text-lg">{event.title}</h3>
                        <Badge variant="outline" className={event.type === "Virtual" ? "bg-gmh-sky/10 text-gmh-sky border-gmh-sky/30" : "bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/30"}>
                          {event.type === "Virtual" ? <><Video className="w-3 h-3 mr-1" />Virtual</> : event.type}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{event.date}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{event.time}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{event.location}</span>
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{event.attendees} RSVPs</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="rounded-full">Edit</Button>
                      <Button variant="outline" size="sm" className="rounded-full">View RSVPs</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
