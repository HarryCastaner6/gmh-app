-- Trigger: Notify mentor when they receive a new message
CREATE OR REPLACE FUNCTION public.notify_mentor_new_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_sender_name TEXT;
  v_subject_preview TEXT;
BEGIN
  -- Only notify on root messages (not replies) or replies where sender is not the mentor
  IF NEW.sender_id = NEW.mentor_id THEN
    RETURN NEW;
  END IF;

  -- Get sender name
  SELECT COALESCE(full_name, email, 'Someone') INTO v_sender_name
  FROM public.profiles WHERE id = NEW.sender_id;

  -- Truncate subject
  v_subject_preview := LEFT(NEW.subject, 60);

  -- For root messages, notify the mentor
  IF NEW.reply_to_id IS NULL THEN
    INSERT INTO public.user_notifications (user_id, type, title, message, data)
    VALUES (
      NEW.mentor_id,
      'new_message',
      'New message from ' || v_sender_name,
      v_subject_preview || ': ' || LEFT(NEW.message, 100),
      jsonb_build_object(
        'message_id', NEW.id,
        'sender_id', NEW.sender_id,
        'sender_name', v_sender_name,
        'link', '/messages'
      )
    );
  ELSE
    -- For replies, notify the other party
    DECLARE
      v_root_sender_id UUID;
      v_root_mentor_id UUID;
      v_notify_user_id UUID;
    BEGIN
      SELECT sender_id, mentor_id INTO v_root_sender_id, v_root_mentor_id
      FROM public.mentor_contact_messages WHERE id = NEW.reply_to_id;

      -- Notify the person who didn't send the reply
      IF NEW.sender_id = v_root_mentor_id THEN
        v_notify_user_id := v_root_sender_id;
      ELSE
        v_notify_user_id := v_root_mentor_id;
      END IF;

      INSERT INTO public.user_notifications (user_id, type, title, message, data)
      VALUES (
        v_notify_user_id,
        'message_reply',
        'Reply from ' || v_sender_name,
        LEFT(NEW.message, 120),
        jsonb_build_object(
          'message_id', NEW.id,
          'reply_to_id', NEW.reply_to_id,
          'sender_id', NEW.sender_id,
          'sender_name', v_sender_name,
          'link', '/messages'
        )
      );
    END;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_new_contact_message
  AFTER INSERT ON public.mentor_contact_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_mentor_new_message();

-- Trigger: Notify on booking status changes
CREATE OR REPLACE FUNCTION public.notify_booking_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_other_user_id UUID;
  v_actor_name TEXT;
  v_notif_title TEXT;
  v_notif_message TEXT;
  v_notif_type TEXT;
  v_scheduled_text TEXT;
BEGIN
  -- Get the actor's name (person who made the change)
  SELECT COALESCE(full_name, email, 'Someone') INTO v_actor_name
  FROM public.profiles WHERE id = auth.uid();

  v_scheduled_text := to_char(NEW.scheduled_at AT TIME ZONE 'UTC', 'Mon DD, YYYY at HH12:MI AM');

  -- On INSERT (new booking created)
  IF TG_OP = 'INSERT' THEN
    -- Notify the mentor if the mentee booked
    IF auth.uid() = NEW.mentee_id THEN
      v_other_user_id := NEW.mentor_id;
    ELSE
      v_other_user_id := NEW.mentee_id;
    END IF;

    INSERT INTO public.user_notifications (user_id, type, title, message, data)
    VALUES (
      v_other_user_id,
      'new_booking',
      'New session booked',
      v_actor_name || ' scheduled a ' || COALESCE(REPLACE(NEW.session_type, '_', ' '), 'session') || ' for ' || v_scheduled_text,
      jsonb_build_object(
        'booking_id', NEW.id,
        'scheduled_at', NEW.scheduled_at,
        'session_type', NEW.session_type,
        'link', '/bookings'
      )
    );
    RETURN NEW;
  END IF;

  -- On UPDATE (status change)
  IF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    -- Notify the other party
    IF auth.uid() = NEW.mentor_id THEN
      v_other_user_id := NEW.mentee_id;
    ELSE
      v_other_user_id := NEW.mentor_id;
    END IF;

    IF NEW.status = 'cancelled' THEN
      v_notif_type := 'booking_cancelled';
      v_notif_title := 'Session cancelled';
      v_notif_message := v_actor_name || ' cancelled the session scheduled for ' || v_scheduled_text;
    ELSIF NEW.status = 'completed' THEN
      v_notif_type := 'booking_completed';
      v_notif_title := 'Session completed';
      v_notif_message := 'Your session with ' || v_actor_name || ' on ' || v_scheduled_text || ' was marked as completed';
    ELSE
      v_notif_type := 'booking_updated';
      v_notif_title := 'Session updated';
      v_notif_message := v_actor_name || ' updated the session scheduled for ' || v_scheduled_text;
    END IF;

    INSERT INTO public.user_notifications (user_id, type, title, message, data)
    VALUES (
      v_other_user_id,
      v_notif_type,
      v_notif_title,
      v_notif_message,
      jsonb_build_object(
        'booking_id', NEW.id,
        'scheduled_at', NEW.scheduled_at,
        'new_status', NEW.status,
        'link', '/bookings'
      )
    );
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_booking_change
  AFTER INSERT OR UPDATE ON public.mentorship_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_booking_status_change();