import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  BookOpen, 
  Trophy, 
  Target, 
  Clock, 
  TrendingUp, 
  Play, 
  CheckCircle,
  Star,
  Calendar,
  Award
} from "lucide-react";
import { useProfile } from "@/contexts/ProfileContext";
import { useAcademyData } from "@/hooks/useAcademyData";
import { useAuth } from "@/hooks/useAuth";
import { useWelcomeGreeting } from "@/hooks/useWelcomeGreeting";
import { useState } from "react";
import { toast } from "sonner";

export const AcademyDashboard = () => {
  const { profileType, isFinderMode, isMentorMode } = useProfile();
  const { user } = useAuth();
  const welcomeGreeting = useWelcomeGreeting();
  const { courses, userProgress, achievements, goals, stats, loading, actions } = useAcademyData();
  const [startingCourse, setStartingCourse] = useState<string | null>(null);

  const handleStartCourse = async (courseId: string) => {
    try {
      setStartingCourse(courseId);
      await actions.startCourse(courseId);
      toast.success("Course started successfully!");
    } catch (error) {
      toast.error("Failed to start course");
    } finally {
      setStartingCourse(null);
    }
  };

  const getGreeting = () => {
    return welcomeGreeting.greeting;
  };

  const relevantCourses = courses.filter(course => course.course_type === profileType);
  const recentProgress = userProgress.slice(0, 3);
  const recentAchievements = achievements.slice(0, 3);
  const activeGoals = goals.filter(goal => goal.status === 'active').slice(0, 3);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gmh-amber"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Blurred Coming Soon Content */}
      <div className="relative">
        {/* Coming Soon Overlay - Enhanced with graphic */}
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
          <div className="bg-background/90 backdrop-blur-md rounded-3xl px-16 py-12 shadow-elegant border-2 border-gmh-amber/30 animate-fade-in max-w-lg mx-4">
            <div className="text-center space-y-4">
              {/* Decorative graphic */}
              <div className="relative inline-block">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gmh-amber/20 to-gmh-amber/5 flex items-center justify-center mx-auto mb-2 animate-pulse">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gmh-amber to-gmh-amber-dark flex items-center justify-center shadow-gold-glow">
                    <BookOpen className="w-8 h-8 text-white" />
                  </div>
                </div>
                {/* Sparkles around the icon */}
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-gmh-amber rounded-full animate-ping"></div>
                <div className="absolute -bottom-1 -left-2 w-2 h-2 bg-gmh-amber/60 rounded-full animate-ping delay-300"></div>
              </div>
              
              <div className="space-y-2">
                <Badge className="bg-gmh-amber/20 text-gmh-amber border-gmh-amber/30 px-4 py-1 text-xs font-bold uppercase tracking-wider">
                  Coming Soon
                </Badge>
                <h3 className="text-3xl font-bold text-foreground font-serif">Academy</h3>
                <p className="text-muted-foreground max-w-sm mx-auto leading-relaxed">
                  We're crafting an exceptional learning experience tailored to your journey. Stay tuned for courses, achievements, and personalized growth paths.
                </p>
              </div>
              
              <div className="pt-4 flex flex-col items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-gmh-amber">
                  <Clock className="w-4 h-4" />
                  <span className="font-medium">Launching Q2 2025</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Blurred Content */}
        <div className="blur-[6px] opacity-60 select-none pointer-events-none">
          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5 text-gmh-amber" />
                  <div>
                    <p className="text-2xl font-bold">{stats.coursesCompleted}</p>
                    <p className="text-sm text-muted-foreground">Completed</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-gmh-amber" />
                  <div>
                    <p className="text-2xl font-bold">{stats.coursesInProgress}</p>
                    <p className="text-sm text-muted-foreground">In Progress</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Trophy className="h-5 w-5 text-gmh-amber" />
                  <div>
                    <p className="text-2xl font-bold">{stats.totalAchievements}</p>
                    <p className="text-sm text-muted-foreground">Achievements</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-gmh-amber" />
                  <div>
                    <p className="text-2xl font-bold">{stats.activeGoals}</p>
                    <p className="text-sm text-muted-foreground">Active Goals</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Clock className="h-5 w-5 text-gmh-amber" />
                  <div>
                    <p className="text-2xl font-bold">{Math.round(stats.totalTimeSpent / 60)}h</p>
                    <p className="text-sm text-muted-foreground">Time Spent</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 mt-8">
            {/* Progress Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Your Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="relative mb-6">
                    <div className="text-4xl font-bold text-gmh-amber mb-2">{stats.overallProgress}%</div>
                    <Progress value={stats.overallProgress} className="w-full h-3" />
                    <p className="text-sm text-muted-foreground mt-2">Overall Academy Progress</p>
                  </div>
                  
                  {/* Additional Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="text-center">
                      <div className="text-2xl font-semibold text-foreground">{stats.totalPoints}</div>
                      <div className="text-xs text-muted-foreground">Points Earned</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-semibold text-foreground">{stats.recentActivity}</div>
                      <div className="text-xs text-muted-foreground">Active This Week</div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium">Recent Course Progress</h4>
                  {recentProgress.length > 0 ? (
                    recentProgress.map((progress) => (
                      <div key={progress.id} className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="font-medium">{progress.course?.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Progress value={progress.progress_percentage} className="flex-1" />
                            <span className="text-sm text-muted-foreground">
                              {progress.progress_percentage}%
                            </span>
                          </div>
                        </div>
                        {progress.status === 'completed' && (
                          <CheckCircle className="h-5 w-5 text-green-500 ml-2" />
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-center py-4">
                      No courses started yet. Browse available courses below!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Available Courses */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {isFinderMode ? 'Finder' : 'Mentor'} Courses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {relevantCourses.length > 0 ? (
                    relevantCourses.slice(0, 3).map((course) => {
                      const progress = userProgress.find(p => p.course_id === course.id);
                      const isStarted = !!progress;
                      
                      return (
                        <div key={course.id} className="border rounded-lg p-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium">{course.title}</h4>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {course.description}
                              </p>
                              <div className="flex items-center gap-3 mt-2">
                                <Badge variant="outline" className="text-xs">
                                  {course.difficulty_level}
                                </Badge>
                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Clock className="h-3 w-3" />
                                  {course.duration_minutes} min
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {isStarted && progress ? (
                            <div className="space-y-2">
                              <Progress value={progress.progress_percentage} />
                              <div className="flex items-center justify-between text-sm">
                                <span>{progress.progress_percentage}% Complete</span>
                                <Badge variant={progress.status === 'completed' ? 'default' : 'secondary'}>
                                  {progress.status.replace('_', ' ')}
                                </Badge>
                              </div>
                            </div>
                          ) : (
                            <Button 
                              size="sm" 
                              className="w-full"
                              disabled
                            >
                              <Play className="h-4 w-4 mr-2" />
                              Start Course
                            </Button>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-muted-foreground text-center py-4">
                      No courses available for {profileType} yet.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Achievements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Recent Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentAchievements.length > 0 ? (
                    recentAchievements.map((achievement) => (
                      <div key={achievement.id} className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-gmh-amber/10">
                          <Award className="h-4 w-4 text-gmh-amber" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{achievement.title}</p>
                          <p className="text-sm text-muted-foreground">{achievement.description}</p>
                        </div>
                        <Badge variant="secondary">{achievement.points} pts</Badge>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-center py-4">
                      Complete courses to earn achievements!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Active Goals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Active Goals
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activeGoals.length > 0 ? (
                    activeGoals.map((goal) => (
                      <div key={goal.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="font-medium">{goal.title}</p>
                          <Badge variant={
                            goal.priority === 'high' ? 'destructive' :
                            goal.priority === 'medium' ? 'default' : 'secondary'
                          }>
                            {goal.priority}
                          </Badge>
                        </div>
                        {goal.description && (
                          <p className="text-sm text-muted-foreground">{goal.description}</p>
                        )}
                        {goal.target_date && (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            Due: {new Date(goal.target_date).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-center py-4">
                      Set learning goals to track your progress!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};