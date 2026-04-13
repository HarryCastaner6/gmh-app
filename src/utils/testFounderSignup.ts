import { supabase } from '@/integrations/supabase/client';

export const createTestFounder = async () => {
  try {
    // Simulate the same process as the FounderSignup form
    const testEmail = 'test.founder@getmyselfhelp.com';
    const testPassword = 'TestPassword123!';
    
    // 1. Create account with Supabase Auth (same as form)
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: testEmail,
    password: testPassword,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
      data: {
        full_name: 'Test Founder',
        phone: '+1-555-0123',
        country: 'United States',
        city: 'San Francisco',
          account_type: 'mentor',
          is_mentor: true,
        }
      }
    });
    
    if (authError) throw authError;
    if (!authData.user) throw new Error('No user created');
    
    // 2. Update profile to mark as founder (same as form)
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        is_founding_member: true,
        membership_type: 'founder',
        mentor_verification_status: 'approved',
        is_mentor: true,
        verified_at: new Date().toISOString()
      })
      .eq('id', authData.user.id);
      
    if (profileError) throw profileError;
    
    // 3. Create mentor verification record (same as form)
    const { error: verificationError } = await supabase
      .from('mentor_verification_requests')
      .insert({
        user_id: authData.user.id,
        full_name: 'Test Founder',
        email: testEmail,
        bio: 'This is a test founder profile created to verify that the founder signup system is working correctly. I am passionate about mentorship and building communities.',
        job_title: 'Senior Software Engineer',
        company: 'Test Company Inc.',
        years_of_experience: 8,
        expertise_areas: ['Software Engineering', 'Leadership & Management', 'Team Building'],
        linkedin_url: 'https://linkedin.com/in/testfounder',
        why_mentor: 'I want to mentor because I believe in giving back to the community and helping others grow in their careers.',
        mentorship_approach: 'I take a collaborative and supportive approach to mentorship, focusing on practical guidance and career development.',
        achievements: 'Led multiple engineering teams, Built successful products, Mentored 20+ junior developers',
        certifications: 'AWS Certified Solutions Architect',
        availability: 'Weekends and evenings, flexible schedule',
        status: 'approved',
        reviewed_at: new Date().toISOString(),
        reviewed_by: authData.user.id
      });
      
    if (verificationError) throw verificationError;
    
    return { success: true, userId: authData.user.id };
    
  } catch (error: any) {
    console.error('Error creating test founder:', error);
    return { success: false, error: error.message };
  }
};

export const deleteTestFounder = async () => {
  try {
    // Find the test user
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', 'test.founder@getmyselfhelp.com')
      .eq('full_name', 'Test Founder')
      .single();
    
    if (profileError || !profileData) {
      console.log('Test founder not found or already deleted');
      return { success: true };
    }
    
    const userId = profileData.id;
    
    // Delete mentor verification request
    await supabase
      .from('mentor_verification_requests')
      .delete()
      .eq('user_id', userId);
    
    // Delete profile (this will be handled by the cascade)
    await supabase
      .from('profiles')
      .delete()
      .eq('id', userId);
    
    // Delete auth user
    const { error: deleteError } = await supabase.auth.admin.deleteUser(userId);
    if (deleteError) {
      console.warn('Could not delete auth user (requires admin privileges):', deleteError.message);
    }
    
    return { success: true };
    
  } catch (error: any) {
    console.error('Error deleting test founder:', error);
    return { success: false, error: error.message };
  }
};