import React, { useState } from 'react';
import { useUserProfile } from "@/hooks/useUserProfile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProfileAvatar } from "@/components/ui/profile-avatar";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  MessageCircle, 
  Search, 
  BookOpen, 
  Heart,
  Clock,
  Target,
  TrendingUp,
  Star,
  Send,
  Bookmark,
  History,
  Filter,
  ChevronRight,
  Brain,
  User,
  Globe
} from "lucide-react";
import { Link } from "react-router-dom";
import { WorldImprovementCard } from "@/components/gamification/WorldImprovementCard";

export const FinderDashboard = () => {
  const { profile } = useUserProfile();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChat, setActiveChat] = useState<string | null>(null);
  
  const firstName = profile?.full_name?.split(' ')[0] || 'User';

  // Sample data - would come from API
  const recentSearches = [
    { query: "leadership coaching", timestamp: "2 hours ago", results: 15 },
    { query: "career transition", timestamp: "1 day ago", results: 8 },
    { query: "public speaking", timestamp: "3 days ago", results: 12 }
  ];

  const savedMentors = [
    {
      id: "1",
      name: "Sarah Chen",
      title: "VP of Engineering at TechCorp",
      avatar: "/placeholder.svg",
      expertise: ["Leadership", "Tech"],
      rating: 4.9,
      responseTime: "< 2 hours",
      isOnline: true
    },
    {
      id: "2", 
      name: "Marcus Johnson",
      title: "Serial Entrepreneur",
      avatar: "/placeholder.svg",
      expertise: ["Startups", "Growth"],
      rating: 4.8,
      responseTime: "< 4 hours",
      isOnline: false
    },
    {
      id: "3",
      name: "Dr. Emily Rodriguez",
      title: "Career Transition Coach",
      avatar: "/placeholder.svg", 
      expertise: ["Career", "Personal Development"],
      rating: 5.0,
      responseTime: "< 1 hour",
      isOnline: true
    }
  ];

  const chatMessages = [
    {
      id: "1",
      mentorName: "Sarah Chen",
      lastMessage: "I'd be happy to help you with that leadership challenge...",
      timestamp: "10 min ago",
      unread: 2,
      avatar: "/placeholder.svg"
    },
    {
      id: "2", 
      mentorName: "Dr. Emily Rodriguez",
      lastMessage: "Let's schedule a session to discuss your career goals",
      timestamp: "1 hour ago", 
      unread: 0,
      avatar: "/placeholder.svg"
    }
  ];

  const learningProgress = [
    { course: "Leadership Fundamentals", progress: 75, nextLesson: "Communication Styles" },
    { course: "Public Speaking Mastery", progress: 45, nextLesson: "Overcoming Anxiety" },
    { course: "Career Transition Guide", progress: 90, nextLesson: "Interview Prep" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Good morning, {firstName}!
              </h1>
              <p className="text-gray-600 dark:text-gray-300 flex items-center gap-2">
                <Brain className="w-4 h-4 text-blue-500" />
                PRIVATE ACADEMY
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Search & Mentors */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search Section */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5 text-blue-500" />
                  Find Your Perfect Mentor
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2 mb-4">
                  <Input
                    placeholder="What area would you like mentoring in?"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1"
                  />
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Search className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="icon">
                    <Filter className="w-4 h-4" />
                  </Button>
                </div>
                
                {/* Recent Searches */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                    <History className="w-4 h-4" />
                    Recent Searches
                  </h4>
                  {recentSearches.map((search, index) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                      <div>
                        <span className="text-sm font-medium">{search.query}</span>
                        <span className="text-xs text-gray-500 ml-2">{search.results} mentors</span>
                      </div>
                      <span className="text-xs text-gray-400">{search.timestamp}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Saved Mentors */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-indigo-500" />
                  Saved Mentors ({savedMentors.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {savedMentors.map((mentor) => (
                    <div key={mentor.id} className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                      <div className="relative">
                        <ProfileAvatar
                          avatarUrl={mentor.avatar}
                          fullName={mentor.name}
                          size="md"
                        />
                        {mentor.isOnline && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 dark:text-white">{mentor.name}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{mentor.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-xs text-gray-500">{mentor.rating}</span>
                          </div>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-500">{mentor.responseTime}</span>
                        </div>
                        <div className="flex gap-1 mt-2">
                          {mentor.expertise.map((skill, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                          <MessageCircle className="w-3 h-3 mr-1" />
                          Message
                        </Button>
                        <Button size="sm" variant="outline">
                          View Profile
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Learning Progress */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-purple-500" />
                  Learning Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {learningProgress.map((course, index) => (
                    <div key={index} className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-gray-900 dark:text-white">{course.course}</h4>
                        <span className="text-sm font-semibold text-purple-600">{course.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-indigo-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500">Next: {course.nextLesson}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Chat & Quick Actions */}
          <div className="space-y-6">
            {/* Secure Chat */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-green-500" />
                  Secure Chat
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-3">
                    {chatMessages.map((chat) => (
                      <div 
                        key={chat.id} 
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          activeChat === chat.id 
                            ? 'bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700' 
                            : 'bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                        onClick={() => setActiveChat(chat.id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className="relative">
                            <ProfileAvatar
                              avatarUrl={chat.avatar}
                              fullName={chat.mentorName}
                              size="sm"
                            />
                            {chat.unread > 0 && (
                              <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                                <span className="text-xs text-white font-bold">{chat.unread}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className="font-medium text-sm text-gray-900 dark:text-white truncate">
                              {chat.mentorName}
                            </h5>
                            <p className="text-xs text-gray-600 dark:text-gray-300 truncate">
                              {chat.lastMessage}
                            </p>
                            <span className="text-xs text-gray-400">{chat.timestamp}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <div className="mt-4 flex gap-2">
                  <Input placeholder="Type a message..." className="flex-1 text-sm" />
                  <Button size="sm" className="bg-green-600 hover:bg-green-700">
                    <Send className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* World Improvement Points */}
            <WorldImprovementCard variant="full" showGlobal={true} />

            {/* Quick Stats */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-orange-500" />
                  Your Journey
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Sessions Completed</span>
                    <span className="font-semibold text-gray-900 dark:text-white">12</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Goals Achieved</span>
                    <span className="font-semibold text-gray-900 dark:text-white">5</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Learning Streak</span>
                    <span className="font-semibold text-gray-900 dark:text-white">15 days</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Saved Mentors</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{savedMentors.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-sm">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link to="/browse">
                      <Search className="w-4 h-4 mr-2" />
                      Find New Mentors
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link to="/ai-matching">
                      <Brain className="w-4 h-4 mr-2" />
                      AI Matching
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link to="/academy">
                      <BookOpen className="w-4 h-4 mr-2" />
                      Help Center
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link to="/community">
                      <Globe className="w-4 h-4 mr-2" />
                      Community
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};