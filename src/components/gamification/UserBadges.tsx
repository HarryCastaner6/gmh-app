import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  Star, 
  Crown, 
  Zap, 
  Users, 
  Calendar,
  MessageSquare,
  Target,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BadgeData {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  earned: boolean;
  earnedAt?: Date;
  progress?: number;
  maxProgress?: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface UserStats {
  totalXP: number;
  level: number;
  nextLevelXP: number;
  currentLevelXP: number;
  streak: number;
  profileCompletion: number;
  feedbackGiven: number;
  mentorsViewed: number;
  rsvpEvents: number;
}

const mockBadges: BadgeData[] = [
  {
    id: "early-bird",
    name: "Early Bird",
    description: "Joined during Alpha phase",
    icon: Crown,
    color: "text-purple-600",
    bgColor: "bg-purple-100 dark:bg-purple-900",
    earned: true,
    earnedAt: new Date('2024-09-15'),
    rarity: 'legendary'
  },
  {
    id: "profile-complete",
    name: "Profile Master",
    description: "Complete your profile 100%",
    icon: Star,
    color: "text-blue-600",
    bgColor: "bg-blue-100 dark:bg-blue-900",
    earned: true,
    earnedAt: new Date('2024-09-16'),
    rarity: 'rare'
  },
  {
    id: "feedback-hero",
    name: "Feedback Hero",
    description: "Submit 5 pieces of feedback",
    icon: MessageSquare,
    color: "text-green-600",
    bgColor: "bg-green-100 dark:bg-green-900",
    earned: false,
    progress: 2,
    maxProgress: 5,
    rarity: 'epic'
  },
  {
    id: "explorer",
    name: "Explorer",
    description: "View 25 mentor profiles",
    icon: Users,
    color: "text-orange-600",
    bgColor: "bg-orange-100 dark:bg-orange-900",
    earned: false,
    progress: 12,
    maxProgress: 25,
    rarity: 'common'
  },
  {
    id: "event-master",
    name: "Event Master",
    description: "RSVP to 3 events",
    icon: Calendar,
    color: "text-pink-600",
    bgColor: "bg-pink-100 dark:bg-pink-900",
    earned: true,
    earnedAt: new Date('2024-09-20'),
    rarity: 'rare'
  },
  {
    id: "streak-warrior",
    name: "Streak Warrior",
    description: "7-day login streak",
    icon: Star,
    color: "text-yellow-600",
    bgColor: "bg-yellow-100 dark:bg-yellow-900",
    earned: false,
    progress: 4,
    maxProgress: 7,
    rarity: 'epic'
  }
];

const mockStats: UserStats = {
  totalXP: 1250,
  level: 3,
  nextLevelXP: 2000,
  currentLevelXP: 1000,
  streak: 4,
  profileCompletion: 85,
  feedbackGiven: 2,
  mentorsViewed: 12,
  rsvpEvents: 3
};

const getRarityColor = (rarity: BadgeData['rarity']) => {
  switch (rarity) {
    case 'legendary': return 'border-purple-500 shadow-purple-500/20';
    case 'epic': return 'border-pink-500 shadow-pink-500/20';
    case 'rare': return 'border-blue-500 shadow-blue-500/20';
    default: return 'border-gray-300 shadow-gray-500/20';
  }
};

export const UserBadges = () => {
  const [selectedBadge, setSelectedBadge] = useState<BadgeData | null>(null);
  const [showAll, setShowAll] = useState(false);
  
  const earnedBadges = mockBadges.filter(badge => badge.earned);
  const unearnedBadges = mockBadges.filter(badge => !badge.earned);
  const displayBadges = showAll ? mockBadges : earnedBadges.slice(0, 3);

  // Calculate XP progress for current level
  const xpProgress = ((mockStats.totalXP - mockStats.currentLevelXP) / (mockStats.nextLevelXP - mockStats.currentLevelXP)) * 100;

  return (
    <div className="space-y-6">
      {/* Level & XP Progress */}
      <Card className="shadow-card border-border bg-gradient-subtle">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl">Level {mockStats.level}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {mockStats.totalXP} XP • {mockStats.nextLevelXP - mockStats.totalXP} XP to next level
                </p>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-purple-600 to-blue-600">
              <Sparkles className="w-3 h-3 mr-1" />
              Alpha Tester
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress to Level {mockStats.level + 1}</span>
              <span>{Math.round(xpProgress)}%</span>
            </div>
            <Progress value={xpProgress} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Badges Grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              Achievements
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAll(!showAll)}
              className="text-purple-600 hover:text-purple-700"
            >
              {showAll ? 'Show Earned' : 'Show All'}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {earnedBadges.length} of {mockBadges.length} badges earned
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {displayBadges.map((badge) => (
              <div
                key={badge.id}
                onClick={() => setSelectedBadge(badge)}
                className={cn(
                  "relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:scale-105",
                  badge.earned
                    ? `${getRarityColor(badge.rarity)} shadow-lg`
                    : "border-dashed border-gray-300 opacity-60 hover:opacity-80",
                  selectedBadge?.id === badge.id && "ring-2 ring-purple-500 ring-offset-2"
                )}
              >
                {/* Rarity Indicator */}
                {badge.earned && badge.rarity !== 'common' && (
                  <div className="absolute -top-1 -right-1">
                    <div className={cn(
                      "w-4 h-4 rounded-full",
                      badge.rarity === 'legendary' && "bg-purple-500",
                      badge.rarity === 'epic' && "bg-pink-500",
                      badge.rarity === 'rare' && "bg-blue-500"
                    )} />
                  </div>
                )}
                
                <div className="text-center">
                  <div className={cn(
                    "w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center",
                    badge.earned ? badge.bgColor : "bg-gray-100 dark:bg-gray-800"
                  )}>
                    <badge.icon className={cn(
                      "w-6 h-6",
                      badge.earned ? badge.color : "text-gray-400"
                    )} />
                  </div>
                  
                  <h3 className={cn(
                    "font-semibold text-sm mb-1",
                    badge.earned ? "text-foreground" : "text-muted-foreground"
                  )}>
                    {badge.name}
                  </h3>
                  
                  {/* Progress Bar for Unearned Badges */}
                  {!badge.earned && badge.progress !== undefined && badge.maxProgress && (
                    <div className="mt-2">
                      <div className="text-xs text-muted-foreground mb-1">
                        {badge.progress}/{badge.maxProgress}
                      </div>
                      <Progress
                        value={(badge.progress / badge.maxProgress) * 100}
                        className="h-1"
                      />
                    </div>
                  )}
                  
                  {/* Earned Date */}
                  {badge.earned && badge.earnedAt && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {badge.earnedAt.toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Badge Details Modal */}
      {selectedBadge && (
        <Card className="animate-scale-in">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-16 h-16 rounded-full flex items-center justify-center",
                selectedBadge.bgColor
              )}>
                <selectedBadge.icon className={cn("w-8 h-8", selectedBadge.color)} />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  {selectedBadge.name}
                  <Badge variant="outline" className={cn(
                    "text-xs",
                    selectedBadge.rarity === 'legendary' && "text-purple-600 border-purple-600",
                    selectedBadge.rarity === 'epic' && "text-pink-600 border-pink-600",
                    selectedBadge.rarity === 'rare' && "text-blue-600 border-blue-600",
                    selectedBadge.rarity === 'common' && "text-gray-600 border-gray-600"
                  )}>
                    {selectedBadge.rarity}
                  </Badge>
                </CardTitle>
                <p className="text-muted-foreground">{selectedBadge.description}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {selectedBadge.earned ? (
              <div className="flex items-center gap-2 text-green-600">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-medium">Earned!</span>
                {selectedBadge.earnedAt && (
                  <span className="text-muted-foreground">
                    on {selectedBadge.earnedAt.toLocaleDateString()}
                  </span>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-orange-600">
                  <Target className="w-4 h-4" />
                  <span className="font-medium">In Progress</span>
                </div>
                {selectedBadge.progress !== undefined && selectedBadge.maxProgress && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{selectedBadge.progress}/{selectedBadge.maxProgress}</span>
                    </div>
                    <Progress
                      value={(selectedBadge.progress / selectedBadge.maxProgress) * 100}
                      className="h-2"
                    />
                  </div>
                )}
              </div>
            )}
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedBadge(null)}
              className="mt-4"
            >
              Close
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center p-4">
          <div className="text-2xl font-bold text-purple-600">{mockStats.streak}</div>
          <div className="text-sm text-muted-foreground">Day Streak</div>
        </Card>
        <Card className="text-center p-4">
          <div className="text-2xl font-bold text-blue-600">{mockStats.profileCompletion}%</div>
          <div className="text-sm text-muted-foreground">Profile Done</div>
        </Card>
        <Card className="text-center p-4">
          <div className="text-2xl font-bold text-green-600">{mockStats.feedbackGiven}</div>
          <div className="text-sm text-muted-foreground">Feedback Given</div>
        </Card>
        <Card className="text-center p-4">
          <div className="text-2xl font-bold text-orange-600">{mockStats.mentorsViewed}</div>
          <div className="text-sm text-muted-foreground">Mentors Viewed</div>
        </Card>
      </div>
    </div>
  );
};