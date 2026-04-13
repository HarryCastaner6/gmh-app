import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, UserPlus, CheckCircle, Star, MessageSquare, Clock } from "lucide-react";

const notifications = [
  {
    id: 1,
    type: "lead",
    icon: UserPlus,
    color: "bg-[hsl(var(--gmh-emerald))]",
    title: "New lead from Sarah M.",
    description: "Sarah is looking for a licensed plumber in the downtown area. Respond within 24 hours.",
    time: "12 minutes ago",
    read: false,
  },
  {
    id: 2,
    type: "booking",
    icon: CheckCircle,
    color: "bg-[hsl(var(--gmh-sky))]",
    title: "Your booking with Quick Fix Plumbing is confirmed",
    description: "Scheduled for Tuesday, Apr 15 at 10:00 AM. The pro will arrive at your address on file.",
    time: "1 hour ago",
    read: false,
  },
  {
    id: 3,
    type: "review",
    icon: Star,
    color: "bg-[hsl(var(--gmh-amber))]",
    title: "Leave a review for Martinez Painting",
    description: "Your job was completed yesterday. Let others know how it went!",
    time: "3 hours ago",
    read: false,
  },
  {
    id: 4,
    type: "message",
    icon: MessageSquare,
    color: "bg-[hsl(var(--gmh-slate))]",
    title: "New message from Elite Electric Co.",
    description: "\"Hi! Just confirming I'll be there Thursday morning. Thanks!\"",
    time: "5 hours ago",
    read: true,
  },
  {
    id: 5,
    type: "booking",
    icon: CheckCircle,
    color: "bg-[hsl(var(--gmh-sky))]",
    title: "Job completed: Lawn Care by GreenThumb",
    description: "Your lawn service has been marked as complete. Total: $85.00.",
    time: "Yesterday",
    read: true,
  },
  {
    id: 6,
    type: "lead",
    icon: UserPlus,
    color: "bg-[hsl(var(--gmh-emerald))]",
    title: "New lead from James T.",
    description: "James needs a handyman for furniture assembly. Budget: $100-$150.",
    time: "Yesterday",
    read: true,
  },
];

export default function Notifications() {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />

      <main className="pt-32 md:pt-36 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-[hsl(var(--gmh-slate))] flex items-center gap-2">
                <Bell className="w-7 h-7" />
                Notifications
              </h1>
              <p className="text-[hsl(var(--gmh-slate))]/60 mt-1">
                Stay on top of leads, bookings, and reviews.
              </p>
            </div>
            {unreadCount > 0 && (
              <Badge className="bg-[hsl(var(--gmh-emerald))] text-white">
                {unreadCount} new
              </Badge>
            )}
          </div>

          {/* Notification List */}
          <div className="space-y-3">
            {notifications.map((notif) => (
              <Card
                key={notif.id}
                className={`p-4 flex items-start gap-4 transition-all ${
                  !notif.read ? "border-l-4 border-l-[hsl(var(--gmh-emerald))] bg-[hsl(var(--gmh-emerald))]/5" : ""
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${notif.color}`}>
                  <notif.icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className={`text-sm font-semibold text-[hsl(var(--gmh-slate))] ${!notif.read ? "" : "opacity-70"}`}>
                      {notif.title}
                    </h3>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-[hsl(var(--gmh-emerald))] flex-shrink-0 mt-1.5" />
                    )}
                  </div>
                  <p className="text-sm text-[hsl(var(--gmh-slate))]/60 mt-0.5">{notif.description}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-[hsl(var(--gmh-slate))]/40">
                    <Clock className="w-3 h-3" />
                    {notif.time}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Footer action */}
          <div className="text-center mt-8">
            <Button variant="outline" className="text-[hsl(var(--gmh-slate))]/60">
              Mark all as read
            </Button>
          </div>
        </div>
      </main>

      <FooterSection />
    </div>
  );
}
