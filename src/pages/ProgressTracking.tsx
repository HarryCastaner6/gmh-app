import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart3, DollarSign, Star, Users, Wrench, Clock, CheckCircle, MessageSquare } from "lucide-react";

const ProgressTracking = () => {
  const stats = [
    { label: "Total Bookings", value: "23", change: "+4 this month", icon: Wrench, color: "bg-[hsl(var(--gmh-emerald))]" },
    { label: "Money Saved", value: "$1,240", change: "vs. market avg.", icon: DollarSign, color: "bg-[hsl(var(--gmh-amber))]" },
    { label: "Reviews Left", value: "18", change: "+3 this month", icon: Star, color: "bg-[hsl(var(--gmh-sky))]" },
    { label: "Pros Contacted", value: "31", change: "+6 this month", icon: Users, color: "bg-[hsl(var(--gmh-slate))]" },
  ];

  const recentActivity = [
    {
      id: 1,
      icon: CheckCircle,
      color: "text-[hsl(var(--gmh-emerald))]",
      title: "Booking completed with GreenThumb Lawn Care",
      detail: "Lawn mowing and edging -- $85",
      time: "2 hours ago",
    },
    {
      id: 2,
      icon: Star,
      color: "text-[hsl(var(--gmh-amber))]",
      title: "You left a 5-star review for Elite Electric Co.",
      detail: "\"Fast, professional, and fair pricing.\"",
      time: "Yesterday",
    },
    {
      id: 3,
      icon: MessageSquare,
      color: "text-[hsl(var(--gmh-sky))]",
      title: "Connection request sent to Ace Plumbing",
      detail: "Kitchen faucet replacement",
      time: "2 days ago",
    },
    {
      id: 4,
      icon: CheckCircle,
      color: "text-[hsl(var(--gmh-emerald))]",
      title: "Booking completed with Martinez Painting",
      detail: "Interior painting, 2 rooms -- $420",
      time: "4 days ago",
    },
    {
      id: 5,
      icon: Users,
      color: "text-[hsl(var(--gmh-slate))]/60",
      title: "Browsed 8 pros in Cleaning category",
      detail: "Compared ratings and reviews",
      time: "1 week ago",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main className="pt-32 md:pt-36 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-10">
            <Badge className="mb-3 bg-[hsl(var(--gmh-sky))] text-white">
              <BarChart3 className="w-3 h-3 mr-1" />
              Dashboard
            </Badge>
            <h1 className="text-4xl font-bold text-[hsl(var(--gmh-slate))] mb-2">My Activity</h1>
            <p className="text-lg text-[hsl(var(--gmh-slate))]/60">
              Your GMH usage at a glance. See bookings, savings, and recent actions.
            </p>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            {stats.map((stat, index) => (
              <Card key={index} className="p-5 hover:shadow-lg transition-shadow">
                <div className={`w-11 h-11 rounded-full flex items-center justify-center mb-3 ${stat.color}`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-2xl font-bold text-[hsl(var(--gmh-slate))]">{stat.value}</div>
                <div className="text-sm font-medium text-[hsl(var(--gmh-slate))]/70">{stat.label}</div>
                <div className="text-xs text-[hsl(var(--gmh-emerald))] mt-1">{stat.change}</div>
              </Card>
            ))}
          </div>

          {/* Recent Activity */}
          <div>
            <h2 className="text-2xl font-bold text-[hsl(var(--gmh-slate))] mb-6">Recent Activity</h2>
            <div className="space-y-3">
              {recentActivity.map((item) => (
                <Card key={item.id} className="p-4 flex items-start gap-4">
                  <item.icon className={`w-6 h-6 mt-0.5 flex-shrink-0 ${item.color}`} />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-[hsl(var(--gmh-slate))]">{item.title}</h3>
                    <p className="text-sm text-[hsl(var(--gmh-slate))]/50 mt-0.5">{item.detail}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-[hsl(var(--gmh-slate))]/40 flex-shrink-0">
                    <Clock className="w-3 h-3" />
                    {item.time}
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-12">
            <Button className="bg-[hsl(var(--gmh-emerald))] hover:bg-[hsl(var(--gmh-emerald))]/90 text-white" size="lg">
              Browse More Services
            </Button>
          </div>
        </div>
      </main>
      <FooterSection />
    </div>
  );
};

export default ProgressTracking;
