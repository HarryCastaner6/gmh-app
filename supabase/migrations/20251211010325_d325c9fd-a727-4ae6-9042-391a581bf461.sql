-- Function to notify circle mentor(s) when a new member joins
CREATE OR REPLACE FUNCTION public.notify_mentor_new_member()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_circle RECORD;
  v_member_name TEXT;
BEGIN
  -- Only trigger on new active memberships
  IF NEW.payment_status = 'active' THEN
    -- Get circle details
    SELECT id, name, guide_id INTO v_circle
    FROM public.circles
    WHERE id = NEW.circle_id;
    
    -- Get member name
    SELECT COALESCE(full_name, email, 'A new member') INTO v_member_name
    FROM public.profiles
    WHERE id = NEW.user_id;
    
    -- Don't notify if the mentor is joining their own circle
    IF v_circle.guide_id IS NOT NULL AND v_circle.guide_id != NEW.user_id THEN
      INSERT INTO public.user_notifications (user_id, type, title, message, data)
      VALUES (
        v_circle.guide_id,
        'new_member_joined',
        'New member joined your circle',
        v_member_name || ' just joined ' || v_circle.name,
        jsonb_build_object(
          'circle_id', v_circle.id,
          'circle_name', v_circle.name,
          'member_id', NEW.user_id,
          'member_name', v_member_name,
          'link', '/circles/' || v_circle.id || '?tab=members'
        )
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for new member notifications
DROP TRIGGER IF EXISTS on_circle_member_joined ON public.circle_members;
CREATE TRIGGER on_circle_member_joined
  AFTER INSERT ON public.circle_members
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_mentor_new_member();

-- Function to notify mentor when a new question is asked
CREATE OR REPLACE FUNCTION public.notify_mentor_new_question()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_circle RECORD;
  v_asker_name TEXT;
  v_question_preview TEXT;
BEGIN
  -- Get circle details
  SELECT id, name, guide_id INTO v_circle
  FROM public.circles
  WHERE id = NEW.circle_id;
  
  -- Get asker name
  SELECT COALESCE(full_name, email, 'Someone') INTO v_asker_name
  FROM public.profiles
  WHERE id = NEW.user_id;
  
  -- Truncate question for preview
  v_question_preview := LEFT(NEW.question_text, 80);
  IF LENGTH(NEW.question_text) > 80 THEN
    v_question_preview := v_question_preview || '...';
  END IF;
  
  -- Don't notify if mentor asked the question
  IF v_circle.guide_id IS NOT NULL AND v_circle.guide_id != NEW.user_id THEN
    INSERT INTO public.user_notifications (user_id, type, title, message, data)
    VALUES (
      v_circle.guide_id,
      'new_ask_question',
      'New question in ' || v_circle.name,
      v_asker_name || ' asked: "' || v_question_preview || '"',
      jsonb_build_object(
        'circle_id', v_circle.id,
        'circle_name', v_circle.name,
        'question_id', NEW.id,
        'asker_id', NEW.user_id,
        'asker_name', v_asker_name,
        'link', '/circles/' || v_circle.id || '?tab=ask'
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for new question notifications
DROP TRIGGER IF EXISTS on_circle_question_asked ON public.circle_questions;
CREATE TRIGGER on_circle_question_asked
  AFTER INSERT ON public.circle_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_mentor_new_question();

-- Function to notify mentor when a new forum post is created
CREATE OR REPLACE FUNCTION public.notify_mentor_new_forum_post()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_circle RECORD;
  v_forum RECORD;
  v_author_name TEXT;
  v_title_preview TEXT;
BEGIN
  -- Get forum details to find circle
  SELECT df.id, df.title, cf.circle_id INTO v_forum
  FROM public.discussion_forums df
  LEFT JOIN public.circle_forums cf ON cf.forum_id = df.id
  WHERE df.id = NEW.forum_id;
  
  -- Only proceed if this is a circle forum
  IF v_forum.circle_id IS NOT NULL THEN
    -- Get circle details
    SELECT id, name, guide_id INTO v_circle
    FROM public.circles
    WHERE id = v_forum.circle_id;
    
    -- Get author name
    SELECT COALESCE(full_name, email, 'Someone') INTO v_author_name
    FROM public.profiles
    WHERE id = NEW.author_id;
    
    -- Truncate title for preview
    v_title_preview := LEFT(NEW.title, 60);
    IF LENGTH(NEW.title) > 60 THEN
      v_title_preview := v_title_preview || '...';
    END IF;
    
    -- Don't notify if mentor created the post
    IF v_circle.guide_id IS NOT NULL AND v_circle.guide_id != NEW.author_id THEN
      INSERT INTO public.user_notifications (user_id, type, title, message, data)
      VALUES (
        v_circle.guide_id,
        'new_forum_post',
        'New forum post in ' || v_circle.name,
        v_author_name || ' posted: "' || v_title_preview || '"',
        jsonb_build_object(
          'circle_id', v_circle.id,
          'circle_name', v_circle.name,
          'forum_id', NEW.forum_id,
          'post_id', NEW.id,
          'author_id', NEW.author_id,
          'author_name', v_author_name,
          'link', '/circles/' || v_circle.id || '?tab=forum'
        )
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for new forum post notifications
DROP TRIGGER IF EXISTS on_forum_post_created ON public.forum_posts;
CREATE TRIGGER on_forum_post_created
  AFTER INSERT ON public.forum_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_mentor_new_forum_post();