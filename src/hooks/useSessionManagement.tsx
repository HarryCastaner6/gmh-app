import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface MentorshipSession {
  id: string;
  mentor_id: string;
  mentee_id: string;
  scheduled_at: string;
  duration_minutes: number;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  session_type: 'regular' | 'introduction' | 'goal_setting' | 'progress_review';
  meeting_link?: string;
  agenda?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface SessionGoal {
  id: string;
  user_id: string;
  mentor_id: string;
  title: string;
  description?: string;
  category: 'skill_development' | 'career_advancement' | 'personal_growth' | 'project_completion' | 'networking';
  target_date?: string;
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  progress_percentage: number;
  milestones: any[];
  created_at: string;
  updated_at: string;
}

export interface SessionFeedback {
  id: string;
  session_id: string;
  reviewer_id: string;
  rating: number;
  feedback_text?: string;
  feedback_categories: Record<string, any>;
  would_recommend?: boolean;
  areas_of_improvement?: string[];
  highlights?: string[];
  created_at: string;
}

export const useSessionManagement = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [sessions, setSessions] = useState<MentorshipSession[]>([]);
  const [goals, setGoals] = useState<SessionGoal[]>([]);
  const [feedback, setFeedback] = useState<SessionFeedback[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch user sessions
  const fetchSessions = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('mentorship_sessions')
        .select('*')
        .or(`mentor_id.eq.${user.id},mentee_id.eq.${user.id}`)
        .order('scheduled_at', { ascending: true });

      if (error) throw error;
      setSessions((data || []) as MentorshipSession[]);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      toast({
        title: 'Error',
        description: 'Failed to load sessions',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch user goals
  const fetchGoals = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('session_goals')
        .select('*')
        .or(`user_id.eq.${user.id},mentor_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setGoals((data || []) as SessionGoal[]);
    } catch (error) {
      console.error('Error fetching goals:', error);
      toast({
        title: 'Error',
        description: 'Failed to load goals',
        variant: 'destructive',
      });
    }
  };

  // Fetch session feedback
  const fetchFeedback = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('session_feedback')
        .select(`
          *,
          mentorship_sessions!inner(mentor_id, mentee_id)
        `)
        .or('mentorship_sessions.mentor_id.eq.' + user.id + ',mentorship_sessions.mentee_id.eq.' + user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFeedback((data || []) as SessionFeedback[]);
    } catch (error) {
      console.error('Error fetching feedback:', error);
    }
  };

  // Schedule a new session
  const scheduleSession = async (sessionData: {
    mentor_id: string;
    mentee_id: string;
    scheduled_at: string;
    duration_minutes?: number;
    session_type?: string;
    meeting_link?: string;
    agenda?: string;
  }) => {
    if (!user) return null;
    
    try {
      const { data, error } = await supabase
        .from('mentorship_sessions')
        .insert(sessionData)
        .select()
        .single();

      if (error) throw error;
      
      const newSession = data as MentorshipSession;
      setSessions(prev => [...prev, newSession]);
      toast({
        title: 'Success',
        description: 'Session scheduled successfully',
      });
      
      return newSession;
    } catch (error) {
      console.error('Error scheduling session:', error);
      toast({
        title: 'Error',
        description: 'Failed to schedule session',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Update session
  const updateSession = async (sessionId: string, updates: Partial<MentorshipSession>) => {
    try {
      const { data, error } = await supabase
        .from('mentorship_sessions')
        .update(updates)
        .eq('id', sessionId)
        .select()
        .single();

      if (error) throw error;
      
      const updatedSession = data as MentorshipSession;
      setSessions(prev => prev.map(s => s.id === sessionId ? updatedSession : s));
      toast({
        title: 'Success',
        description: 'Session updated successfully',
      });
      
      return updatedSession;
    } catch (error) {
      console.error('Error updating session:', error);
      toast({
        title: 'Error',
        description: 'Failed to update session',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Create a goal
  const createGoal = async (goalData: {
    mentor_id?: string;
    title: string;
    description?: string;
    category: string;
    priority?: string;
    target_date?: string;
  }) => {
    if (!user) return null;
    
    try {
      const { data, error } = await supabase
        .from('session_goals')
        .insert({ 
          ...goalData, 
          user_id: user.id,
          mentor_id: goalData.mentor_id || user.id
        })
        .select()
        .single();

      if (error) throw error;
      
      const newGoal = data as SessionGoal;
      setGoals(prev => [newGoal, ...prev]);
      toast({
        title: 'Success',
        description: 'Goal created successfully',
      });
      
      return newGoal;
    } catch (error) {
      console.error('Error creating goal:', error);
      toast({
        title: 'Error',
        description: 'Failed to create goal',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Update goal progress
  const updateGoal = async (goalId: string, updates: Partial<SessionGoal>) => {
    try {
      const { data, error } = await supabase
        .from('session_goals')
        .update(updates)
        .eq('id', goalId)
        .select()
        .single();

      if (error) throw error;
      
      const updatedGoal = data as SessionGoal;
      setGoals(prev => prev.map(g => g.id === goalId ? updatedGoal : g));
      toast({
        title: 'Success',
        description: 'Goal updated successfully',
      });
      
      return updatedGoal;
    } catch (error) {
      console.error('Error updating goal:', error);
      toast({
        title: 'Error',
        description: 'Failed to update goal',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Submit session feedback
  const submitFeedback = async (feedbackData: {
    session_id: string;
    rating: number;
    feedback_text?: string;
    feedback_categories?: Record<string, any>;
    would_recommend?: boolean;
    highlights?: string[];
    areas_of_improvement?: string[];
  }) => {
    if (!user) return null;
    
    try {
      const { data, error } = await supabase
        .from('session_feedback')
        .insert({ 
          ...feedbackData, 
          reviewer_id: user.id,
          feedback_categories: feedbackData.feedback_categories || {}
        })
        .select()
        .single();

      if (error) throw error;
      
      const newFeedback = data as SessionFeedback;
      setFeedback(prev => [newFeedback, ...prev]);
      toast({
        title: 'Success',
        description: 'Feedback submitted successfully',
      });
      
      return newFeedback;
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast({
        title: 'Error',
        description: 'Failed to submit feedback',
        variant: 'destructive',
      });
      return null;
    }
  };

  useEffect(() => {
    if (user) {
      fetchSessions();
      fetchGoals();
      fetchFeedback();
    }
  }, [user]);

  return {
    sessions,
    goals,
    feedback,
    loading,
    scheduleSession,
    updateSession,
    createGoal,
    updateGoal,
    submitFeedback,
    refetch: () => {
      fetchSessions();
      fetchGoals();
      fetchFeedback();
    },
  };
};