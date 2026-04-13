import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Brain, CheckCircle, ArrowRight, Sparkles, Target, Users, BookOpen } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';
// Achievement system will be integrated post-launch
// import { useAchievements } from '@/components/gamification/AchievementToast';

interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  icon: any;
  completed: boolean;
  action: () => void;
  points: number;
}

export const LuminaOnboardingGuide = () => {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  // Achievement system will be integrated post-launch
  const triggerAchievement = (id: string) => console.log('Achievement triggered:', id);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  const onboardingTasks: OnboardingTask[] = [
    {
      id: 'welcome',
      title: 'Welcome to Get Myself Help!',
      description: 'I\'m Scout, your AI guide. Let me help you get started on your mentorship journey.',
      icon: Sparkles,
      completed: true,
      action: () => {},
      points: 50,
    },
    {
      id: 'profile_setup',
      title: 'Complete Your Profile',
      description: 'Tell us about yourself so we can find the perfect mentors for you.',
      icon: Users,
      completed: false,
      action: () => window.location.href = '/profile',
      points: 100,
    },
    {
      id: 'browse_mentors',
      title: 'Explore Mentors',
      description: 'Discover amazing mentors in your field and learn about their expertise.',
      icon: Target,
      completed: false,
      action: () => window.location.href = '/browse',
      points: 75,
    },
    {
      id: 'join_academy',
      title: 'Visit the Academy',
      description: 'Access personalized learning paths and skill development resources.',
      icon: BookOpen,
      completed: false,
      action: () => window.location.href = '/academy',
      points: 75,
    },
  ];

  const completedTasks = onboardingTasks.filter(task => task.completed).length;
  const progress = (completedTasks / onboardingTasks.length) * 100;
  const currentTask = onboardingTasks[currentTaskIndex];

  useEffect(() => {
    if (user && profile) {
      // Show onboarding guide for new users
      const hasSeenGuide = localStorage.getItem(`scout_guide_seen_${user.id}`);
      if (!hasSeenGuide) {
        setIsVisible(true);
      }
    }
  }, [user, profile]);

  const handleTaskComplete = (taskId: string) => {
    triggerAchievement(taskId);
    if (currentTaskIndex < onboardingTasks.length - 1) {
      setCurrentTaskIndex(currentTaskIndex + 1);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    if (user) {
      localStorage.setItem(`scout_guide_seen_${user.id}`, 'true');
    }
  };

  if (!isVisible || !user) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 max-w-sm">
      <Card className="border-gmh-amber/30 shadow-xl bg-gradient-to-br from-white to-muted/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-br from-gmh-amber to-gmh-amber-light p-2 rounded-full">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <CardTitle className="text-lg text-gmh-slate">Scout Guide</CardTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={handleDismiss}>
              ×
            </Button>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{completedTasks} of {onboardingTasks.length} completed</span>
            <span>+{onboardingTasks.reduce((sum, task) => sum + task.points, 0)} points</span>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {onboardingTasks.map((task, index) => {
              const Icon = task.icon;
              const isActive = index === currentTaskIndex;
              const isCompleted = task.completed;
              
              return (
                <div
                  key={task.id}
                  className={`p-3 rounded-lg border transition-all duration-200 ${
                    isActive 
                      ? 'border-gmh-amber bg-gmh-amber/5 shadow-sm' 
                      : isCompleted 
                        ? 'border-green-200 bg-green-50' 
                        : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-1.5 rounded-full ${
                      isCompleted ? 'bg-green-100' : isActive ? 'bg-gmh-amber/20' : 'bg-gray-200'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <Icon className={`w-4 h-4 ${isActive ? 'text-gmh-amber' : 'text-gray-500'}`} />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className={`font-medium text-sm ${isActive ? 'text-gmh-slate' : 'text-gray-700'}`}>
                        {task.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {task.description}
                      </p>
                      {isActive && !isCompleted && (
                        <Button
                          size="sm"
                          onClick={() => {
                            task.action();
                            handleTaskComplete(task.id);
                          }}
                          className="mt-2 bg-gmh-amber hover:bg-gmh-amber-light text-white"
                        >
                          Let's Go
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      )}
                      {isCompleted && (
                        <Badge variant="secondary" className="mt-2 bg-green-100 text-green-700">
                          +{task.points} points earned
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};