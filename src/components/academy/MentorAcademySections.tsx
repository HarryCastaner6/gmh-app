import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Users, 
  CircleDot, 
  Calendar, 
  BookOpen, 
  TrendingUp, 
  Settings,
  MessageCircle,
  Plus,
  DollarSign,
  ArrowRight,
  Eye,
  EyeOff,
  Share2,
  BarChart3,
  Sparkles,
  Lock,
  CreditCard
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { BillingDashboard } from "./BillingDashboard";

interface Circle {
  id: string;
  name: string;
  topic: string;
  short_description?: string;
  current_members: number;
  max_members: number;
  price_cents: number;
  status: string;
  visibility?: string;
  image_url?: string;
}

interface Finder {
  id: string;
  full_name: string;
  avatar_url?: string;
  status?: string;
  last_interaction?: string;
}

interface Meeting {
  id: string;
  title: string;
  meeting_date: string;
  circle_id: string;
  circles: { name: string };
  visibility?: 'private' | 'invite-only' | 'public';
}

interface MentorAcademySectionsProps {
  mentorCircles: Circle[];
  myFinders: Finder[];
  upcomingMeetings: Meeting[];
  contentItems: any[];
  stats: {
    totalCircles: number;
    totalMembers: number;
    pendingApplications: number;
    monthlyRevenue: number;
  };
}

export const MentorAcademySections = ({
  mentorCircles,
  myFinders,
  upcomingMeetings,
  contentItems,
  stats
}: MentorAcademySectionsProps) => {
  const navigate = useNavigate();

  const copyInviteLink = (circleId: string) => {
    const link = `${window.location.origin}/circles/${circleId}`;
    navigator.clipboard.writeText(link);
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Section 1: Dashboard / Overview */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-white/10 rounded-lg">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Overview</h2>
            <p className="text-sm text-white/60">Your mentoring snapshot</p>
          </div>
        </div>
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="bg-white/95 border-0 shadow-xl">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Circle Finders</p>
                  <p className="text-3xl font-bold">{myFinders.length}</p>
                </div>
                <Users className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/95 border-0 shadow-xl">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Circles</p>
                  <p className="text-3xl font-bold">{stats.totalCircles}</p>
                </div>
                <CircleDot className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/95 border-0 shadow-xl">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Upcoming Events</p>
                  <p className="text-3xl font-bold">{upcomingMeetings.length}</p>
                </div>
                <Calendar className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/95 border-0 shadow-xl">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Content Items</p>
                  <p className="text-3xl font-bold">{contentItems.length}</p>
                </div>
                <BookOpen className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Section 2: My Finders */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">My Finders</h2>
              <p className="text-sm text-white/60">Finders you're connected with or mentoring</p>
            </div>
          </div>
        </div>
        <Card className="bg-white/95 border-0 shadow-xl">
          <CardContent className="py-8">
            {myFinders.length === 0 ? (
              <div className="text-center">
                <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No active connections yet</h3>
                <p className="text-muted-foreground">Finders who join your circles will appear here.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-4">
                {myFinders.map((finder) => (
                  <div key={finder.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <Avatar>
                      <AvatarImage src={finder.avatar_url} />
                      <AvatarFallback>{finder.full_name?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{finder.full_name}</p>
                      {finder.status && (
                        <Badge variant="outline" className="text-xs">{finder.status}</Badge>
                      )}
                    </div>
                    <Button variant="ghost" size="sm">
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Section 3: My Services (Creation + Management) */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <CircleDot className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">My Services</h2>
              <p className="text-sm text-white/60">Create and manage your communities</p>
            </div>
          </div>
          <Button 
            className="bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate"
            onClick={() => navigate("/my-circles")}
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Circle
          </Button>
        </div>
        {mentorCircles.length === 0 ? (
          <Card className="border-2 border-dashed border-white/20 bg-white/5">
            <CardContent className="py-12 text-center">
              <Sparkles className="h-12 w-12 text-gmh-amber mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Create Your First Circle</h3>
              <p className="text-white/60 mb-4">Launch a community in minutes with our AI wizard.</p>
              <Button className="bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate" onClick={() => navigate("/my-circles")}>
                <Plus className="h-4 w-4 mr-2" />
                Get Started
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mentorCircles.map((circle) => (
              <Card key={circle.id} className="bg-white/95 border-0 shadow-xl hover:shadow-2xl transition-all">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{circle.name}</CardTitle>
                      <CardDescription>{circle.topic}</CardDescription>
                    </div>
                    <div className="flex items-center gap-1">
                      {circle.visibility === 'private' && <Lock className="h-4 w-4 text-muted-foreground" />}
                      <Badge variant={circle.status === 'active' ? 'default' : 'secondary'}>
                        {circle.status === 'active' ? 'Live' : 'Draft'}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{circle.current_members || 0}</span>
                      <span className="text-muted-foreground">members</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {circle.price_cents === 0 ? 'Free' : `$${(circle.price_cents / 100).toFixed(0)}`}
                      </span>
                      {circle.price_cents > 0 && <span className="text-muted-foreground">/mo</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm"
                      className="flex-1 bg-gmh-slate hover:bg-gmh-slate/90 text-white"
                      onClick={() => navigate(`/circles/${circle.id}`)}
                    >
                      Open
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="border-gmh-amber text-gmh-slate hover:bg-gmh-amber/10"
                      onClick={() => copyInviteLink(circle.id)}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigate(`/circles/${circle.id}/settings`)}
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Section 4: My Events */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Calendar className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">My Events</h2>
              <p className="text-sm text-white/60">Events within your circles</p>
            </div>
          </div>
        </div>
        <Card className="bg-white/95 border-0 shadow-xl">
          <CardContent className="py-6">
            {upcomingMeetings.length === 0 ? (
              <div className="text-center py-6">
                <Calendar className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No upcoming events</h3>
                <p className="text-muted-foreground">Schedule events within your circles.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingMeetings.map((meeting) => (
                  <div key={meeting.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className="flex-shrink-0 w-14 h-14 bg-primary/10 rounded-lg flex flex-col items-center justify-center">
                      <span className="text-xs font-medium text-primary">
                        {new Date(meeting.meeting_date).toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                      <span className="text-lg font-bold text-primary">
                        {new Date(meeting.meeting_date).getDate()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{meeting.title}</p>
                      <p className="text-sm text-muted-foreground">{meeting.circles?.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {meeting.visibility === 'private' && <EyeOff className="h-4 w-4 text-muted-foreground" />}
                      {meeting.visibility === 'public' && <Eye className="h-4 w-4 text-green-600" />}
                      <Badge variant="outline">
                        {new Date(meeting.meeting_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Section 5: Content & Offerings */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-white/10 rounded-lg">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Content & Offerings</h2>
            <p className="text-sm text-white/60">Courses, resources, and tools (draft by default)</p>
          </div>
        </div>
        <Card className="bg-white/95 border-0 shadow-xl">
          <CardContent className="py-8">
            <div className="text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Content creation coming soon</h3>
              <p className="text-muted-foreground mb-2">Create courses, resources, and tools for your Finders.</p>
              <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                <Lock className="h-3 w-3" />
                All content is private by default. Publish only when ready.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Section 6: Billing & Subscriptions */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-white/10 rounded-lg">
            <CreditCard className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Billing & Subscriptions</h2>
            <p className="text-sm text-white/60">Account plan, circle statuses, and active tools</p>
          </div>
        </div>
        <BillingDashboard />
      </section>

      {/* Section 7: Tools & Insights */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-white/10 rounded-lg">
            <BarChart3 className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Tools & Insights</h2>
            <p className="text-sm text-white/60">AI tools, analytics, and development resources</p>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="bg-white/95 border-0 shadow-xl hover:shadow-2xl transition-shadow">
            <CardContent className="pt-6">
              <Sparkles className="h-8 w-8 text-[hsl(var(--gmh-amber))] mb-4" />
              <h3 className="font-semibold mb-1">AI Tools</h3>
              <p className="text-sm text-muted-foreground">Scout-powered tools for mentoring</p>
            </CardContent>
          </Card>
          <Card className="bg-white/95 border-0 shadow-xl hover:shadow-2xl transition-shadow">
            <CardContent className="pt-6">
              <BarChart3 className="h-8 w-8 text-blue-600 mb-4" />
              <h3 className="font-semibold mb-1">Analytics</h3>
              <p className="text-sm text-muted-foreground">Basic insights on your circles</p>
            </CardContent>
          </Card>
          <Card className="bg-white/95 border-0 shadow-xl hover:shadow-2xl transition-shadow">
            <CardContent className="pt-6">
              <TrendingUp className="h-8 w-8 text-green-600 mb-4" />
              <h3 className="font-semibold mb-1">Development</h3>
              <p className="text-sm text-muted-foreground">Mentor development resources</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};
