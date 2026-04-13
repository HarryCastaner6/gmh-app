import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trophy, Star, CheckCircle, Wrench, MessageSquare, ThumbsUp, Award, TrendingUp } from "lucide-react";

const Achievements = () => {
  const achievements = [
    {
      id: "first-booking",
      title: "First Service Booked",
      description: "You booked your first service through GMH.",
      icon: CheckCircle,
      earned: true,
      date: "Jan 12, 2026",
    },
    {
      id: "ten-jobs",
      title: "10 Jobs Completed",
      description: "Complete 10 jobs as a service pro on the platform.",
      icon: Wrench,
      earned: true,
      date: "Feb 28, 2026",
      progress: 10,
      max: 10,
    },
    {
      id: "top-rated",
      title: "Top-Rated Pro",
      description: "Maintain a 4.8+ star rating across 20 or more reviews.",
      icon: Star,
      earned: false,
      progress: 14,
      max: 20,
    },
    {
      id: "fifty-reviews",
      title: "50 Reviews",
      description: "Leave 50 reviews for service pros you have hired.",
      icon: MessageSquare,
      earned: false,
      progress: 23,
      max: 50,
    },
    {
      id: "repeat-customer",
      title: "Repeat Customer",
      description: "Book the same pro 3 or more times.",
      icon: ThumbsUp,
      earned: true,
      date: "Mar 5, 2026",
    },
    {
      id: "big-spender",
      title: "Community Builder",
      description: "Refer 5 friends who complete their first booking.",
      icon: TrendingUp,
      earned: false,
      progress: 2,
      max: 5,
    },
  ];

  const earnedCount = achievements.filter((a) => a.earned).length;

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />

      <main className="pt-32 md:pt-36 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero */}
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-[hsl(var(--gmh-emerald))] text-white">
              <Trophy className="w-3 h-3 mr-1" />
              Achievements
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-[hsl(var(--gmh-slate))] mb-4">
              Your GMH Milestones
            </h1>
            <p className="text-lg text-[hsl(var(--gmh-slate))]/70 max-w-2xl mx-auto">
              Track your progress as a customer or service pro. Earn badges by booking services, completing jobs, and leaving reviews.
            </p>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
            <Card className="p-5 text-center">
              <div className="text-3xl font-bold text-[hsl(var(--gmh-emerald))]">{earnedCount}</div>
              <div className="text-sm text-[hsl(var(--gmh-slate))]/60">Earned</div>
            </Card>
            <Card className="p-5 text-center">
              <div className="text-3xl font-bold text-[hsl(var(--gmh-amber))]">{achievements.length - earnedCount}</div>
              <div className="text-sm text-[hsl(var(--gmh-slate))]/60">In Progress</div>
            </Card>
            <Card className="p-5 text-center col-span-2 md:col-span-1">
              <div className="text-3xl font-bold text-[hsl(var(--gmh-sky))]">{achievements.length}</div>
              <div className="text-sm text-[hsl(var(--gmh-slate))]/60">Total</div>
            </Card>
          </div>

          {/* Achievement Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements.map((achievement) => (
              <Card
                key={achievement.id}
                className={`p-6 border transition-all duration-300 ${
                  achievement.earned
                    ? "border-[hsl(var(--gmh-emerald))]/30 bg-[hsl(var(--gmh-emerald))]/5"
                    : "border-border"
                }`}
              >
                <div className="flex items-start gap-4 mb-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                      achievement.earned
                        ? "bg-[hsl(var(--gmh-emerald))] text-white"
                        : "bg-[hsl(var(--gmh-slate))]/10 text-[hsl(var(--gmh-slate))]/40"
                    }`}
                  >
                    <achievement.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[hsl(var(--gmh-slate))]">{achievement.title}</h3>
                    <p className="text-sm text-[hsl(var(--gmh-slate))]/60 mt-1">{achievement.description}</p>
                  </div>
                </div>

                {achievement.earned ? (
                  <div className="flex items-center gap-2">
                    <Badge className="bg-[hsl(var(--gmh-emerald))] text-white text-xs">Earned</Badge>
                    <span className="text-xs text-[hsl(var(--gmh-slate))]/50">{achievement.date}</span>
                  </div>
                ) : achievement.progress !== undefined && achievement.max !== undefined ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-[hsl(var(--gmh-slate))]/60">
                      <span>Progress</span>
                      <span>
                        {achievement.progress}/{achievement.max}
                      </span>
                    </div>
                    <div className="w-full bg-[hsl(var(--gmh-slate))]/10 rounded-full h-2">
                      <div
                        className="bg-[hsl(var(--gmh-amber))] h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(achievement.progress / achievement.max) * 100}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <Badge variant="outline" className="text-xs">Locked</Badge>
                )}
              </Card>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-12">
            <p className="text-[hsl(var(--gmh-slate))]/60 mb-4">
              Keep booking services and leaving reviews to unlock more achievements.
            </p>
            <Button className="bg-[hsl(var(--gmh-emerald))] hover:bg-[hsl(var(--gmh-emerald))]/90 text-white">
              Browse Services
            </Button>
          </div>
        </div>
      </main>

      <FooterSection />
    </div>
  );
};

export default Achievements;
