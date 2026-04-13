-- Create discussion forums and community features
CREATE TABLE public.discussion_forums (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL CHECK (category IN ('general', 'career_advice', 'skill_development', 'industry_specific', 'networking', 'mentorship_tips')),
  is_private BOOLEAN NOT NULL DEFAULT false,
  allowed_user_types TEXT[] DEFAULT '{"finder", "mentor"}',
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  post_count INTEGER NOT NULL DEFAULT 0,
  member_count INTEGER NOT NULL DEFAULT 0
);

-- Create forum posts table
CREATE TABLE public.forum_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  forum_id UUID NOT NULL REFERENCES public.discussion_forums(id) ON DELETE CASCADE,
  author_id UUID NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  post_type TEXT NOT NULL DEFAULT 'discussion' CHECK (post_type IN ('discussion', 'question', 'announcement', 'resource_share')),
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  is_locked BOOLEAN NOT NULL DEFAULT false,
  view_count INTEGER NOT NULL DEFAULT 0,
  like_count INTEGER NOT NULL DEFAULT 0,
  reply_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_activity TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create post replies table
CREATE TABLE public.post_replies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES public.forum_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL,
  content TEXT NOT NULL,
  parent_reply_id UUID REFERENCES public.post_replies(id) ON DELETE SET NULL,
  is_solution BOOLEAN NOT NULL DEFAULT false,
  like_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create post likes table
CREATE TABLE public.post_likes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  post_id UUID REFERENCES public.forum_posts(id) ON DELETE CASCADE,
  reply_id UUID REFERENCES public.post_replies(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  CONSTRAINT post_likes_target_check CHECK (
    (post_id IS NOT NULL AND reply_id IS NULL) OR 
    (post_id IS NULL AND reply_id IS NOT NULL)
  ),
  UNIQUE(user_id, post_id),
  UNIQUE(user_id, reply_id)
);

-- Create forum memberships table
CREATE TABLE public.forum_memberships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  forum_id UUID NOT NULL REFERENCES public.discussion_forums(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'moderator', 'admin')),
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_visited TIMESTAMP WITH TIME ZONE,
  
  UNIQUE(forum_id, user_id)
);

-- Create mentorship groups table
CREATE TABLE public.mentorship_groups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  group_type TEXT NOT NULL CHECK (group_type IN ('cohort', 'study_group', 'project_team', 'networking')),
  focus_area TEXT NOT NULL,
  max_members INTEGER DEFAULT 50,
  current_members INTEGER NOT NULL DEFAULT 0,
  is_private BOOLEAN NOT NULL DEFAULT false,
  requires_approval BOOLEAN NOT NULL DEFAULT false,
  created_by UUID NOT NULL,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  meeting_schedule TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create group memberships table
CREATE TABLE public.group_memberships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.mentorship_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'mentor', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'inactive')),
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  UNIQUE(group_id, user_id)
);

-- Create resource library table
CREATE TABLE public.resource_library (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  content_type TEXT NOT NULL CHECK (content_type IN ('article', 'video', 'document', 'link', 'course', 'template')),
  url TEXT,
  file_path TEXT,
  category TEXT NOT NULL,
  tags TEXT[],
  difficulty_level TEXT CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
  estimated_time INTEGER, -- in minutes
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  created_by UUID NOT NULL,
  view_count INTEGER NOT NULL DEFAULT 0,
  like_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.discussion_forums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_library ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for discussion forums
CREATE POLICY "Everyone can view public forums" 
ON public.discussion_forums 
FOR SELECT 
USING (is_private = false OR auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can create forums" 
ON public.discussion_forums 
FOR INSERT 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Forum creators can update their forums" 
ON public.discussion_forums 
FOR UPDATE 
USING (auth.uid() = created_by);

-- Create RLS policies for forum posts
CREATE POLICY "Users can view posts in accessible forums" 
ON public.forum_posts 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.discussion_forums 
    WHERE id = forum_id 
    AND (is_private = false OR auth.uid() IS NOT NULL)
  )
);

CREATE POLICY "Authenticated users can create posts" 
ON public.forum_posts 
FOR INSERT 
WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Post authors can update their posts" 
ON public.forum_posts 
FOR UPDATE 
USING (auth.uid() = author_id);

-- Create RLS policies for replies
CREATE POLICY "Users can view replies to accessible posts" 
ON public.post_replies 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.forum_posts fp
    JOIN public.discussion_forums df ON fp.forum_id = df.id
    WHERE fp.id = post_id 
    AND (df.is_private = false OR auth.uid() IS NOT NULL)
  )
);

CREATE POLICY "Authenticated users can create replies" 
ON public.post_replies 
FOR INSERT 
WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Reply authors can update their replies" 
ON public.post_replies 
FOR UPDATE 
USING (auth.uid() = author_id);

-- Create RLS policies for likes
CREATE POLICY "Users can manage their own likes" 
ON public.post_likes 
FOR ALL 
USING (auth.uid() = user_id);

-- Create RLS policies for forum memberships
CREATE POLICY "Users can view memberships for accessible forums" 
ON public.forum_memberships 
FOR SELECT 
USING (
  auth.uid() = user_id OR
  EXISTS (
    SELECT 1 FROM public.discussion_forums 
    WHERE id = forum_id 
    AND is_private = false
  )
);

CREATE POLICY "Users can join forums" 
ON public.forum_memberships 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for mentorship groups
CREATE POLICY "Users can view public groups or groups they're in" 
ON public.mentorship_groups 
FOR SELECT 
USING (
  is_private = false OR
  auth.uid() = created_by OR
  EXISTS (
    SELECT 1 FROM public.group_memberships 
    WHERE group_id = id AND user_id = auth.uid()
  )
);

CREATE POLICY "Authenticated users can create groups" 
ON public.mentorship_groups 
FOR INSERT 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Group creators can update their groups" 
ON public.mentorship_groups 
FOR UPDATE 
USING (auth.uid() = created_by);

-- Create RLS policies for group memberships
CREATE POLICY "Users can view memberships for accessible groups" 
ON public.group_memberships 
FOR SELECT 
USING (
  auth.uid() = user_id OR
  EXISTS (
    SELECT 1 FROM public.mentorship_groups 
    WHERE id = group_id 
    AND (is_private = false OR created_by = auth.uid())
  )
);

CREATE POLICY "Users can manage their own group memberships" 
ON public.group_memberships 
FOR ALL 
USING (auth.uid() = user_id OR 
  EXISTS (
    SELECT 1 FROM public.mentorship_groups 
    WHERE id = group_id AND created_by = auth.uid()
  )
);

-- Create RLS policies for resource library
CREATE POLICY "Everyone can view public resources" 
ON public.resource_library 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can create resources" 
ON public.resource_library 
FOR INSERT 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Resource creators can update their resources" 
ON public.resource_library 
FOR UPDATE 
USING (auth.uid() = created_by OR is_admin());

-- Create indexes for better performance
CREATE INDEX idx_discussion_forums_category ON public.discussion_forums(category);
CREATE INDEX idx_forum_posts_forum_id ON public.forum_posts(forum_id);
CREATE INDEX idx_forum_posts_author_id ON public.forum_posts(author_id);
CREATE INDEX idx_forum_posts_last_activity ON public.forum_posts(last_activity DESC);
CREATE INDEX idx_post_replies_post_id ON public.post_replies(post_id);
CREATE INDEX idx_post_replies_author_id ON public.post_replies(author_id);
CREATE INDEX idx_post_likes_user_id ON public.post_likes(user_id);
CREATE INDEX idx_forum_memberships_user_id ON public.forum_memberships(user_id);
CREATE INDEX idx_forum_memberships_forum_id ON public.forum_memberships(forum_id);
CREATE INDEX idx_mentorship_groups_focus_area ON public.mentorship_groups(focus_area);
CREATE INDEX idx_group_memberships_user_id ON public.group_memberships(user_id);
CREATE INDEX idx_resource_library_category ON public.resource_library(category);
CREATE INDEX idx_resource_library_tags ON public.resource_library USING GIN(tags);

-- Add triggers for updating timestamps
CREATE TRIGGER update_discussion_forums_updated_at
BEFORE UPDATE ON public.discussion_forums
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_forum_posts_updated_at
BEFORE UPDATE ON public.forum_posts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_post_replies_updated_at
BEFORE UPDATE ON public.post_replies
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_mentorship_groups_updated_at
BEFORE UPDATE ON public.mentorship_groups
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_resource_library_updated_at
BEFORE UPDATE ON public.resource_library
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();