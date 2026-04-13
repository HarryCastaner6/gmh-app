import { supabase } from '@/integrations/supabase/client';

export const testFounderSignupFlow = async () => {
  console.log('🧪 Starting founder signup flow test...');
  
  try {
    // Step 1: Create test founder account (simulating form submission)
    const testEmail = `test.founder.${Date.now()}@getmyselfhelp.com`;
    const testPassword = 'TestPassword123!';
    
    console.log('📝 Creating test founder account...');
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: 'Test Founder Johnson',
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
    
    console.log('✅ Auth user created:', authData.user.id);
    
    // Ensure the test user can pass RLS by confirming email and signing in
    console.log('🔐 Confirming email for test account...');
    const { data: confirmData, error: confirmError } = await supabase.rpc('confirm_user_email', { user_email: testEmail });
    if (confirmError) {
      console.warn('Email confirm RPC failed (might already be confirmed):', confirmError.message);
    } else {
      console.log('✅ Email confirmed (or already confirmed):', confirmData);
    }

    console.log('🔑 Signing in test founder to obtain session...');
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    });
    if (signInError) throw signInError;
    console.log('✅ Signed in. Session user:', signInData.user?.id);
    
    // Step 2: Update profile to mark as founder
    console.log('👑 Marking user as founding member...');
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
    console.log('✅ Profile updated with founder status');
    
    // Step 3: Create mentor verification record
    console.log('📋 Creating mentor verification record...');
    const { error: verificationError } = await supabase
      .from('mentor_verification_requests')
      .insert({
        user_id: authData.user.id,
        full_name: 'Test Founder Johnson',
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
    console.log('✅ Mentor verification record created');
    
    // Step 4: Verify data is retrievable
    console.log('🔍 Verifying founder appears in database...');
    const { data: verifyData, error: verifyError } = await supabase
      .from('profiles')
      .select('id, full_name, is_founding_member, membership_type')
      .eq('id', authData.user.id)
      .single();
    
    if (verifyError) throw verifyError;
    console.log('✅ Founder verification:', verifyData);
    
    return { 
      success: true, 
      userId: authData.user.id, 
      email: testEmail,
      message: 'Test founder created successfully! Check the Founding Members page to see if they appear.'
    };
    
  } catch (error: any) {
    console.error('❌ Error in founder signup flow:', error);
    return { success: false, error: error.message };
  }
};

export const cleanupTestFounder = async (email: string) => {
  console.log('🧹 Cleaning up test founder...');
  
  try {
    // Find the test user
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', email)
      .maybeSingle();
    
    if (profileError || !profileData) {
      console.log('Test founder not found or already deleted');
      return { success: true };
    }
    
    const userId = profileData.id;
    console.log('🗑️ Deleting test founder:', userId);
    
    // Delete mentor verification request
    await supabase
      .from('mentor_verification_requests')
      .delete()
      .eq('user_id', userId);
    
    // Delete profile (cascade should handle auth user)
    await supabase
      .from('profiles')
      .delete()
      .eq('id', userId);
    
    console.log('✅ Test founder cleaned up successfully');
    return { success: true };
    
  } catch (error: any) {
    console.error('❌ Error cleaning up test founder:', error);
    return { success: false, error: error.message };
  }
};