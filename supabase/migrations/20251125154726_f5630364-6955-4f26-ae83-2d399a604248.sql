-- Create user roles system for secure permission management
CREATE TYPE public.app_role AS ENUM ('admin', 'mentor', 'guide', 'council', 'member', 'user');

CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES auth.users(id),
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Helper function to check if user is guide/mentor
CREATE OR REPLACE FUNCTION public.is_guide(_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('guide', 'mentor', 'admin')
  )
$$;

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
ON public.user_roles FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Circle applications table
CREATE TABLE public.circle_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    application_message TEXT,
    applied_at TIMESTAMPTZ DEFAULT now(),
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES auth.users(id),
    rejection_reason TEXT,
    payment_intent_id TEXT,
    UNIQUE (circle_id, user_id)
);

ALTER TABLE public.circle_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own applications"
ON public.circle_applications FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can create applications"
ON public.circle_applications FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Guides can view applications for their circles"
ON public.circle_applications FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.circles
        WHERE circles.id = circle_applications.circle_id
        AND circles.guide_id = auth.uid()
    )
);

CREATE POLICY "Guides can update applications for their circles"
ON public.circle_applications FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.circles
        WHERE circles.id = circle_applications.circle_id
        AND circles.guide_id = auth.uid()
    )
);

-- Circle questions (Ask pillar)
CREATE TABLE public.circle_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    question_text TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'answered', 'rejected')),
    answer_text TEXT,
    answered_by UUID REFERENCES auth.users(id),
    answered_at TIMESTAMPTZ,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.circle_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view approved questions in their circles"
ON public.circle_questions FOR SELECT
TO authenticated
USING (
    status = 'approved' OR status = 'answered' OR
    auth.uid() = user_id OR
    EXISTS (
        SELECT 1 FROM public.circle_members
        WHERE circle_members.circle_id = circle_questions.circle_id
        AND circle_members.user_id = auth.uid()
        AND circle_members.role IN ('guide', 'council')
    )
);

CREATE POLICY "Members can submit questions"
ON public.circle_questions FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.circle_members
        WHERE circle_members.circle_id = circle_questions.circle_id
        AND circle_members.user_id = auth.uid()
        AND circle_members.payment_status = 'active'
    )
);

CREATE POLICY "Guides and council can manage questions"
ON public.circle_questions FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.circle_members
        WHERE circle_members.circle_id = circle_questions.circle_id
        AND circle_members.user_id = auth.uid()
        AND circle_members.role IN ('guide', 'council')
    )
);

-- Circle meetings (Meet pillar)
CREATE TABLE public.circle_meetings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    meeting_date TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER DEFAULT 60,
    meeting_link TEXT,
    meeting_type TEXT DEFAULT 'online' CHECK (meeting_type IN ('online', 'in-person', 'hybrid')),
    location TEXT,
    max_attendees INTEGER,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    is_cancelled BOOLEAN DEFAULT false
);

ALTER TABLE public.circle_meetings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view meetings for their circles"
ON public.circle_meetings FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.circle_members
        WHERE circle_members.circle_id = circle_meetings.circle_id
        AND circle_members.user_id = auth.uid()
        AND circle_members.payment_status = 'active'
    )
);

CREATE POLICY "Guides and council can manage meetings"
ON public.circle_meetings FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.circle_members
        WHERE circle_members.circle_id = circle_meetings.circle_id
        AND circle_members.user_id = auth.uid()
        AND circle_members.role IN ('guide', 'council')
    )
);

-- Learning materials (Learn pillar)
CREATE TABLE public.circle_learning_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    content_type TEXT NOT NULL CHECK (content_type IN ('pdf', 'video', 'link', 'text', 'module')),
    content_url TEXT,
    file_path TEXT,
    content_text TEXT,
    order_index INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT true,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.circle_learning_materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view published materials in their circles"
ON public.circle_learning_materials FOR SELECT
TO authenticated
USING (
    is_published = true AND
    EXISTS (
        SELECT 1 FROM public.circle_members
        WHERE circle_members.circle_id = circle_learning_materials.circle_id
        AND circle_members.user_id = auth.uid()
        AND circle_members.payment_status = 'active'
    )
);

CREATE POLICY "Guides and council can manage materials"
ON public.circle_learning_materials FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.circle_members
        WHERE circle_members.circle_id = circle_learning_materials.circle_id
        AND circle_members.user_id = auth.uid()
        AND circle_members.role IN ('guide', 'council')
    )
);

-- Notification preferences
CREATE TABLE public.user_notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    email_new_questions BOOLEAN DEFAULT true,
    email_question_answered BOOLEAN DEFAULT true,
    email_new_content BOOLEAN DEFAULT true,
    email_meeting_reminders BOOLEAN DEFAULT true,
    email_application_status BOOLEAN DEFAULT true,
    email_payment_updates BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.user_notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own notification preferences"
ON public.user_notification_preferences FOR ALL
TO authenticated
USING (auth.uid() = user_id);

-- Update circles table to support better management
ALTER TABLE public.circles
ADD COLUMN IF NOT EXISTS visibility TEXT DEFAULT 'public' CHECK (visibility IN ('public', 'private', 'unlisted')),
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS requires_approval BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Update existing circles RLS policies
DROP POLICY IF EXISTS "Admins can manage circles" ON public.circles;
DROP POLICY IF EXISTS "Anyone can view circles" ON public.circles;

CREATE POLICY "Anyone can view active public circles"
ON public.circles FOR SELECT
USING (is_active = true AND (visibility = 'public' OR auth.uid() IS NOT NULL));

CREATE POLICY "Guides can create circles"
ON public.circles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = guide_id AND public.is_guide(auth.uid()));

CREATE POLICY "Guides can update their own circles"
ON public.circles FOR UPDATE
TO authenticated
USING (auth.uid() = guide_id);

CREATE POLICY "Admins can manage all circles"
ON public.circles FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Update trigger for circles
CREATE OR REPLACE FUNCTION update_circles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_circles_updated_at_trigger
BEFORE UPDATE ON public.circles
FOR EACH ROW
EXECUTE FUNCTION update_circles_updated_at();

-- Triggers for other tables
CREATE TRIGGER update_circle_questions_updated_at
BEFORE UPDATE ON public.circle_questions
FOR EACH ROW
EXECUTE FUNCTION update_circles_updated_at();

CREATE TRIGGER update_circle_meetings_updated_at
BEFORE UPDATE ON public.circle_meetings
FOR EACH ROW
EXECUTE FUNCTION update_circles_updated_at();

CREATE TRIGGER update_circle_learning_materials_updated_at
BEFORE UPDATE ON public.circle_learning_materials
FOR EACH ROW
EXECUTE FUNCTION update_circles_updated_at();

CREATE TRIGGER update_user_notification_preferences_updated_at
BEFORE UPDATE ON public.user_notification_preferences
FOR EACH ROW
EXECUTE FUNCTION update_circles_updated_at();