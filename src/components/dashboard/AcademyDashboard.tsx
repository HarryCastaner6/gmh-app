import React from 'react';
import { useProfile } from "@/contexts/ProfileContext";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useWelcomeGreeting } from "@/hooks/useWelcomeGreeting";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProfileAvatar } from "@/components/ui/profile-avatar";
import { 
  Target, 
  TrendingUp, 
  Users, 
  MessageCircle, 
  Calendar, 
  Globe, 
  Star,
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  ChevronRight,
  Lightbulb,
  Mail
} from "lucide-react";

const AcademyDashboard = () => {
  const { profileType } = useProfile();
  const { profile } = useUserProfile();
  const welcomeGreeting = useWelcomeGreeting();
  
  // Get user's first name from profile
  const firstName = profile?.full_name?.split(' ')[0] || 'User';
  
  // Sample data - would come from API in real app
  const finderData = {
    greeting: `${welcomeGreeting.greeting}!`,
    subtitle: "PERSONAL ACADEMY",
    metrics: [
      { label: "Active Goals", value: "2", total: "5", color: "text-blue-600" },
      { label: "Completed Journeys", value: "3", color: "text-green-600" },
      { label: "Sessions This Month", value: "8", color: "text-purple-600" },
      { label: "Progress Score", value: "40%", color: "text-orange-600" }
    ],
    mentor: {
      name: "Alex J.",
      avatar: "/placeholder.svg",
      rating: 5,
      status: "Seeking Clarity",
      nextSession: "April 30 at 2:00 PM"
    },
    progress: 40,
    upcomingSession: {
      mentor: "Alex J.",
      time: "2:00 PM",
      date: "Today"
    }
  };

  const mentorData = {
    greeting: `${welcomeGreeting.greeting}!`,
    subtitle: "MENTOR ACADEMY",
    metrics: [
      { label: "Active Circle Finders", value: "4", color: "text-blue-600" },
      { label: "Pending Mentorships", value: "2", color: "text-yellow-600" },
      { label: "Completed Journeys", value: "12", color: "text-green-600" },
      { label: "Messages", value: "1", color: "text-purple-600" }
    ],
    finders: [
      { name: "Jacob", status: "Inspired", avatar: "/placeholder.svg" },
      { name: "Lily", status: "Blocked", avatar: "/placeholder.svg" },
      { name: "Ethan", status: "Active", avatar: "/placeholder.svg" }
    ],
    progress: 30,
    nextSession: "Suggest Next Session",
    impact: "IAM Impact"
  };

  const data = profileType === 'finder' ? finderData : mentorData;

  const CircularProgress = ({ percentage, size = 120 }: { percentage: number; size?: number }) => {
    const radius = (size - 8) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative" style={ { width: size, height: size } }>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.2)"
            strokeWidth="8"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.9)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-in-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl font-bold text-white">{percentage}%</span>
        </div>
      </div>
    );
  };

  const mountainSvg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600">
      <defs>
        <linearGradient id="mountain" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#f59e0b;stop-opacity:0.1"/>
          <stop offset="100%" style="stop-color:#6366f1;stop-opacity:0.1"/>
        </linearGradient>
      </defs>
      <path d="M0,600 L0,400 L200,300 L400,350 L600,250 L800,300 L1000,200 L1200,250 L1200,600 Z" fill="url(#mountain)"/>
      <path d="M0,600 L0,450 L150,380 L300,420 L500,350 L700,400 L900,320 L1200,380 L1200,600 Z" fill="url(#mountain)" opacity="0.7"/>
    </svg>
  `);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-300 via-rose-300 to-purple-400">
      {/* Beautiful gradient background with overlay */}
      <div 
        className="min-h-screen bg-cover bg-center bg-no-repeat relative"
        style={ {
          backgroundImage: `linear-gradient(135deg, rgba(251, 146, 60, 0.8) 0%, rgba(249, 115, 22, 0.6) 25%, rgba(236, 72, 153, 0.6) 50%, rgba(139, 69, 193, 0.8) 100%), url('data:image/svg+xml,${mountainSvg}')`
        } }
      >
        <div className="absolute inset-0 bg-black/10" />
        
        <div className="relative z-10 p-6 max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8 pt-8">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-2">
              {data.greeting}
            </h1>
            <p className="text-lg md:text-xl text-white/80 font-medium tracking-wider">
              {data.subtitle}
            </p>
          </div>

          {/* Dashboard Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            
            {/* Welcome/Status Card */}
            <Card className="bg-white/20 backdrop-blur-md border-white/30 p-6 col-span-1 lg:col-span-2">
              <div className="flex items-center gap-4">
                <ProfileAvatar 
                  fullName={firstName}
                  size="lg"
                  fallbackClassName="bg-white/20 text-white"
                />
                <div>
                  <h3 className="text-xl font-semibold text-white mb-1">
                    {profileType === 'finder' ? 'Your Journey' : 'Good morning, Mentor'}
                  </h3>
                  <p className="text-white/80">
                    {profileType === 'finder' ? 'Continue your growth path' : 'Ready to inspire today?'}
                  </p>
                </div>
              </div>
            </Card>

            {/* Progress Card */}
            <Card className="bg-white/20 backdrop-blur-md border-white/30 p-6 flex flex-col items-center justify-center">
              <h3 className="text-lg font-semibold text-white mb-4">
                {profileType === 'finder' ? 'Progress' : 'Growth Path'}
              </h3>
              <CircularProgress percentage={data.progress} size={100} />
              <p className="text-white/80 mt-3 text-center text-sm">
                {profileType === 'finder' ? 'Overall Progress' : 'to Visionary'}
              </p>
            </Card>

            {/* Quick Stats */}
            {data.metrics.map((metric, index) => (
              <Card key={index} className="bg-white/20 backdrop-blur-md border-white/30 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/80 text-sm mb-1">{metric.label}</p>
                    <p className="text-2xl font-bold text-white">
                      {metric.value}
                      {metric.total && <span className="text-lg text-white/60"> / {metric.total}</span>}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-white/60" />
                </div>
              </Card>
            ))}

            {/* Mentor/Session Card */}
            {profileType === 'finder' && (
              <Card className="bg-white/20 backdrop-blur-md border-white/30 p-6 col-span-1 lg:col-span-2">
                <div className="flex items-center gap-4 mb-4">
                  <ProfileAvatar 
                    avatarUrl={finderData.mentor.avatar}
                    fullName={finderData.mentor.name}
                    size="md"
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white">Your Mentor</h3>
                    <p className="text-white/80">{finderData.mentor.name}</p>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
                <Badge className="bg-white/20 text-white border-white/30 mb-4">
                  {finderData.mentor.status}
                </Badge>
                <Button className="w-full bg-white/20 hover:bg-white/30 text-white border-white/30">
                  <Mail className="w-4 h-4 mr-2" />
                  Message Mentor
                </Button>
              </Card>
            )}

            {/* Finders List for Mentors */}
            {profileType === 'mentor' && (
              <Card className="bg-white/20 backdrop-blur-md border-white/30 p-6 col-span-1 lg:col-span-2">
                <h3 className="text-lg font-semibold text-white mb-4">Finders</h3>
                <div className="space-y-3">
                  {mentorData.finders.map((finder, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <ProfileAvatar 
                          avatarUrl={finder.avatar}
                          fullName={finder.name}
                          size="sm"
                          fallbackClassName="text-xs"
                        />
                        <span className="text-white font-medium">{finder.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`text-xs ${
                          finder.status === 'Inspired' ? 'bg-green-500/80' :
                          finder.status === 'Blocked' ? 'bg-red-500/80' :
                          'bg-blue-500/80'
                        } text-white border-0`}>
                          {finder.status}
                        </Badge>
                        <ChevronRight className="w-4 h-4 text-white/60" />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Upcoming Session */}
            <Card className="bg-white/20 backdrop-blur-md border-white/30 p-6">
              <div className="text-center">
                <Calendar className="w-8 h-8 text-white mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-white mb-2">
                  {profileType === 'finder' ? 'Upcoming Session' : 'Next Session'}
                </h3>
                {profileType === 'finder' ? (
                  <>
                    <p className="text-white/80 mb-1">With {finderData.mentor.name}</p>
                    <p className="text-white font-semibold">{finderData.mentor.nextSession}</p>
                  </>
                ) : (
                  <Button className="bg-white/20 hover:bg-white/30 text-white border-white/30 text-sm">
                    <Lightbulb className="w-4 h-4 mr-2" />
                    Suggest Topic
                  </Button>
                )}
              </div>
            </Card>

            {/* Impact/Messages Card */}
            <Card className="bg-white/20 backdrop-blur-md border-white/30 p-6">
              <div className="text-center">
                <Globe className="w-8 h-8 text-white mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-white mb-2">
                  {profileType === 'finder' ? 'Community' : 'IAM Impact'}
                </h3>
                <p className="text-white/80 text-sm mb-3">
                  {profileType === 'finder' ? 'Connect with peers' : 'Global reach'}
                </p>
                <Button className="w-full bg-white/20 hover:bg-white/30 text-white border-white/30 text-sm">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Messages
                </Button>
              </div>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-white/20 backdrop-blur-md border-white/30 p-6 col-span-1 lg:col-span-2">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <Button className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                  <BookOpen className="w-4 h-4 mr-2" />
                  New Course
                </Button>
                <Button className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                  <Target className="w-4 h-4 mr-2" />
                  Set Goal
                </Button>
                <Button className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  View Progress
                </Button>
                <Button className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                  <Award className="w-4 h-4 mr-2" />
                  Achievements
                </Button>
              </div>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AcademyDashboard;