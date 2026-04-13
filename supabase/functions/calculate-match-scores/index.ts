import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UserProfile {
  personality?: Record<string, number>;
  communication?: { primary_style: string; secondary_style?: string };
  learning?: Record<string, number>;
  interests?: { industry?: string; interests: string[]; goals?: string };
  availability?: any;
  dei_preferences?: any;
}

interface MentorProfile {
  id: string;
  personality?: Record<string, number>;
  communication?: { primary_style: string; secondary_style?: string };
  learning?: Record<string, number>;
  expertise_areas?: string[];
  company?: string;
  job_title?: string;
  years_of_experience?: number;
}

interface AlgorithmConfig {
  personality_weight: number;
  communication_weight: number;
  learning_weight: number;
  expertise_weight: number;
  availability_weight: number;
  dei_weight: number;
  soft_skills_weight: number;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { user_id, algorithm_version = 'v2_enhanced' } = await req.json();

    if (!user_id) {
      return new Response(
        JSON.stringify({ error: 'User ID is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Calculating match scores for user ${user_id} with algorithm ${algorithm_version}`);

    // Get algorithm configuration
    const { data: algorithmConfig, error: configError } = await supabase
      .from('match_algorithm_configs')
      .select('*')
      .eq('version', algorithm_version)
      .single();

    if (configError || !algorithmConfig) {
      throw new Error(`Algorithm configuration not found: ${algorithm_version}`);
    }

    // Get user profile data
    const userProfile = await getUserProfile(supabase, user_id);
    
    // Get all active mentors
    const { data: mentors, error: mentorsError } = await supabase
      .from('profiles')
      .select('id')
      .eq('is_mentor', true)
      .eq('mentor_verification_status', 'approved')
      .neq('id', user_id); // Don't match user with themselves

    if (mentorsError) throw mentorsError;

    if (!mentors || mentors.length === 0) {
      console.log('No mentors found');
      return new Response(
        JSON.stringify({ message: 'No mentors available for matching' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const matchScores = [];

    // Calculate scores for each mentor
    for (const mentor of mentors) {
      const mentorProfile = await getMentorProfile(supabase, mentor.id);
      const score = calculateMatchScore(userProfile, mentorProfile, algorithmConfig);
      
      matchScores.push({
        user_id,
        mentor_id: mentor.id,
        overall_score: score.overall,
        personality_score: score.personality,
        communication_score: score.communication,
        learning_score: score.learning,
        expertise_score: score.expertise,
        availability_score: score.availability,
        dei_score: score.dei,
        soft_skills_score: score.soft_skills,
        algorithm_version,
        score_factors: score.factors
      });
    }

    // Clear existing scores for this user and algorithm version
    await supabase
      .from('mentor_match_scores')
      .delete()
      .eq('user_id', user_id)
      .eq('algorithm_version', algorithm_version);

    // Insert new scores in batches
    const batchSize = 100;
    for (let i = 0; i < matchScores.length; i += batchSize) {
      const batch = matchScores.slice(i, i + batchSize);
      const { error: insertError } = await supabase
        .from('mentor_match_scores')
        .insert(batch);

      if (insertError) {
        console.error('Error inserting batch:', insertError);
        throw insertError;
      }
    }

    console.log(`Successfully calculated ${matchScores.length} match scores`);

    return new Response(
      JSON.stringify({ 
        message: 'Match scores calculated successfully',
        scores_calculated: matchScores.length 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in calculate-match-scores function:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function getUserProfile(supabase: any, userId: string): Promise<UserProfile> {
  const profile: UserProfile = {};

  // Get personality assessments
  const { data: personality } = await supabase
    .from('user_personality_assessments')
    .select('personality_type, score')
    .eq('user_id', userId);

  if (personality && personality.length > 0) {
    profile.personality = {};
    personality.forEach((p: any) => {
      profile.personality![p.personality_type] = p.score;
    });
  }

  // Get communication style
  const { data: communication } = await supabase
    .from('user_communication_styles')
    .select('primary_style, secondary_style')
    .eq('user_id', userId)
    .maybeSingle();

  if (communication) {
    profile.communication = communication;
  }

  // Get learning modalities
  const { data: learning } = await supabase
    .from('user_learning_modalities')
    .select('modality, preference_strength')
    .eq('user_id', userId);

  if (learning && learning.length > 0) {
    profile.learning = {};
    learning.forEach((l: any) => {
      profile.learning![l.modality] = l.preference_strength;
    });
  }

  // Get user interests
  const { data: interests } = await supabase
    .from('user_interests')
    .select('industry, interests, goals')
    .eq('user_id', userId)
    .maybeSingle();

  if (interests) {
    profile.interests = interests;
  }

  // Get availability preferences
  const { data: availability } = await supabase
    .from('user_availability_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (availability) {
    profile.availability = availability;
  }

  // Get DEI preferences
  const { data: dei } = await supabase
    .from('user_dei_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (dei) {
    profile.dei_preferences = dei;
  }

  return profile;
}

async function getMentorProfile(supabase: any, mentorId: string): Promise<MentorProfile> {
  const profile: MentorProfile = { id: mentorId };

  // Get personality assessments
  const { data: personality } = await supabase
    .from('user_personality_assessments')
    .select('personality_type, score')
    .eq('user_id', mentorId);

  if (personality && personality.length > 0) {
    profile.personality = {};
    personality.forEach((p: any) => {
      profile.personality![p.personality_type] = p.score;
    });
  }

  // Get communication style
  const { data: communication } = await supabase
    .from('user_communication_styles')
    .select('primary_style, secondary_style')
    .eq('user_id', mentorId)
    .maybeSingle();

  if (communication) {
    profile.communication = communication;
  }

  // Get learning modalities
  const { data: learning } = await supabase
    .from('user_learning_modalities')
    .select('modality, preference_strength')
    .eq('user_id', mentorId);

  if (learning && learning.length > 0) {
    profile.learning = {};
    learning.forEach((l: any) => {
      profile.learning![l.modality] = l.preference_strength;
    });
  }

  // Get mentor verification data for expertise
  const { data: verification } = await supabase
    .from('mentor_verification_requests')
    .select('expertise_areas, company, job_title, years_of_experience')
    .eq('user_id', mentorId)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .maybeSingle();

  if (verification) {
    profile.expertise_areas = verification.expertise_areas || [];
    profile.company = verification.company;
    profile.job_title = verification.job_title;
    profile.years_of_experience = verification.years_of_experience;
  }

  return profile;
}

function calculateMatchScore(
  userProfile: UserProfile, 
  mentorProfile: MentorProfile, 
  config: AlgorithmConfig
) {
  const scores = {
    personality: calculatePersonalityScore(userProfile.personality, mentorProfile.personality),
    communication: calculateCommunicationScore(userProfile.communication, mentorProfile.communication),
    learning: calculateLearningScore(userProfile.learning, mentorProfile.learning),
    expertise: calculateExpertiseScore(userProfile.interests, mentorProfile),
    availability: 0.75, // Placeholder - would need availability matching logic
    dei: 0.80, // Placeholder - would need DEI matching logic
    soft_skills: 0.70, // Placeholder - would need soft skills matching logic
  };

  // Calculate weighted overall score (0-100 scale)
  const overallRaw = (
    scores.personality * config.personality_weight +
    scores.communication * config.communication_weight +
    scores.learning * config.learning_weight +
    scores.expertise * config.expertise_weight +
    scores.availability * config.availability_weight +
    scores.dei * config.dei_weight +
    scores.soft_skills * config.soft_skills_weight
  ) * 100;

  // Clamp all scores to valid database range (0-99.99 for numeric(5,2))
  const clamp = (val: number): number => {
    if (isNaN(val) || val === null || val === undefined) return 50; // Default for invalid
    return Math.min(99.99, Math.max(0, Math.round(val * 100) / 100));
  };

  console.log('Raw scores:', scores, 'Overall raw:', overallRaw);

  return {
    overall: clamp(overallRaw),
    personality: clamp(scores.personality * 100),
    communication: clamp(scores.communication * 100),
    learning: clamp(scores.learning * 100),
    expertise: clamp(scores.expertise * 100),
    availability: clamp(scores.availability * 100),
    dei: clamp(scores.dei * 100),
    soft_skills: clamp(scores.soft_skills * 100),
    factors: {
      personality_compatibility: scores.personality > 0.7 ? 'high' : scores.personality > 0.5 ? 'medium' : 'low',
      communication_match: scores.communication > 0.7 ? 'strong' : 'moderate',
      learning_alignment: scores.learning > 0.7 ? 'excellent' : 'good',
      expertise_relevance: scores.expertise > 0.8 ? 'highly_relevant' : 'relevant'
    }
  };
}

function calculatePersonalityScore(userPersonality?: Record<string, number>, mentorPersonality?: Record<string, number>): number {
  if (!userPersonality || !mentorPersonality) return 0.5;

  const traits = ['extraversion', 'agreeableness', 'conscientiousness', 'neuroticism', 'openness'];
  let totalSimilarity = 0;
  let traitsCompared = 0;

  traits.forEach(trait => {
    if (userPersonality[trait] && mentorPersonality[trait]) {
      const difference = Math.abs(userPersonality[trait] - mentorPersonality[trait]);
      const similarity = 1 - (difference / 4); // Normalize to 0-1 scale
      totalSimilarity += similarity;
      traitsCompared++;
    }
  });

  return traitsCompared > 0 ? totalSimilarity / traitsCompared : 0.5;
}

function calculateCommunicationScore(userCommunication?: any, mentorCommunication?: any): number {
  if (!userCommunication || !mentorCommunication) return 0.5;

  let score = 0;

  // Primary style match
  if (userCommunication.primary_style === mentorCommunication.primary_style) {
    score += 0.6;
  } else if (
    userCommunication.secondary_style === mentorCommunication.primary_style ||
    userCommunication.primary_style === mentorCommunication.secondary_style
  ) {
    score += 0.4;
  }

  // Secondary style compatibility
  if (userCommunication.secondary_style && mentorCommunication.secondary_style) {
    if (userCommunication.secondary_style === mentorCommunication.secondary_style) {
      score += 0.4;
    }
  }

  return Math.min(score, 1.0);
}

function calculateLearningScore(userLearning?: Record<string, number>, mentorLearning?: Record<string, number>): number {
  if (!userLearning || !mentorLearning) return 0.5;

  const modalities = ['visual', 'auditory', 'kinesthetic', 'reading_writing'];
  let totalSimilarity = 0;
  let modalitiesCompared = 0;

  modalities.forEach(modality => {
    if (userLearning[modality] && mentorLearning[modality]) {
      const difference = Math.abs(userLearning[modality] - mentorLearning[modality]);
      const similarity = 1 - (difference / 4); // Normalize to 0-1 scale
      totalSimilarity += similarity;
      modalitiesCompared++;
    }
  });

  return modalitiesCompared > 0 ? totalSimilarity / modalitiesCompared : 0.5;
}

function calculateExpertiseScore(userInterests?: any, mentorProfile?: MentorProfile): number {
  if (!userInterests || !mentorProfile?.expertise_areas) return 0.3;

  const userInterestsList = userInterests.interests || [];
  const mentorExpertise = mentorProfile.expertise_areas || [];

  if (userInterestsList.length === 0 || mentorExpertise.length === 0) return 0.3;

  let matches = 0;
  userInterestsList.forEach((interest: string) => {
    if (mentorExpertise.some((expertise: string) => 
      expertise.toLowerCase().includes(interest.toLowerCase()) ||
      interest.toLowerCase().includes(expertise.toLowerCase())
    )) {
      matches++;
    }
  });

  const baseScore = matches / userInterestsList.length;
  
  // Bonus for industry match
  if (userInterests.industry && mentorProfile.company) {
    return Math.min(baseScore + 0.2, 1.0);
  }

  return baseScore;
}