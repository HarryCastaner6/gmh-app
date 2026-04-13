-- Upsert Lisa Schermerhorn into profiles and verification tables to appear on Founding Members and Browse
DO $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Try to find existing profile by email
  SELECT id INTO v_user_id FROM public.profiles WHERE email = 'lisa@lisaschermerhorncoaching.com' LIMIT 1;
  
  IF v_user_id IS NULL THEN
    v_user_id := gen_random_uuid();
    INSERT INTO public.profiles (
      id, full_name, email, account_type, is_mentor, mentor_verification_status,
      is_founding_member, membership_type, job_title, company, linkedin_url, bio,
      city, state, country, language, availability_status, avatar_url, verified_at,
      created_at, updated_at
    ) VALUES (
      v_user_id,
      'Lisa Schermerhorn',
      'lisa@lisaschermerhorncoaching.com',
      'mentor',
      true,
      'approved',
      true,
      'founding',
      'Transformational Leader, Author & Quantum Healing Expert',
      'Lisa Schermerhorn Coaching',
      'https://www.linkedin.com/in/lisaschermerhorn',
      'Lisa Schermerhorn is a transformational leader, bestselling author of In Every Belief is a Lie, and expert in human behavior, the unconscious mind, and quantum healing. With over 20 years of experience, she integrates energy medicine, hypnotherapy, and NLP to help people release inherited beliefs and create profound healing. Lisa is a certified hypnotherapist, NLP Master Practitioner, Energy Medicine Practitioner, and trained "Why Coach," empowering individuals to live with greater intention and purpose. She is an award-winning speaker, featured at Harvard and Columbia, and is set to appear in Joe Vitale''s 2025 film Zero Limits.',
      'Boston',
      'Massachusetts',
      'United States',
      'english',
      'available',
      '/lovable-uploads/lisa-schermerhorn-new.jpg',
      now(),
      now(),
      now()
    );
  ELSE
    UPDATE public.profiles
    SET 
      full_name = 'Lisa Schermerhorn',
      account_type = 'mentor',
      is_mentor = true,
      mentor_verification_status = 'approved',
      is_founding_member = true,
      membership_type = 'founding',
      job_title = 'Transformational Leader, Author & Quantum Healing Expert',
      company = 'Lisa Schermerhorn Coaching',
      linkedin_url = 'https://www.linkedin.com/in/lisaschermerhorn',
      bio = 'Lisa Schermerhorn is a transformational leader, bestselling author of In Every Belief is a Lie, and expert in human behavior, the unconscious mind, and quantum healing. With over 20 years of experience, she integrates energy medicine, hypnotherapy, and NLP to help people release inherited beliefs and create profound healing. Lisa is a certified hypnotherapist, NLP Master Practitioner, Energy Medicine Practitioner, and trained "Why Coach," empowering individuals to live with greater intention and purpose. She is an award-winning speaker, featured at Harvard and Columbia, and is set to appear in Joe Vitale''s 2025 film Zero Limits.',
      city = 'Boston',
      state = 'Massachusetts',
      country = 'United States',
      language = 'english',
      availability_status = 'available',
      avatar_url = '/lovable-uploads/lisa-schermerhorn-new.jpg',
      verified_at = COALESCE(verified_at, now()),
      updated_at = now()
    WHERE id = v_user_id;
  END IF;

  -- Ensure mentor verification request exists and is approved
  IF NOT EXISTS (
    SELECT 1 FROM public.mentor_verification_requests 
    WHERE user_id = v_user_id AND status = 'approved'
  ) THEN
    INSERT INTO public.mentor_verification_requests (
      id, user_id, full_name, email, linkedin_url, company, job_title,
      expertise_areas, bio, why_mentor, years_of_experience, availability,
      mentorship_approach, certifications, achievements, status,
      submitted_at, reviewed_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), v_user_id, 'Lisa Schermerhorn', 'lisa@lisaschermerhorncoaching.com',
      'https://www.linkedin.com/in/lisaschermerhorn', 'Lisa Schermerhorn Coaching',
      'Transformational Leader, Author & Quantum Healing Expert',
      ARRAY['Leadership Development','Career Growth','Entrepreneurship','Public Speaking','Innovation','Strategic Thinking','Personal Branding','Human Behavior','Energy Medicine','Problem Solving'],
      'Lisa Schermerhorn is a transformational leader, bestselling author of In Every Belief is a Lie, and expert in human behavior, the unconscious mind, and quantum healing. With over 20 years of experience, she integrates energy medicine, hypnotherapy, and NLP to help people release inherited beliefs and create profound healing.',
      'Support clients in breaking free from limiting beliefs using integrated coaching and quantum healing modalities.',
      20,
      'Available for 2-3 mentoring sessions per week, flexible scheduling',
      'Integrated approach combining energy medicine, hypnotherapy, NLP, and traditional coaching.',
      'Certified Hypnotherapist, NLP Master Practitioner, Energy Medicine Practitioner, Trained "Why Coach"',
      'Bestselling author; Award-winning speaker at Harvard and Columbia; Appearing in Joe Vitale''s 2025 film Zero Limits',
      'approved',
      now(), now(), now(), now()
    );
  END IF;

  -- Mark as alpha approved founding member for completeness (does not affect public visibility)
  INSERT INTO public.alpha_approvals (email, full_name, approval_type, status, approved_at, created_at, updated_at)
  VALUES ('lisa@lisaschermerhorncoaching.com','Lisa Schermerhorn','founding_member','approved', now(), now(), now())
  ON CONFLICT (email) DO UPDATE SET status='approved', approved_at = now(), updated_at = now();
END $$;