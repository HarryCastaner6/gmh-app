import React, { useEffect } from 'react';
import { toast } from 'sonner';
import { Trophy, Star, Target, Users, BookOpen } from 'lucide-react';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: 'trophy' | 'star' | 'target' | 'users' | 'book';
  points: number;
  rarity: 'common' | 'rare' | 'legendary';
}

const achievementIcons = {
  trophy: Trophy,
  star: Star,
  target: Target,
  users: Users,
  book: BookOpen,
};

const rarityStyles = {
  common: 'from-blue-500 to-blue-600',
  rare: 'from-purple-500 to-purple-600',
  legendary: 'from-gmh-amber to-gmh-amber-light',
};

export const triggerAchievementToast = (achievement: Achievement) => {
  const Icon = achievementIcons[achievement.icon];
  const gradientClass = rarityStyles[achievement.rarity];

  toast.custom((t) => (
    <div className={`
      bg-gradient-to-r ${gradientClass} text-white p-4 rounded-lg shadow-lg border border-white/20 
      transform transition-all duration-300 hover:scale-105 cursor-pointer max-w-md
    `}>
      <div className="flex items-start gap-3">
        <div className="bg-white/20 p-2 rounded-full">
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-lg">Achievement Unlocked!</h3>
          <p className="font-semibold">{achievement.title}</p>
          <p className="text-sm opacity-90 mt-1">{achievement.description}</p>
          <div className="flex items-center gap-2 mt-2">
            <Star className="w-4 h-4" />
            <span className="text-sm font-semibold">+{achievement.points} points</span>
            <span className="text-xs bg-white/20 px-2 py-1 rounded capitalize">
              {achievement.rarity}
            </span>
          </div>
        </div>
      </div>
    </div>
  ), {
    duration: 5000,
    position: 'top-right',
  });
};

export const useAchievements = () => {
  const triggerAchievement = (achievementId: string) => {
    // Mock achievements - will be replaced with real data post-launch
    const achievements: Record<string, Achievement> = {
      'first_login': {
        id: 'first_login',
        title: 'Welcome Aboard!',
        description: 'You\'ve taken your first step into the mentorship journey.',
        icon: 'star',
        points: 50,
        rarity: 'common',
      },
      'profile_complete': {
        id: 'profile_complete',
        title: 'Profile Master',
        description: 'Your profile is now complete and ready to attract mentors.',
        icon: 'users',
        points: 100,
        rarity: 'common',
      },
      'first_match': {
        id: 'first_match',
        title: 'Perfect Match',
        description: 'You\'ve found your first mentor match!',
        icon: 'target',
        points: 200,
        rarity: 'rare',
      },
      'week_streak': {
        id: 'week_streak',
        title: 'Consistency Champion',
        description: 'You\'ve logged in for 7 consecutive days.',
        icon: 'star',
        points: 150,
        rarity: 'rare',
      },
      'partner': {
        id: 'partner',
        title: 'Founding Pioneer',
        description: 'You\'re part of the exclusive partner community.',
        icon: 'trophy',
        points: 500,
        rarity: 'legendary',
      },
    };

    const achievement = achievements[achievementId];
    if (achievement) {
      triggerAchievementToast(achievement);
    }
  };

  return { triggerAchievement };
};