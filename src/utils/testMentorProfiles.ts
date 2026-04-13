import { supabase } from '@/integrations/supabase/client';

export const createTestMentorProfiles = async () => {
  console.log('🧪 Creating test mentor profiles...');
  const results = [];
  const timestamp = Date.now();
  
  const testMentors = [
    {
      email: `alice.smith.${timestamp}@gmail.com`,
      password: 'TestPassword123!',
      full_name: 'Alice Smith',
      phone: '+1-555-0111',
      country: 'United States',
      city: 'New York',
      bio: 'Experienced software engineer and team lead with a passion for mentoring junior developers. I have over 10 years of experience in full-stack development and have helped launch multiple successful products.',
      job_title: 'Senior Software Engineer',
      company: 'TechCorp Inc.',
      years_of_experience: 10,
      expertise_areas: ['Software Engineering', 'Team Leadership', 'Full-Stack Development', 'Career Guidance'],
      linkedin_url: 'https://linkedin.com/in/alicesmith',
      why_mentor: 'I believe in paying it forward. Early in my career, I had amazing mentors who helped shape my journey. Now I want to do the same for others who are starting their tech careers.',
      mentorship_approach: 'I take a hands-on, practical approach to mentoring. I focus on real-world problem solving, code reviews, and career planning. My goal is to help mentees build both technical skills and professional confidence.',
      achievements: 'Led development of 3 major product launches, Mentored 15+ junior developers, Speaker at 5 tech conferences, Built and scaled engineering teams from 2 to 20 people',
      certifications: 'AWS Solutions Architect, Google Cloud Professional, Scrum Master',
      availability: 'Weekends and evenings, 2-3 hours per week'
    },
    {
      email: `david.chen.${timestamp}@gmail.com`,
      password: 'TestPassword123!',
      full_name: 'David Chen',
      phone: '+1-555-0222',
      country: 'Canada',
      city: 'Toronto',
      bio: 'Product manager and entrepreneur with experience launching consumer and B2B products. I specialize in product strategy, user experience design, and go-to-market planning.',
      job_title: 'Product Manager',
      company: 'Innovation Labs',
      years_of_experience: 8,
      expertise_areas: ['Product Management', 'Entrepreneurship', 'UX Design', 'Go-to-Market Strategy'],
      linkedin_url: 'https://linkedin.com/in/davidchen',
      why_mentor: 'Product management can be a challenging field to break into. I want to help aspiring PMs understand the role, develop the right skills, and navigate their career growth.',
      mentorship_approach: 'I focus on practical exercises like product teardowns, case studies, and mock interviews. I also help mentees build a portfolio of product work and develop their strategic thinking.',
      achievements: 'Launched 5 products with $10M+ revenue, Founded 2 startups, Managed teams of 25+ people, Guest lecturer at 3 universities',
      certifications: 'Google Analytics Certified, Facebook Blueprint, Lean Six Sigma',
      availability: 'Flexible schedule, prefer video calls'
    },
    {
      email: `sarah.johnson.${timestamp}@gmail.com`,
      password: 'TestPassword123!',
      full_name: 'Sarah Johnson',
      phone: '+1-555-0333',
      country: 'United Kingdom',
      city: 'London',
      bio: 'Marketing executive and brand strategist with expertise in digital marketing, content strategy, and brand development. I have helped both startups and Fortune 500 companies build their brand presence.',
      job_title: 'Marketing Director',
      company: 'Global Marketing Solutions',
      years_of_experience: 12,
      expertise_areas: ['Digital Marketing', 'Brand Strategy', 'Content Marketing', 'Social Media'],
      linkedin_url: 'https://linkedin.com/in/sarahjohnson',
      why_mentor: 'Marketing is constantly evolving with new platforms and strategies. I enjoy helping marketers stay current and build campaigns that truly connect with audiences.',
      mentorship_approach: 'I use real case studies from my own experience and help mentees develop their own marketing campaigns. We focus on both strategy and execution, with regular feedback sessions.',
      achievements: 'Grew brand awareness by 300% for major clients, Managed $50M+ marketing budgets, Team of 40+ marketing professionals, Featured in Marketing Today magazine',
      certifications: 'Google Ads Certified, HubSpot Content Marketing, Facebook Marketing Professional',
      availability: 'Weekday evenings, GMT timezone'
    }
  ];
  
  for (const mentor of testMentors) {
    try {
      console.log(`📝 Creating mentor via admin function: ${mentor.full_name}`);

      const { data, error } = await supabase.functions.invoke('admin-create-mentor', {
        body: { ...mentor, test_mode: true },
      });

      if (error) {
        console.error(`Function error for ${mentor.full_name}:`, error);
        throw error;
      }

      console.log(`✅ Created mentor: ${mentor.full_name} (${data?.userId})`);
      results.push({
        success: true,
        name: mentor.full_name,
        userId: data?.userId,
        email: mentor.email,
        username: mentor.full_name.toLowerCase().replace(/ /g, '-'),
        profileUrl: `/mentor/${mentor.full_name.toLowerCase().replace(/ /g, '-')}`
      });

    } catch (error: any) {
      console.error(`❌ Failed to create mentor ${mentor.full_name}:`, error);
      results.push({
        success: false,
        name: mentor.full_name,
        error: error.message || 'Unknown error'
      });
    }
  }
  
  return results;
};

// Store the created emails for cleanup
let createdTestEmails: string[] = [];

export const cleanupTestMentors = async () => {
  console.log('🧹 Cleaning up test mentor profiles...');
  
  try {
    // Find all test mentors (those with gmail.com emails containing timestamps)
    const { data: testProfiles, error } = await supabase
      .from('profiles')
      .select('id, email')
      .or('email.like.%alice.smith.%@gmail.com,email.like.%david.chen.%@gmail.com,email.like.%sarah.johnson.%@gmail.com');
    
    if (error) {
      console.error('Error finding test profiles:', error);
      return;
    }
    
    for (const profile of testProfiles || []) {
      try {
        // Use admin edge function to fully delete (auth + profile + related)
        await supabase.functions.invoke('admin-delete-mentor', {
          body: { email: profile.email, test_mode: true },
        });
        console.log(`✅ Cleaned up: ${profile.email}`);
      } catch (error) {
        console.log(`⚠️ Error cleaning up ${profile.email}:`, error);
      }
    }
    
    console.log('✅ Cleanup complete');
  } catch (error) {
    console.error('❌ Cleanup error:', error);
  }
};

export const testMentorProfileViews = async () => {
  console.log('🔍 Testing mentor profile views...');
  
  const { data: mentors, error } = await supabase
    .from('profiles')
    .select(`
      id,
      full_name,
      email,
      bio,
      is_mentor,
      mentor_verification_status,
      mentor_verification_requests (
        job_title,
        company,
        expertise_areas,
        why_mentor
      )
    `)
    .eq('is_mentor', true)
    .eq('mentor_verification_status', 'approved');
  
  if (error) {
    console.error('❌ Error fetching mentors:', error);
    return { success: false, error: error.message };
  }
  
  console.log(`✅ Found ${mentors?.length || 0} approved mentors`);
  
  const mentorUrls = mentors?.map(mentor => ({
    name: mentor.full_name,
    username: mentor.full_name.toLowerCase().replace(/ /g, '-'),
    url: `/mentor/${mentor.full_name.toLowerCase().replace(/ /g, '-')}`,
    hasVerificationData: mentor.mentor_verification_requests?.length > 0
  })) || [];
  
  return {
    success: true,
    mentors: mentorUrls,
    message: `Found ${mentors?.length || 0} mentor profiles ready for testing`
  };
};