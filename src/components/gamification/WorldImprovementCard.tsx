import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Globe, TrendingUp, Users, Zap, Award, Sparkles } from 'lucide-react';
import { useWorldImprovementPoints } from '@/hooks/useWorldImprovementPoints';
import { cn } from '@/lib/utils';

interface WorldImprovementCardProps {
  variant?: 'compact' | 'full';
  showGlobal?: boolean;
}

export const WorldImprovementCard: React.FC<WorldImprovementCardProps> = ({ 
  variant = 'full',
  showGlobal = true 
}) => {
  const { userStats, globalStats, loading } = useWorldImprovementPoints();

  if (loading) {
    return (
      <Card className="animate-pulse">
        <CardContent className="p-6">
          <div className="h-24 bg-muted rounded" />
        </CardContent>
      </Card>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-3">
        <Badge 
          variant="secondary" 
          className="bg-[hsl(var(--gmh-amber))]/15 text-[hsl(var(--gmh-amber-dark))] border-[hsl(var(--gmh-amber))]/30 px-3 py-1.5"
        >
          <Globe className="w-3.5 h-3.5 mr-1.5" />
          {(userStats?.totalPoints || 0).toLocaleString()} WIP
        </Badge>
        <Badge 
          variant="outline" 
          className="text-[hsl(var(--gmh-slate))] border-[hsl(var(--gmh-slate))]/30"
        >
          <Sparkles className="w-3 h-3 mr-1" />
          {userStats?.levelName || 'Seed Planter'}
        </Badge>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Personal Stats Card */}
      <Card className="bg-gradient-to-br from-[hsl(var(--gmh-slate))]/5 to-[hsl(var(--gmh-amber))]/10 border-[hsl(var(--gmh-amber))]/20">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-[hsl(var(--gmh-amber))] to-[hsl(var(--gmh-amber-dark))] rounded-full flex items-center justify-center shadow-lg">
                <Globe className="w-6 h-6 text-[hsl(var(--gmh-slate))]" />
              </div>
              <div>
                <CardTitle className="text-xl text-[hsl(var(--gmh-slate))]">
                  World Improvement Points
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Your global impact score
                </p>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-[hsl(var(--gmh-amber))] to-[hsl(var(--gmh-amber-light))] text-[hsl(var(--gmh-slate))] font-semibold">
              <Award className="w-3.5 h-3.5 mr-1" />
              Level {userStats?.level || 1}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Points Display */}
          <div className="text-center py-4">
            <div className="text-5xl font-bold bg-gradient-to-r from-[hsl(var(--gmh-slate))] to-[hsl(var(--gmh-slate))] bg-clip-text text-transparent">
              {(userStats?.totalPoints || 0).toLocaleString()}
            </div>
            <p className="text-sm text-muted-foreground mt-1">World Improvement Points</p>
          </div>

          {/* Level Progress */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="font-medium text-[hsl(var(--gmh-slate))]">
                {userStats?.levelName || 'Seed Planter'}
              </span>
              <span className="text-muted-foreground">
                {userStats?.totalPoints || 0} / {userStats?.nextLevelPoints || 100} WIP
              </span>
            </div>
            <Progress 
              value={userStats?.progress || 0} 
              className="h-2.5 bg-[hsl(var(--gmh-slate))]/10"
            />
            <p className="text-xs text-muted-foreground text-right">
              {Math.round(userStats?.nextLevelPoints || 100 - (userStats?.totalPoints || 0))} points to next level
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-white/60 dark:bg-white/5 rounded-lg p-3 text-center">
              <TrendingUp className="w-5 h-5 mx-auto mb-1 text-[hsl(var(--gmh-slate))]" />
              <div className="text-lg font-bold text-[hsl(var(--gmh-slate))]">
                #{userStats?.rank || '-'}
              </div>
              <p className="text-xs text-muted-foreground">Global Rank</p>
            </div>
            <div className="bg-white/60 dark:bg-white/5 rounded-lg p-3 text-center">
              <Zap className="w-5 h-5 mx-auto mb-1 text-[hsl(var(--gmh-amber))]" />
              <div className="text-lg font-bold text-[hsl(var(--gmh-slate))]">
                Level {userStats?.level || 1}
              </div>
              <p className="text-xs text-muted-foreground">Current Level</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Global Impact Stats */}
      {showGlobal && globalStats && (
        <Card className="border-[hsl(var(--gmh-slate))]/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2 text-[hsl(var(--gmh-slate))]">
              <Users className="w-4 h-4" />
              Global Community Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-[hsl(var(--gmh-amber-dark))]">
                  {globalStats.totalPoints.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">Total WIP</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-[hsl(var(--gmh-slate))]">
                  {globalStats.totalContributors.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">Contributors</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-[hsl(var(--gmh-slate))]">
                  +{globalStats.pointsToday.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
