import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Clock, Users } from "lucide-react";

const events = [
  {
    id: 1,
    name: "Intro to Tile Installation",
    date: "Sat, Apr 25, 2026",
    time: "10:00 AM - 1:00 PM",
    location: "Home Depot Workshop Room, Austin TX",
    description:
      "Learn the basics of tile layout, cutting, and grouting from a licensed contractor. All materials provided. Perfect for first-time DIYers.",
    category: "DIY Workshop",
    spots: 8,
  },
  {
    id: 2,
    name: "Pro Networking Mixer",
    date: "Thu, May 1, 2026",
    time: "6:00 PM - 8:30 PM",
    location: "The Rustic, Dallas TX",
    description:
      "Monthly networking event for local service professionals. Meet general contractors, electricians, plumbers, and designers. Light bites and drinks included.",
    category: "Networking",
    spots: 35,
  },
  {
    id: 3,
    name: "Kitchen Renovation Planning 101",
    date: "Sat, May 10, 2026",
    time: "9:00 AM - 12:00 PM",
    location: "GMH Community Center, Houston TX",
    description:
      "A step-by-step walkthrough of planning a kitchen remodel — budgeting, permits, hiring the right pros, and avoiding common pitfalls.",
    category: "Workshop",
    spots: 15,
  },
  {
    id: 4,
    name: "Landscape Design for Small Yards",
    date: "Sun, May 18, 2026",
    time: "2:00 PM - 4:00 PM",
    location: "Zilker Botanical Garden, Austin TX",
    description:
      "Hands-on workshop with a landscape architect covering drought-friendly plants, hardscaping basics, and maximizing small outdoor spaces.",
    category: "DIY Workshop",
    spots: 12,
  },
  {
    id: 5,
    name: "Growing Your Home Service Business",
    date: "Wed, May 28, 2026",
    time: "7:00 PM - 9:00 PM",
    location: "Virtual (Zoom)",
    description:
      "Webinar for service pros on lead generation, pricing strategies, building reviews, and scaling from solo operator to small team.",
    category: "Business Class",
    spots: 50,
  },
];

const categoryColors: Record<string, string> = {
  "DIY Workshop": "bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/30",
  Networking: "bg-gmh-amber/10 text-gmh-amber border-gmh-amber/30",
  Workshop: "bg-gmh-sky/10 text-gmh-sky border-gmh-sky/30",
  "Business Class": "bg-gmh-slate/10 text-gmh-slate border-gmh-slate/30",
};

const Events = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />

      {/* Hero */}
      <section className="pt-48 sm:pt-56 md:pt-64 pb-16 bg-gradient-to-br from-gmh-slate via-gmh-slate-light to-gmh-slate">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold mb-6">
            Local Events & Workshops
          </h1>
          <p className="text-lg md:text-xl text-muted max-w-2xl mx-auto">
            Sharpen your skills, meet local pros, and tackle your next project
            with confidence. From DIY classes to networking mixers, there is
            something for everyone.
          </p>
        </div>
      </section>

      {/* Category filters */}
      <section className="py-8 border-b">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-3 justify-center">
            {["All Events", "DIY Workshop", "Networking", "Workshop", "Business Class"].map(
              (cat) => (
                <Badge
                  key={cat}
                  variant={cat === "All Events" ? "default" : "outline"}
                  className="cursor-pointer px-4 py-1.5 text-sm"
                >
                  {cat}
                </Badge>
              )
            )}
          </div>
        </div>
      </section>

      {/* Event cards */}
      <section className="py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-8 md:grid-cols-2">
          {events.map((event) => (
            <Card
              key={event.id}
              className="hover:shadow-lg transition-shadow flex flex-col"
            >
              <CardContent className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <Badge
                    variant="outline"
                    className={categoryColors[event.category] || ""}
                  >
                    {event.category}
                  </Badge>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {event.spots} spots
                  </Badge>
                </div>

                <h3 className="text-xl font-semibold text-gmh-slate mb-2">
                  {event.name}
                </h3>
                <p className="text-muted-foreground text-sm mb-4 flex-1">
                  {event.description}
                </p>

                <div className="space-y-2 text-sm text-muted-foreground mb-5">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gmh-sky" />
                    {event.date}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gmh-sky" />
                    {event.time}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gmh-sky" />
                    {event.location}
                  </div>
                </div>

                <Button className="w-full bg-gmh-emerald hover:bg-gmh-emerald/90 text-white">
                  RSVP Now
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA banner */}
      <section className="py-16 bg-gmh-amber/10">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-gmh-slate mb-4">
            Want to host a workshop or event?
          </h2>
          <p className="text-muted-foreground mb-6">
            If you are a service professional looking to share your expertise
            with the community, we would love to help you set it up.
          </p>
          <Button
            variant="outline"
            className="border-gmh-amber text-gmh-amber hover:bg-gmh-amber hover:text-white px-8 py-3 h-auto"
          >
            Propose an Event
          </Button>
        </div>
      </section>

      <FooterSection />
    </div>
  );
};

export default Events;
