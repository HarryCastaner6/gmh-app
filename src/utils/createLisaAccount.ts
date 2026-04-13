import { supabase } from '@/integrations/supabase/client';

export const createLisaAccount = async () => {
  try {
    console.log('Creating Lisa Schermerhorn account...');
    
    const response = await supabase.functions.invoke('create-admin-user', {
      body: {
        email: 'lisa@lisaschermerhorncoaching.com',
        password: 'LisaFounder2024!',
        fullName: 'Lisa Schermerhorn',
        is_admin: false
      }
    });

    if (response.error) {
      console.error('Error creating Lisa account:', response.error);
      return { error: response.error };
    }

    console.log('Lisa account created successfully:', response.data);

    // Now update her profile to be a founding member mentor
    const { data: profileUpdate, error: profileError } = await supabase
      .from('profiles')
      .update({
        account_type: 'mentor',
        is_mentor: true,
        mentor_verification_status: 'approved',
        is_founding_member: true,
        membership_type: 'founding',
        job_title: 'Transformational Leader, Author & Quantum Healing Expert',
        company: 'Lisa Schermerhorn Coaching',
        linkedin_url: 'https://www.linkedin.com/in/lisaschermerhorn',
        bio: 'Lisa Schermerhorn is a transformational leader, bestselling author of In Every Belief is a Lie, and expert in human behavior, the unconscious mind, and quantum healing. With over 20 years of experience, she integrates energy medicine, hypnotherapy, and NLP to help people release inherited beliefs and create profound healing. Lisa is a certified hypnotherapist, NLP Master Practitioner, Energy Medicine Practitioner, and trained "Why Coach," empowering individuals to live with greater intention and purpose. She is an award-winning speaker, featured at Harvard and Columbia, and is set to appear in Joe Vitale\'s 2025 film Zero Limits.',
        city: 'Boston',
        state: 'Massachusetts',
        country: 'United States',
        availability_status: 'available',
        avatar_url: '/lovable-uploads/lisa-schermerhorn-new.jpg',
        verified_at: new Date().toISOString()
      })
      .eq('email', 'lisa@lisaschermerhorncoaching.com');

    if (profileError) {
      console.error('Error updating Lisa profile:', profileError);
      return { error: profileError };
    }

    // Create her mentor verification request
    const { data: verificationData, error: verificationError } = await supabase
      .from('mentor_verification_requests')
      .upsert({
        user_id: response.data.user_id,
        full_name: 'Lisa Schermerhorn',
        email: 'lisa@lisaschermerhorncoaching.com',
        linkedin_url: 'https://www.linkedin.com/in/lisaschermerhorn',
        company: 'Lisa Schermerhorn Coaching',
        job_title: 'Transformational Leader, Author & Quantum Healing Expert',
        expertise_areas: ['Leadership Development', 'Career Growth', 'Entrepreneurship', 'Public Speaking', 'Innovation', 'Strategic Thinking', 'Personal Branding', 'Human Behavior', 'Energy Medicine', 'Problem Solving'],
        bio: 'Lisa Schermerhorn is a transformational leader, bestselling author of In Every Belief is a Lie, and expert in human behavior, the unconscious mind, and quantum healing. With over 20 years of experience, she integrates energy medicine, hypnotherapy, and NLP to help people release inherited beliefs and create profound healing.',
        why_mentor: 'I want to share my 20+ years of experience in transformation and healing, helping others break free from limiting beliefs and create profound positive change in their lives. As a founding member of Get Myself Help, I\'m committed to establishing a new standard of mentorship that integrates traditional coaching with quantum healing approaches.',
        years_of_experience: 20,
        availability: 'Available for 2-3 mentoring sessions per week, flexible scheduling',
        mentorship_approach: 'I use an integrated approach combining energy medicine, hypnotherapy, NLP, and traditional coaching to help mentees release inherited beliefs and create lasting transformation. My methodology focuses on addressing both conscious and unconscious patterns.',
        certifications: 'Certified Hypnotherapist, NLP Master Practitioner, Energy Medicine Practitioner, Trained "Why Coach"',
        achievements: 'Bestselling author of "In Every Belief is a Lie", Award-winning speaker featured at Harvard and Columbia, Appearing in Joe Vitale\'s 2025 film Zero Limits',
        status: 'approved',
        submitted_at: new Date().toISOString(),
        reviewed_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (verificationError) {
      console.error('Error creating verification request:', verificationError);
      return { error: verificationError };
    }

    console.log('Lisa account setup completed successfully');
    return { success: true, data: response.data };

  } catch (error) {
    console.error('Unexpected error creating Lisa account:', error);
    return { error };
  }
};