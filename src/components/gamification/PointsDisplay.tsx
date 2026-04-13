import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Globe, Trophy, Target, Users, TrendingUp, Sparkles } from 'lucide-react';
import { useWorldImprovementPoints } from '@/hooks/useWorldImprovementPoints';

interface PointsDisplayProps {
  variant?: 'compact' | 'full';
}

export const PointsDisplay: React.FC<PointsDisplayProps> = ({ variant = 'compact' }) => {
  const { userStats, loading } = useWorldImprovementPoints();

  if (loading || !userStats) {
    if (variant === 'compact') {
      return (
        <div className="flex items-center gap-2 animate-pulse">
          <div className="h-6 w-20 bg-muted rounded" />
          <div className="h-6 w-16 bg-muted rounded" />
        </div>
      );
    }
    return (
      <Card className="p-4 animate-pulse">
        <div className="h-32 bg-muted rounded" />
      </Card>
    );
  }

  const progress = (userStats.totalPoints / userStats.nextLevelPoints) * 100;

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="bg-[hsl(var(--gmh-amber))]/15 text-[hsl(var(--gmh-amber-dark))] border-[hsl(var(--gmh-amber))]/30">
          <Globe className="w-3 h-3 mr-1" />
          {userStats.totalPoints.toLocaleString()} WIP
        </Badge>
        <Badge variant="outline" className="text-[hsl(var(--gmh-slate))] border-[hsl(var(--gmh-slate))]/30">
          <Sparkles className="w-3 h-3 mr-1" />
          {userStats.levelName}
        </Badge>
      </div>
    );
  }

  return (
    <Card className="p-4 bg-gradient-to-br from-[hsl(var(--gmh-slate))]/5 to-[hsl(var(--gmh-amber))]/10 border-[hsl(var(--gmh-amber))]/20">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-[hsl(var(--gmh-slate))] flex items-center gap-2">
            <Globe className="w-5 h-5 text-[hsl(var(--gmh-amber))]" />
            World Improvement Points
          </h3>
          <Badge className="bg-gradient-to-r from-[hsl(var(--gmh-amber))] to-[hsl(var(--gmh-amber-light))] text-[hsl(var(--gmh-slate))]">
            {userStats.levelName}
          </Badge>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Level {userStats.level} Progress</span>
            <span className="font-semibold">{userStats.totalPoints.toLocaleString()}/{userStats.nextLevelPoints.toLocaleString()} WIP</span>
          </div>
          <div className="w-full bg-[hsl(var(--gmh-slate))]/10 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-[hsl(var(--gmh-amber))] to-[hsl(var(--gmh-amber-light))] h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="flex flex-col items-center">
            <Trophy className="w-4 h-4 text-[hsl(var(--gmh-amber))] mb-1" />
            <span className="text-lg font-bold text-[hsl(var(--gmh-slate))]">{userStats.level}</span>
            <span className="text-xs text-muted-foreground">Level</span>
          </div>
          <div className="flex flex-col items-center">
            <TrendingUp className="w-4 h-4 text-[hsl(var(--gmh-slate))] mb-1" />
            <span className="text-lg font-bold text-[hsl(var(--gmh-slate))]">#{userStats.rank || '-'}</span>
            <span className="text-xs text-muted-foreground">Rank</span>
          </div>
          <div className="flex flex-col items-center">
            <Target className="w-4 h-4 text-emerald-500 mb-1" />
            <span className="text-lg font-bold text-[hsl(var(--gmh-slate))]">{Math.round(progress)}%</span>
            <span className="text-xs text-muted-foreground">Progress</span>
          </div>
        </div>
      </div>
    </Card>
  );
};