import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface AcademyCourse {
  id: string;
  title: string;
  description: string;
  content: string;
  course_type: 'finder' | 'mentor';
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  duration_minutes: number;
  thumbnail_url?: string;
  video_url?: string;
  learning_objectives?: string[];
  prerequisites?: string[];
}

export interface UserCourseProgress {
  id: string;
  course_id: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progress_percentage: number;
  started_at?: string;
  completed_at?: string;
  last_accessed_at?: string;
  time_spent_minutes: number;
  created_at: string;
  updated_at: string;
  course?: AcademyCourse;
}

export interface LearningAchievement {
  id: string;
  achievement_type: string;
  title: string;
  description: string;
  icon_url?: string;
  points: number;
  earned_at: string;
  course_id?: string;
}

export interface LearningGoal {
  id: string;
  title: string;
  description: string;
  target_date?: string;
  status: 'active' | 'completed' | 'paused' | 'abandoned';
  priority: 'low' | 'medium' | 'high';
  created_at: string;
  completed_at?: string;
  course_ids?: string[];
}

export function useAcademyData() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<AcademyCourse[]>([]);
  const [userProgress, setUserProgress] = useState<UserCourseProgress[]>([]);
  const [achievements, setAchievements] = useState<LearningAchievement[]>([]);
  const [goals, setGoals] = useState<LearningGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = async () => {
    try {
      const { data, error } = await supabase
        .from('academy_courses')
        .select('*')
        .eq('is_published', true)
        .order('order_index');

      if (error) throw error;
      setCourses((data || []).map(course => ({
        ...course,
        course_type: course.course_type as 'finder' | 'mentor',
        difficulty_level: course.difficulty_level as 'beginner' | 'intermediate' | 'advanced'
      })));
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Failed to fetch courses');
    }
  };

  const fetchUserProgress = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('user_course_progress')
        .select(`
          *,
          course:academy_courses(*)
        `)
        .eq('user_id', user.id);

      if (error) throw error;
      setUserProgress((data || []).map(progress => ({
        ...progress,
        status: progress.status as 'not_started' | 'in_progress' | 'completed',
        course: progress.course ? {
          ...progress.course,
          course_type: progress.course.course_type as 'finder' | 'mentor',
          difficulty_level: progress.course.difficulty_level as 'beginner' | 'intermediate' | 'advanced'
        } : undefined
      })));
    } catch (err) {
      console.error('Error fetching user progress:', err);
      setError('Failed to fetch progress');
    }
  };

  const fetchAchievements = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('learning_achievements')
        .select('*')
        .eq('user_id', user.id)
        .order('earned_at', { ascending: false });

      if (error) throw error;
      setAchievements(data || []);
    } catch (err) {
      console.error('Error fetching achievements:', err);
      setError('Failed to fetch achievements');
    }
  };

  const fetchGoals = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('learning_goals')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setGoals((data || []).map(goal => ({
        ...goal,
        status: goal.status as 'active' | 'completed' | 'paused' | 'abandoned',
        priority: goal.priority as 'low' | 'medium' | 'high'
      })));
    } catch (err) {
      console.error('Error fetching goals:', err);
      setError('Failed to fetch goals');
    }
  };

  const startCourse = async (courseId: string) => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('user_course_progress')
        .upsert({
          user_id: user.id,
          course_id: courseId,
          status: 'in_progress',
          started_at: new Date().toISOString(),
          progress_percentage: 0
        });

      if (error) throw error;
      await fetchUserProgress();
    } catch (err) {
      console.error('Error starting course:', err);
      throw err;
    }
  };

  const updateProgress = async (courseId: string, progressPercentage: number) => {
    if (!user?.id) return;

    try {
      const updateData: any = {
        progress_percentage: progressPercentage,
        last_accessed_at: new Date().toISOString(),
      };

      if (progressPercentage >= 100) {
        updateData.status = 'completed';
        updateData.completed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('user_course_progress')
        .update(updateData)
        .eq('user_id', user.id)
        .eq('course_id', courseId);

      if (error) throw error;
      await fetchUserProgress();

      // Award achievement for course completion
      if (progressPercentage >= 100) {
        const course = courses.find(c => c.id === courseId);
        if (course) {
          await supabase
            .from('learning_achievements')
            .insert({
              user_id: user.id,
              course_id: courseId,
              achievement_type: 'course_completion',
              title: `Completed ${course.title}`,
              description: `Successfully completed the course: ${course.title}`,
              points: 100
            });
          await fetchAchievements();
        }
      }
    } catch (err) {
      console.error('Error updating progress:', err);
      throw err;
    }
  };

  const createGoal = async (goalData: Omit<LearningGoal, 'id' | 'created_at'>) => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('learning_goals')
        .insert({
          ...goalData,
          user_id: user.id
        });

      if (error) throw error;
      await fetchGoals();
    } catch (err) {
      console.error('Error creating goal:', err);
      throw err;
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      await Promise.all([
        fetchCourses(),
        fetchUserProgress(),
        fetchAchievements(),
        fetchGoals()
      ]);

      setLoading(false);
    };

    fetchData();
  }, [user?.id]);

  // Calculate overall stats
  const stats = {
    totalCourses: courses.length,
    coursesInProgress: userProgress.filter(p => p.status === 'in_progress').length,
    coursesCompleted: userProgress.filter(p => p.status === 'completed').length,
    totalAchievements: achievements.length,
    totalPoints: achievements.reduce((sum, achievement) => sum + achievement.points, 0),
    activeGoals: goals.filter(g => g.status === 'active').length,
    overallProgress: userProgress.length > 0 
      ? Math.round(userProgress.reduce((sum, p) => sum + p.progress_percentage, 0) / userProgress.length)
      : 0,
    totalTimeSpent: userProgress.reduce((sum, p) => sum + p.time_spent_minutes, 0),
    currentStreak: calculateLearningStreak(),
    recentActivity: userProgress.filter(p => {
      const lastAccessed = new Date(p.last_accessed_at || p.created_at);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return lastAccessed > weekAgo;
    }).length
  };

  function calculateLearningStreak() {
    // Simple streak calculation based on recent progress updates
    const recentSessions = userProgress
      .filter(p => p.last_accessed_at)
      .sort((a, b) => new Date(b.last_accessed_at!).getTime() - new Date(a.last_accessed_at!).getTime());
    
    let streak = 0;
    const today = new Date();
    
    for (const session of recentSessions) {
      const sessionDate = new Date(session.last_accessed_at!);
      const daysDiff = Math.floor((today.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff <= streak + 1) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  }

  return {
    courses,
    userProgress,
    achievements,
    goals,
    stats,
    loading,
    error,
    actions: {
      startCourse,
      updateProgress,
      createGoal,
      refetch: () => {
        fetchCourses();
        fetchUserProgress();
        fetchAchievements();
        fetchGoals();
      }
    }
  };
}