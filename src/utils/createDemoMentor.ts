import { supabase } from '@/integrations/supabase/client';

export interface DemoMentorData {
  id: string;
  full_name: string;
  email: string;
  bio: string;
  avatar_url: string;
  mentor_rating: number;
  total_mentees: number;
  verified_at: string;
  mentor_verification_status: string;
  is_mentor: boolean;
  created_at: string;
  is_founding_member: boolean;
  availability_status: string;
  verification_data: {
    expertise_areas: string[];
    company: string;
    job_title: string;
    years_of_experience: number;
    mentorship_approach: string;
    availability: string;
    linkedin_url: string;
    instagram_url: string;
    youtube_url: string;
    facebook_url: string;
    why_mentor: string;
    achievements: string;
    certifications: string;
    intention_statement: string;
    who_i_work_with: string;
    what_to_expect: string;
    framework_title: string;
    framework_description: string;
    framework_pillars: Array<{ title: string; description: string; image: string }>;
    services: Array<{ title: string; description: string }>;
    banner_image: string;
    testimonials: Array<{
      name: string;
      role: string;
      photo: string;
      text: string;
      rating: number;
    }>;
  };
}

export const DEMO_MENTOR_DATA: DemoMentorData = {
  id: 'demo-showcase-mentor',
  full_name: 'Sarah Chen',
  email: 'sarah.chen@example.com',
  bio: `Award-winning technology executive with 15+ years of experience scaling startups from seed to IPO. Former VP of Engineering at three successful tech companies, including two unicorn startups.

I'm passionate about helping the next generation of tech leaders navigate their careers, build exceptional teams, and create products that make a meaningful impact. My approach combines strategic thinking with hands-on experience to help mentees achieve breakthrough results.

When I'm not mentoring, I'm an angel investor, keynote speaker, and advocate for diversity in tech. I believe that great mentorship can be the catalyst that transforms potential into extraordinary success.`,
  avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80',
  mentor_rating: 4.9,
  total_mentees: 127,
  verified_at: '2024-01-15T00:00:00Z',
  mentor_verification_status: 'approved',
  is_mentor: true,
  created_at: '2024-01-15T00:00:00Z',
  is_founding_member: true,
  availability_status: 'available',
  verification_data: {
    expertise_areas: [
      'Leadership & Management',
      'Startup Strategy',
      'Product Development',
      'Engineering Excellence',
      'Team Building',
      'Fundraising',
      'Career Growth',
      'Public Speaking'
    ],
    company: 'TechVenture Partners',
    job_title: 'Managing Partner & Former VP of Engineering',
    years_of_experience: 15,
    intention_statement: 'I help ambitious leaders unlock their full potential and build extraordinary careers.',
    who_i_work_with: 'Tech executives, startup founders, and emerging leaders who want to accelerate their growth, navigate complex challenges, and make a lasting impact in their organizations.',
    what_to_expect: 'A strategic, results-oriented mentorship experience that combines deep industry expertise with personalized coaching. Together, we\'ll create actionable roadmaps, tackle your biggest challenges, and unlock breakthrough results.',
    framework_title: 'Leadership Excellence',
    framework_description: 'My signature approach combines strategic thinking, emotional intelligence, and practical execution to help leaders achieve extraordinary results. Built on 15+ years of scaling tech companies and mentoring hundreds of professionals.',
    framework_pillars: [
      {
        title: 'Vision',
        description: 'Define your north star. We clarify your goals, values, and the impact you want to create.',
        image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&q=80'
      },
      {
        title: 'Strategy',
        description: 'Build your roadmap. We create actionable plans with clear milestones and accountability.',
        image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=80'
      },
      {
        title: 'Execution',
        description: 'Make it happen. We develop the habits, skills, and mindset for sustained success.',
        image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&q=80'
      }
    ],
    services: [
      {
        title: '1:1 Executive Mentorship',
        description: 'Personalized guidance for senior leaders navigating complex challenges and career transitions.'
      },
      {
        title: 'Leadership Accelerator Program',
        description: 'Structured 12-week program combining coaching, frameworks, and peer learning.'
      },
      {
        title: 'Team Workshops',
        description: 'Interactive sessions for organizations looking to level up their leadership culture.'
      }
    ],
    banner_image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&q=80',
    testimonials: [
      {
        name: 'Michael Torres',
        role: 'CEO, Venture Labs',
        photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&q=80',
        text: 'Sarah\'s mentorship was transformational. She helped me navigate a critical transition from VP to CEO with clarity and confidence. Her frameworks are practical and her insights are invaluable.',
        rating: 5
      },
      {
        name: 'Emily Rodriguez',
        role: 'CTO, HealthTech Startup',
        photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&q=80',
        text: 'Working with Sarah accelerated my career by years. Her strategic approach to leadership development gave me the tools to build and scale a world-class engineering team.',
        rating: 5
      },
      {
        name: 'David Kim',
        role: 'VP Engineering, Fortune 500',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80',
        text: 'Sarah\'s combination of technical depth and leadership wisdom is rare. She doesn\'t just give advice—she helps you develop the thinking frameworks to solve any challenge.',
        rating: 5
      }
    ],
    mentorship_approach: `My mentorship philosophy centers on empowerment through practical guidance. I believe every mentee has unique strengths that, when properly channeled, can lead to extraordinary outcomes.

**My Approach:**
• **Discovery First**: We start by understanding your goals, challenges, and natural strengths
• **Strategic Planning**: Together we create actionable roadmaps with clear milestones
• **Real-World Application**: I share battle-tested strategies from my experience scaling companies
• **Accountability & Support**: Regular check-ins ensure you stay on track while feeling supported
• **Network Access**: Introductions to key people in my network when relevant

I'm direct but supportive, data-driven but empathetic. My goal is to accelerate your growth while helping you develop the critical thinking skills to navigate future challenges independently.`,
    availability: 'Available for 2-3 new mentees per quarter',
    linkedin_url: 'https://linkedin.com/in/sarahchen-tech',
    instagram_url: 'https://instagram.com/sarahchen.leadership',
    youtube_url: 'https://youtube.com/@sarahchen-leadership',
    facebook_url: 'https://facebook.com/sarahchen.mentor',
    why_mentor: `Mentorship changed my life. Early in my career, a senior engineering leader took me under their wing and showed me what was possible. That relationship didn't just advance my career—it shaped who I became as a leader.

Now, having successfully navigated the journey from individual contributor to executive, from startup employee to company builder, I want to pay it forward. There's nothing more rewarding than watching someone unlock their potential and achieve goals they once thought impossible.

The tech industry can be challenging to navigate, especially for underrepresented groups. Through mentorship, I can help level the playing field and create opportunities for the next generation of leaders.`,
    achievements: `• Led engineering teams that built products serving 50M+ users
• Successfully scaled 3 startups from Series A to exit (2 IPOs, 1 acquisition)
• Raised over $200M in funding across multiple companies
• Recognized as "Top 40 Under 40" by TechCrunch (2023)
• Keynote speaker at major conferences including TechCrunch Disrupt, Web Summit
• Angel investor in 25+ startups, with 8 successful exits
• Mentor to 100+ professionals, with 85% receiving promotions within 18 months
• Author of "The Engineering Leader's Handbook" (bestseller on Amazon)`,
    certifications: `• MBA in Technology Management - Stanford Graduate School of Business
• Certified Executive Coach (ICF-ACC) - International Coach Federation
• Lean Six Sigma Black Belt - ASQ
• Board Member Certification - NACD (National Association of Corporate Directors)`
  }
};

// Function to create the demo mentor in the database (for testing)
export async function createDemoMentor() {
  try {
    // First check if demo mentor already exists
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', DEMO_MENTOR_DATA.id)
      .maybeSingle();

    if (existing) {
      console.log('Demo mentor already exists');
      return;
    }

    // Create the profile
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: DEMO_MENTOR_DATA.id,
        full_name: DEMO_MENTOR_DATA.full_name,
        email: DEMO_MENTOR_DATA.email,
        bio: DEMO_MENTOR_DATA.bio,
        avatar_url: DEMO_MENTOR_DATA.avatar_url,
        mentor_rating: DEMO_MENTOR_DATA.mentor_rating,
        total_mentees: DEMO_MENTOR_DATA.total_mentees,
        verified_at: DEMO_MENTOR_DATA.verified_at,
        mentor_verification_status: DEMO_MENTOR_DATA.mentor_verification_status,
        is_mentor: DEMO_MENTOR_DATA.is_mentor,
        created_at: DEMO_MENTOR_DATA.created_at,
        is_founding_member: DEMO_MENTOR_DATA.is_founding_member,
        availability_status: DEMO_MENTOR_DATA.availability_status,
        account_type: 'mentor'
      });

    if (profileError) throw profileError;

    // Create the verification data
    const { error: verificationError } = await supabase
      .from('mentor_verification_requests')
      .insert({
        user_id: DEMO_MENTOR_DATA.id,
        full_name: DEMO_MENTOR_DATA.full_name,
        email: DEMO_MENTOR_DATA.email,
        bio: DEMO_MENTOR_DATA.bio,
        expertise_areas: DEMO_MENTOR_DATA.verification_data.expertise_areas,
        company: DEMO_MENTOR_DATA.verification_data.company,
        job_title: DEMO_MENTOR_DATA.verification_data.job_title,
        years_of_experience: DEMO_MENTOR_DATA.verification_data.years_of_experience,
        mentorship_approach: DEMO_MENTOR_DATA.verification_data.mentorship_approach,
        availability: DEMO_MENTOR_DATA.verification_data.availability,
        linkedin_url: DEMO_MENTOR_DATA.verification_data.linkedin_url,
        why_mentor: DEMO_MENTOR_DATA.verification_data.why_mentor,
        achievements: DEMO_MENTOR_DATA.verification_data.achievements,
        certifications: DEMO_MENTOR_DATA.verification_data.certifications,
        status: 'approved'
      });

    if (verificationError) throw verificationError;

    console.log('Demo mentor created successfully');
  } catch (error) {
    console.error('Error creating demo mentor:', error);
  }
}

// Helper function to get the demo mentor data for client-side display
export function getDemoMentorData(): DemoMentorData {
  return DEMO_MENTOR_DATA;
}
