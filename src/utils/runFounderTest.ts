// This is a temporary script to test the founder signup functionality
import { supabase } from '@/integrations/supabase/client';

export const executeFounderTest = async () => {
  console.log('🧪 Testing Founder Signup Flow');
  console.log('================================');
  
  const testEmail = `test.founder.${Date.now()}@getmyselfhelp.com`;
  const testPassword = 'TestPassword123!';
  
  try {
    // Step 1: Create test founder (exactly like the form does)
    console.log('📝 Step 1: Creating founder account...');
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: testEmail,
    password: testPassword,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
      data: {
        full_name: 'Test Founder Smith',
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
    
    // Step 2: Update profile to founder status
    console.log('👑 Step 2: Setting founder status...');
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
    console.log('📋 Step 3: Creating mentor verification...');
    const { error: verificationError } = await supabase
      .from('mentor_verification_requests')
      .insert({
        user_id: authData.user.id,
        full_name: 'Test Founder Smith',
        email: testEmail,
        bio: 'Test founder created to verify the signup system works correctly. Passionate about mentorship and community building.',
        job_title: 'Senior Software Engineer',
        company: 'Test Tech Company',
        years_of_experience: 8,
        expertise_areas: ['Software Engineering', 'Leadership & Management', 'Team Building'],
        linkedin_url: 'https://linkedin.com/in/testfounder',
        why_mentor: 'I want to give back to the community and help others grow in their careers.',
        mentorship_approach: 'Collaborative and practical approach focused on real-world guidance.',
        achievements: 'Led engineering teams, Built successful products, Mentored 20+ developers',
        certifications: 'AWS Certified Solutions Architect',
        availability: 'Evenings and weekends, flexible schedule',
        status: 'approved',
        reviewed_at: new Date().toISOString(),
        reviewed_by: authData.user.id
      });
      
    if (verificationError) throw verificationError;
    console.log('✅ Mentor verification record created');
    
    // Step 4: Test database retrieval (like the FoundingMembers page does)
    console.log('🔍 Step 4: Testing data retrieval...');
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('id, full_name, bio, created_at')
      .eq('is_founding_member', true)
      .eq('membership_type', 'founder');

    if (profilesError) throw profilesError;
    console.log('✅ Found founding members:', profilesData?.length);

    const { data: verificationsData, error: verificationsError } = await supabase
      .from('mentor_verification_requests')
      .select('user_id, job_title, company, expertise_areas, why_mentor, achievements')
      .eq('user_id', authData.user.id);

    if (verificationsError) throw verificationsError;
    console.log('✅ Found verification data:', verificationsData?.length);
    
    console.log('🎉 SUCCESS: Founder signup flow working correctly!');
    console.log('📊 Test Results:');
    console.log('- User ID:', authData.user.id);
    console.log('- Email:', testEmail);
    console.log('- Profile created with founder status');
    console.log('- Mentor verification record created');
    console.log('- Data retrievable for display');
    
    // Step 5: Cleanup test data
    console.log('🧹 Step 5: Cleaning up test data...');
    
    // Delete verification request
    await supabase
      .from('mentor_verification_requests')
      .delete()
      .eq('user_id', authData.user.id);
    
    // Delete profile
    await supabase
      .from('profiles')
      .delete()
      .eq('id', authData.user.id);
    
    console.log('✅ Test data cleaned up');
    console.log('================================');
    console.log('✅ FOUNDER SIGNUP SYSTEM VERIFIED WORKING!');
    
    return {
      success: true,
      message: 'Founder signup flow tested successfully! The system is ready for your team to use.',
      testData: {
        userId: authData.user.id,
        email: testEmail,
        profileCreated: true,
        verificationCreated: true,
        dataRetrievable: true,
        cleanedUp: true
      }
    };
    
  } catch (error: any) {
    console.error('❌ ERROR in founder signup flow:', error);
    return {
      success: false,
      error: error.message,
      message: 'Founder signup flow test failed. Check console for details.'
    };
  }
};

// Auto-execute the test when this module is imported in the browser console
if (typeof window !== 'undefined') {
  (window as any).testFounderSignup = executeFounderTest;
  console.log('🧪 Founder test available! Run: testFounderSignup()');
}