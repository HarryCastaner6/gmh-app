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
  History,
  MessageCircle,
  PlayCircle,
  Heart,
  ArrowRight,
  Clock,
  Star,
  Award
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface Circle {
  id: string;
  name: string;
  topic: string;
  short_description?: string;
  current_members: number;
  image_url?: string;
  profiles?: {
    full_name: string;
    avatar_url: string | null;
  };
}

interface Meeting {
  id: string;
  title: string;
  meeting_date: string;
  circle_id: string;
  circles: { name: string };
}

interface PersonalAcademySectionsProps {
  myCircles: Circle[];
  savedMentors: any[];
  upcomingMeetings: Meeting[];
  recentActivity: any[];
  learningProgress: {
    coursesCompleted: number;
    coursesInProgress: number;
    totalHours: number;
  };
  progressHistory: {
    journeysCompleted: number;
    badges: number;
    notes: number;
  };
}

export const PersonalAcademySections = ({
  myCircles,
  savedMentors,
  upcomingMeetings,
  recentActivity,
  learningProgress,
  progressHistory
}: PersonalAcademySectionsProps) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-12 pb-16">
      {/* Section 1: Dashboard / Overview */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary/10 rounded-lg">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Overview</h2>
            <p className="text-sm text-muted-foreground">Pick up where you last stopped</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Saved Mentors</p>
                  <p className="text-3xl font-bold">{savedMentors.length}</p>
                </div>
                <Users className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Joined Circles</p>
                  <p className="text-3xl font-bold">{myCircles.length}</p>
                </div>
                <CircleDot className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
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
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Learning</p>
                  <p className="text-3xl font-bold">{learningProgress.coursesInProgress}</p>
                </div>
                <BookOpen className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Section 2: My Mentors */}
      <section>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">My Mentors</h2>
              <p className="text-sm text-muted-foreground">Mentors you've saved, contacted, or worked with</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate("/directory")}>
            Find Mentors <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
        {savedMentors.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <Heart className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No saved mentors yet</h3>
              <p className="text-muted-foreground mb-4">Explore the Directory to find mentors who match your goals.</p>
              <Badge variant="outline" className="mb-4 text-xs">Coming Soon: Save & favorite mentors like a wishlist</Badge>
              <br />
              <Button onClick={() => navigate("/directory")}>Explore Directory</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {savedMentors.slice(0, 6).map((mentor) => (
              <Card key={mentor.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={mentor.avatar_url} />
                      <AvatarFallback>{mentor.full_name?.[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{mentor.full_name}</p>
                      <p className="text-sm text-muted-foreground">{mentor.expertise}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: My Services (Joined Only) */}
      <section>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <CircleDot className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">My Services</h2>
              <p className="text-sm text-muted-foreground">Circles you've joined as a participant</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate("/circles")}>
            Discover Circles <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
        {myCircles.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <CircleDot className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No circles yet</h3>
              <p className="text-muted-foreground mb-4">Join circles to participate in discussions and learning.</p>
              <Button onClick={() => navigate("/circles")}>Explore Services</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {myCircles.map((circle) => (
              <Card key={circle.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(`/circles/${circle.id}`)}>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={circle.profiles?.avatar_url || ''} />
                      <AvatarFallback className="bg-primary/10">{circle.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-base">{circle.name}</CardTitle>
                      <CardDescription className="text-xs">by {circle.profiles?.full_name || 'Mentor'}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {circle.short_description || circle.topic}
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{circle.topic}</Badge>
                    <span className="text-xs text-muted-foreground">{circle.current_members} members</span>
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
            <div className="p-2 bg-orange-100 rounded-lg">
              <Calendar className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">My Events</h2>
              <p className="text-sm text-muted-foreground">Events you've registered for or attended</p>
            </div>
          </div>
        </div>
        {upcomingMeetings.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No upcoming events</h3>
              <p className="text-muted-foreground">Events from your circles will appear here.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {upcomingMeetings.map((meeting) => (
              <Card key={meeting.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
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
                    <Badge variant="outline">
                      {new Date(meeting.meeting_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Section 5: Learning & Resources */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-green-100 rounded-lg">
            <BookOpen className="h-5 w-5 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Learning & Resources</h2>
            <p className="text-sm text-muted-foreground">Courses, content, tools, and AI guidance</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <PlayCircle className="h-8 w-8 text-green-600" />
                <Badge variant="secondary">{learningProgress.coursesCompleted} completed</Badge>
              </div>
              <h3 className="font-semibold mb-1">Courses</h3>
              <p className="text-sm text-muted-foreground">Access structured learning content</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <Clock className="h-8 w-8 text-blue-600" />
                <Badge variant="secondary">{learningProgress.totalHours}h learned</Badge>
              </div>
              <h3 className="font-semibold mb-1">Tools & Assessments</h3>
              <p className="text-sm text-muted-foreground">Self-discovery and growth tools</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <Star className="h-8 w-8 text-gmh-amber" />
                <Badge variant="secondary">AI Powered</Badge>
              </div>
              <h3 className="font-semibold mb-1">Scout Guidance</h3>
              <p className="text-sm text-muted-foreground">Personalized AI recommendations</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Section 6: Progress & History */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-amber-100 rounded-lg">
            <History className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Progress & History</h2>
            <p className="text-sm text-muted-foreground">Your activity, saved items, and achievements</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6 text-center">
              <Award className="h-12 w-12 text-amber-500 mx-auto mb-3" />
              <p className="text-3xl font-bold">{progressHistory.journeysCompleted}</p>
              <p className="text-sm text-muted-foreground">Journeys Completed</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6 text-center">
              <Star className="h-12 w-12 text-gmh-amber mx-auto mb-3" />
              <p className="text-3xl font-bold">{progressHistory.badges}</p>
              <p className="text-sm text-muted-foreground">Badges Earned</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6 text-center">
              <MessageCircle className="h-12 w-12 text-blue-500 mx-auto mb-3" />
              <p className="text-3xl font-bold">{progressHistory.notes}</p>
              <p className="text-sm text-muted-foreground">Notes Saved</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};
