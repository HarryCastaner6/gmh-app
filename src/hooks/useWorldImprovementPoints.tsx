import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface UserPointStats {
  totalPoints: number;
  level: number;
  levelName: string;
  nextLevelPoints: number;
  progress: number;
  rank: number | null;
}

interface GlobalImpactStats {
  totalPoints: number;
  totalContributors: number;
  pointsToday: number;
  topActivityType: string | null;
}

interface PointActivity {
  id: string;
  activity_type: string;
  points_earned: number;
  description: string | null;
  created_at: string;
}

// Point levels and their names
const LEVELS = [
  { min: 0, max: 100, name: 'Seed Planter', level: 1 },
  { min: 100, max: 300, name: 'Change Maker', level: 2 },
  { min: 300, max: 600, name: 'Impact Driver', level: 3 },
  { min: 600, max: 1000, name: 'World Improver', level: 4 },
  { min: 1000, max: 2000, name: 'Global Champion', level: 5 },
  { min: 2000, max: 4000, name: 'Transformation Leader', level: 6 },
  { min: 4000, max: 7500, name: 'Visionary Guide', level: 7 },
  { min: 7500, max: 12500, name: 'Legacy Builder', level: 8 },
  { min: 12500, max: 20000, name: 'World Shaper', level: 9 },
  { min: 20000, max: Infinity, name: 'Global Luminary', level: 10 },
];

// Activity point values
export const POINT_VALUES = {
  active_time: 1,           // 1 WIP per hour of active platform time
  profile_complete: 50,
  mentor_view: 5,
  mentor_connect: 25,
  session_complete: 100,
  feedback_given: 20,
  event_rsvp: 15,
  daily_login: 10,
  circle_join: 30,
  circle_post: 10,
  forum_post: 15,
  forum_reply: 10,
  referral_signup: 75,
  referral_conversion: 150,
  mentor_approved: 200,
  goal_completed: 50,
} as const;

const getLevelInfo = (points: number): { level: number; levelName: string; nextLevelPoints: number; progress: number } => {
  for (let i = 0; i < LEVELS.length; i++) {
    const level = LEVELS[i];
    if (points >= level.min && points < level.max) {
      const progress = ((points - level.min) / (level.max - level.min)) * 100;
      return {
        level: level.level,
        levelName: level.name,
        nextLevelPoints: level.max,
        progress: Math.min(progress, 100),
      };
    }
  }
  return { level: 10, levelName: 'Global Luminary', nextLevelPoints: 20000, progress: 100 };
};

export const useWorldImprovementPoints = () => {
  const { user } = useAuth();
  const [userStats, setUserStats] = useState<UserPointStats | null>(null);
  const [globalStats, setGlobalStats] = useState<GlobalImpactStats | null>(null);
  const [recentActivities, setRecentActivities] = useState<PointActivity[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserStats = useCallback(async () => {
    if (!user) {
      setUserStats(null);
      return;
    }

    try {
      // Get user's total points
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('world_improvement_points')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      const points = profile?.world_improvement_points || 0;
      const levelInfo = getLevelInfo(points);

      // Get user's rank
      const { count } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .gt('world_improvement_points', points);

      setUserStats({
        totalPoints: points,
        ...levelInfo,
        rank: count !== null ? count + 1 : null,
      });
    } catch (error) {
      console.error('Error fetching user point stats:', error);
    }
  }, [user]);

  const fetchGlobalStats = useCallback(async () => {
    try {
      // Use RPC to get global stats
      const { data, error } = await supabase.rpc('get_global_improvement_stats');

      if (error) throw error;

      if (data && data.length > 0) {
        const stats = data[0];
        setGlobalStats({
          totalPoints: Number(stats.total_points) || 0,
          totalContributors: Number(stats.total_contributors) || 0,
          pointsToday: Number(stats.points_today) || 0,
          topActivityType: stats.top_activity_type,
        });
      }
    } catch (error) {
      console.error('Error fetching global improvement stats:', error);
      // Fallback: fetch aggregate directly
      const { data: profiles } = await supabase
        .from('profiles')
        .select('world_improvement_points');
      
      if (profiles) {
        const total = profiles.reduce((sum, p) => sum + (p.world_improvement_points || 0), 0);
        const contributors = profiles.filter(p => (p.world_improvement_points || 0) > 0).length;
        setGlobalStats({
          totalPoints: total,
          totalContributors: contributors,
          pointsToday: 0,
          topActivityType: null,
        });
      }
    }
  }, []);

  const fetchRecentActivities = useCallback(async () => {
    if (!user) {
      setRecentActivities([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_point_activities')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setRecentActivities(data || []);
    } catch (error) {
      console.error('Error fetching recent activities:', error);
    }
  }, [user]);

  const awardPoints = useCallback(async (
    activityType: keyof typeof POINT_VALUES,
    description?: string,
    metadata?: Record<string, string | number | boolean>
  ) => {
    if (!user) return null;

    const points = POINT_VALUES[activityType];
    
    try {
      const { data, error } = await supabase.rpc('award_world_improvement_points', {
        p_user_id: user.id,
        p_points: points,
        p_activity_type: activityType,
        p_description: description || null,
        p_metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : {},
      });

      if (error) throw error;

      // Refresh stats
      await Promise.all([fetchUserStats(), fetchGlobalStats(), fetchRecentActivities()]);
      
      return data as number;
    } catch (error) {
      console.error('Error awarding points:', error);
      return null;
    }
  }, [user, fetchUserStats, fetchGlobalStats, fetchRecentActivities]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchUserStats(), fetchGlobalStats(), fetchRecentActivities()]);
      setLoading(false);
    };

    loadData();
  }, [fetchUserStats, fetchGlobalStats, fetchRecentActivities]);

  return {
    userStats,
    globalStats,
    recentActivities,
    loading,
    awardPoints,
    refetch: () => Promise.all([fetchUserStats(), fetchGlobalStats(), fetchRecentActivities()]),
    POINT_VALUES,
    LEVELS,
  };
};

export type { UserPointStats, GlobalImpactStats, PointActivity };
