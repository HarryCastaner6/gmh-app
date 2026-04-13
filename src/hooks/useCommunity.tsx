import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface DiscussionForum {
  id: string;
  title: string;
  description?: string;
  category: 'general' | 'career_advice' | 'skill_development' | 'industry_specific' | 'networking' | 'mentorship_tips';
  is_private: boolean;
  allowed_user_types: string[];
  created_by: string;
  created_at: string;
  updated_at: string;
  post_count: number;
  member_count: number;
}

export interface ForumPost {
  id: string;
  forum_id: string;
  author_id: string;
  title: string;
  content: string;
  post_type: 'discussion' | 'question' | 'announcement' | 'resource_share';
  is_pinned: boolean;
  is_locked: boolean;
  view_count: number;
  like_count: number;
  reply_count: number;
  created_at: string;
  updated_at: string;
  last_activity: string;
  // Joined fields
  author?: {
    id: string;
    full_name: string;
    avatar_url?: string;
    is_mentor?: boolean;
  };
  forum?: {
    id: string;
    title: string;
    category: string;
  };
}

export interface PostReply {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  parent_reply_id?: string;
  is_solution: boolean;
  like_count: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  author?: {
    id: string;
    full_name: string;
    avatar_url?: string;
    is_mentor?: boolean;
  };
}

export interface MentorshipGroup {
  id: string;
  name: string;
  description?: string;
  group_type: 'cohort' | 'study_group' | 'project_team' | 'networking';
  focus_area: string;
  max_members?: number;
  current_members: number;
  is_private: boolean;
  requires_approval: boolean;
  created_by: string;
  start_date?: string;
  end_date?: string;
  meeting_schedule?: string;
  created_at: string;
  updated_at: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  description?: string;
  content_type: 'article' | 'video' | 'document' | 'link' | 'course' | 'template';
  url?: string;
  file_path?: string;
  category: string;
  tags: string[];
  difficulty_level?: 'beginner' | 'intermediate' | 'advanced';
  estimated_time?: number;
  is_featured: boolean;
  is_premium: boolean;
  created_by: string;
  view_count: number;
  like_count: number;
  created_at: string;
  updated_at: string;
}

export const useCommunity = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [forums, setForums] = useState<DiscussionForum[]>([]);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [groups, setGroups] = useState<MentorshipGroup[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Forum Management
  const fetchForums = async () => {
    try {
      const { data, error } = await supabase
        .from('discussion_forums')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setForums(data as DiscussionForum[]);
    } catch (error) {
      console.error('Error fetching forums:', error);
      toast({
        title: 'Error',
        description: 'Failed to load forums',
        variant: 'destructive',
      });
    }
  };

  const createForum = async (forumData: {
    title: string;
    description?: string;
    category: DiscussionForum['category'];
    is_private?: boolean;
  }) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('discussion_forums')
        .insert({
          ...forumData,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      const newForum = data as DiscussionForum;
      setForums(prev => [newForum, ...prev]);
      toast({
        title: 'Success',
        description: 'Forum created successfully',
      });

      return newForum;
    } catch (error) {
      console.error('Error creating forum:', error);
      toast({
        title: 'Error',
        description: 'Failed to create forum',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Post Management
  const fetchPosts = async (forumId?: string, limit = 20) => {
    try {
      const { data, error } = await supabase
        .from('forum_posts')
        .select(`
          *,
          profiles!author_id(id, full_name, avatar_url, is_mentor),
          discussion_forums!forum_id(id, title, category)
        `)
        .order('last_activity', { ascending: false })
        .limit(limit);

      if (forumId) {
        // For specific forum, we need a separate query
        const { data: forumData, error: forumError } = await supabase
          .from('forum_posts')
          .select(`
            *,
            profiles!author_id(id, full_name, avatar_url, is_mentor),
            discussion_forums!forum_id(id, title, category)
          `)
          .eq('forum_id', forumId)
          .order('last_activity', { ascending: false })
          .limit(limit);
        
        if (forumError) throw forumError;
        
        const formattedPosts = (forumData || []).map((post: any) => ({
          ...post,
          author: post.profiles?.[0] || null,
          forum: post.discussion_forums?.[0] || null,
        })) as ForumPost[];

        setPosts(formattedPosts);
        return;
      }

      if (error) throw error;

      const formattedPosts = (data || []).map((post: any) => ({
        ...post,
        author: post.profiles?.[0] || null,
        forum: post.discussion_forums?.[0] || null,
      })) as ForumPost[];

      setPosts(formattedPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast({
        title: 'Error',
        description: 'Failed to load posts',
        variant: 'destructive',
      });
    }
  };

  const createPost = async (postData: {
    forum_id: string;
    title: string;
    content: string;
    post_type?: ForumPost['post_type'];
  }) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('forum_posts')
        .insert({
          ...postData,
          author_id: user.id,
        })
        .select(`
          *,
          profiles!author_id(id, full_name, avatar_url, is_mentor),
          discussion_forums!forum_id(id, title, category)
        `)
        .single();

      if (error) throw error;

      const newPost = {
        ...data,
        author: (data as any).profiles?.[0] || null,
        forum: (data as any).discussion_forums?.[0] || null,
      } as ForumPost;

      setPosts(prev => [newPost, ...prev]);
      toast({
        title: 'Success',
        description: 'Post created successfully',
      });

      return newPost;
    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        title: 'Error',
        description: 'Failed to create post',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Reply Management
  const fetchReplies = async (postId: string) => {
    try {
      const { data, error } = await supabase
        .from('post_replies')
        .select(`
          *,
          profiles!author_id(id, full_name, avatar_url, is_mentor)
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      return (data || []).map((reply: any) => ({
        ...reply,
        author: reply.profiles?.[0] || null,
      })) as PostReply[];
    } catch (error) {
      console.error('Error fetching replies:', error);
      return [];
    }
  };

  const createReply = async (replyData: {
    post_id: string;
    content: string;
    parent_reply_id?: string;
  }) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('post_replies')
        .insert({
          ...replyData,
          author_id: user.id,
        })
        .select(`
          *,
          profiles!author_id(id, full_name, avatar_url, is_mentor)
        `)
        .single();

      if (error) throw error;

      const newReply = {
        ...data,
        author: (data as any).profiles?.[0] || null,
      } as PostReply;

      toast({
        title: 'Success',
        description: 'Reply posted successfully',
      });

      return newReply;
    } catch (error) {
      console.error('Error creating reply:', error);
      toast({
        title: 'Error',
        description: 'Failed to post reply',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Like Management
  const togglePostLike = async (postId: string) => {
    if (!user) return;

    try {
      // Check if already liked
      const { data: existingLike } = await supabase
        .from('post_likes')
        .select('id')
        .eq('user_id', user.id)
        .eq('post_id', postId)
        .single();

      if (existingLike) {
        // Unlike
        await supabase
          .from('post_likes')
          .delete()
          .eq('id', existingLike.id);
      } else {
        // Like
        await supabase
          .from('post_likes')
          .insert({
            user_id: user.id,
            post_id: postId,
          });
      }

      // Refresh posts to update like count
      fetchPosts();
    } catch (error) {
      console.error('Error toggling post like:', error);
    }
  };

  // Groups Management
  const fetchGroups = async () => {
    try {
      const { data, error } = await supabase
        .from('mentorship_groups')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setGroups(data as MentorshipGroup[]);
    } catch (error) {
      console.error('Error fetching groups:', error);
      toast({
        title: 'Error',
        description: 'Failed to load groups',
        variant: 'destructive',
      });
    }
  };

  const createGroup = async (groupData: {
    name: string;
    description?: string;
    group_type: MentorshipGroup['group_type'];
    focus_area: string;
    max_members?: number;
    is_private?: boolean;
    requires_approval?: boolean;
    start_date?: string;
    end_date?: string;
    meeting_schedule?: string;
  }) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('mentorship_groups')
        .insert({
          ...groupData,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      const newGroup = data as MentorshipGroup;
      setGroups(prev => [newGroup, ...prev]);
      toast({
        title: 'Success',
        description: 'Group created successfully',
      });

      return newGroup;
    } catch (error) {
      console.error('Error creating group:', error);
      toast({
        title: 'Error',
        description: 'Failed to create group',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Resources Management
  const fetchResources = async (category?: string) => {
    try {
      let query = supabase
        .from('resource_library')
        .select('*')
        .order('created_at', { ascending: false });

      if (category) {
        query = query.eq('category', category);
      }

      const { data, error } = await query;
      if (error) throw error;
      setResources(data as ResourceItem[]);
    } catch (error) {
      console.error('Error fetching resources:', error);
      toast({
        title: 'Error',
        description: 'Failed to load resources',
        variant: 'destructive',
      });
    }
  };

  const createResource = async (resourceData: {
    title: string;
    description?: string;
    content_type: ResourceItem['content_type'];
    url?: string;
    category: string;
    tags?: string[];
    difficulty_level?: ResourceItem['difficulty_level'];
    estimated_time?: number;
  }) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('resource_library')
        .insert({
          ...resourceData,
          created_by: user.id,
          tags: resourceData.tags || [],
        })
        .select()
        .single();

      if (error) throw error;

      const newResource = data as ResourceItem;
      setResources(prev => [newResource, ...prev]);
      toast({
        title: 'Success',
        description: 'Resource created successfully',
      });

      return newResource;
    } catch (error) {
      console.error('Error creating resource:', error);
      toast({
        title: 'Error',
        description: 'Failed to create resource',
        variant: 'destructive',
      });
      return null;
    }
  };

  useEffect(() => {
    if (user) {
      setLoading(true);
      Promise.all([
        fetchForums(),
        fetchPosts(), 
        fetchGroups(),
        fetchResources()
      ]).finally(() => {
        setLoading(false);
      });
    }
  }, [user]);

  return {
    // State
    forums,
    posts,
    groups,
    resources,
    loading,
    
    // Forum methods
    fetchForums,
    createForum,
    
    // Post methods
    fetchPosts,
    createPost,
    fetchReplies,
    createReply,
    togglePostLike,
    
    // Group methods
    fetchGroups,
    createGroup,
    
    // Resource methods
    fetchResources,
    createResource,
    
    // Refresh all
    refetch: () => {
      fetchForums();
      fetchPosts();
      fetchGroups();
      fetchResources();
    },
  };
};