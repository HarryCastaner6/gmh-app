import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface MentorApplication {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  bio: string;
  why_mentor: string;
  mentorship_approach: string;
  expertise_areas: string[];
  years_of_experience: number;
  company?: string;
  job_title?: string;
  linkedin_url?: string;
  achievements?: string;
  certifications?: string;
}

interface AIReviewResult {
  decision: 'auto_approve' | 'manual_review' | 'auto_reject';
  confidence: number; // 0-100
  ethicsScore: number; // 0-100
  authenticityScore: number; // 0-100
  professionalismScore: number; // 0-100
  redFlags: string[];
  positiveIndicators: string[];
  reasoning: string;
  adminSummary: string;
}

function normalizeDecision(decision: unknown): AIReviewResult['decision'] | null {
  if (typeof decision !== 'string') return null;
  const d = decision.trim().toLowerCase();
  if (d === 'auto_approve' || d === 'auto-approve' || d === 'approve' || d === 'autoapprove') return 'auto_approve';
  if (d === 'manual_review' || d === 'manual-review' || d === 'review' || d === 'manualreview') return 'manual_review';
  if (d === 'auto_reject' || d === 'auto-reject' || d === 'reject' || d === 'autoreject') return 'auto_reject';
  return null;
}

function meetsAutoApproveThreshold(review: AIReviewResult): boolean {
  const redFlags = Array.isArray(review.redFlags) ? review.redFlags : [];
  // More lenient threshold - approve good-faith applications
  // Only real red flags should block approval, not minor score dips
  const avgScore = ((review.ethicsScore ?? 0) + (review.authenticityScore ?? 0) + (review.professionalismScore ?? 0)) / 3;
  const hasBlockingRedFlags = redFlags.some(flag => 
    flag.toLowerCase().includes('scam') || 
    flag.toLowerCase().includes('spam') || 
    flag.toLowerCase().includes('harmful') ||
    flag.toLowerCase().includes('mlm') ||
    flag.toLowerCase().includes('inappropriate') ||
    flag.toLowerCase().includes('predatory')
  );
  
  return (
    avgScore >= 55 && // Average score of 55+ is acceptable
    (review.ethicsScore ?? 0) >= 50 && // Minimum ethics threshold
    !hasBlockingRedFlags // No serious red flags
  );
}

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[AI-REVIEW-MENTOR] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { applicationId } = await req.json();
    
    if (!applicationId) {
      throw new Error('applicationId is required');
    }

    logStep("Starting AI review", { applicationId });

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
    const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // Fetch the application
    const { data: application, error: fetchError } = await supabase
      .from('mentor_verification_requests')
      .select('*')
      .eq('id', applicationId)
      .single();

    if (fetchError || !application) {
      throw new Error(`Application not found: ${fetchError?.message}`);
    }

    logStep("Application fetched", { 
      fullName: application.full_name,
      email: application.email 
    });

    // Build the AI prompt
    const reviewPrompt = buildReviewPrompt(application);

    // Call Lovable AI Gateway
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { 
            role: "system", 
            content: getSystemPrompt() 
          },
          { 
            role: "user", 
            content: reviewPrompt 
          }
        ],
        temperature: 0.3,
        max_tokens: 2000,
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        logStep("Rate limited, falling back to manual review");
        return createManualReviewResponse(application, "Rate limited - requires manual review");
      }
      throw new Error(`AI Gateway error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const aiContent = aiData.choices?.[0]?.message?.content;

    if (!aiContent) {
      throw new Error("No response from AI");
    }

    logStep("AI response received");

    // Parse the AI response
    let reviewResult: AIReviewResult;
    try {
      // Extract JSON from potential markdown code blocks
      const jsonMatch = aiContent.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, aiContent];
      const jsonStr = jsonMatch[1].trim();
      reviewResult = JSON.parse(jsonStr);
    } catch (parseError) {
      logStep("Failed to parse AI response, falling back to manual review", { 
        error: parseError.message,
        content: aiContent.substring(0, 200) 
      });
      return createManualReviewResponse(application, "AI response parsing failed - requires manual review");
    }

    // Validate the review result
    const normalizedDecision = normalizeDecision((reviewResult as any)?.decision);
    reviewResult.decision = normalizedDecision ?? 'manual_review';

    // Deterministic safety net:
    // If the scores clearly meet AUTO-APPROVE thresholds (per our own rubric),
    // we should not leave the application in manual review because of model wording.
    if (meetsAutoApproveThreshold(reviewResult)) {
      reviewResult.decision = 'auto_approve';
    }

    logStep("Review result", {
      decision: reviewResult.decision,
      confidence: reviewResult.confidence,
      ethicsScore: reviewResult.ethicsScore,
      redFlags: reviewResult.redFlags?.length || 0
    });

    // Process the decision
    const result = await processReviewDecision(supabase, application, reviewResult);

    return new Response(JSON.stringify({
      success: true,
      applicationId,
      decision: reviewResult.decision,
      ...result
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    logStep("ERROR", { message: error.message });
    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

function getSystemPrompt(): string {
  return `You are an AI ethics reviewer for a mentorship platform called "Find Your Mentor". Your job is to review mentor applications and determine if they should be:

1. AUTO_APPROVE - Default for good-faith applications. The person shows genuine intent to help others, has relevant experience, and there are no concerning red flags.
2. MANUAL_REVIEW - Only use when there are SPECIFIC, SERIOUS concerns that require human judgment (e.g., unclear intentions, potential MLM/scam indicators, concerning language patterns).
3. AUTO_REJECT - Only for clear violations: spam, harmful content, obvious scams, hate speech, or inappropriate content.

IMPORTANT GUIDELINES:

BE LENIENT AND WELCOMING. Most people applying to be mentors genuinely want to help others. 

AUTO-APPROVE if the application shows:
- Any genuine desire to help others (even if briefly stated)
- Relevant professional experience (any amount is okay)
- No obvious red flags or concerning content
- Reasonable, authentic-sounding responses

DO NOT flag for manual review just because:
- Responses are brief or concise (brief is fine!)
- Some fields are left empty
- The person is new to mentoring
- Modest experience levels (everyone starts somewhere)
- Simple or straightforward language

ONLY flag for MANUAL_REVIEW if there are SPECIFIC concerns like:
- Promotional language for products/services/courses for sale
- MLM, network marketing, or pyramid scheme indicators
- Sexual, inappropriate, or offensive content
- Promises of quick money or get-rich-quick schemes
- Manipulative or predatory language patterns
- Major inconsistencies suggesting dishonesty

AUTO_REJECT only for clear violations:
- Obvious spam or bot-generated content
- Hate speech or discriminatory content
- Explicit harmful intent
- Clear scam attempts

SCORING GUIDELINES (be generous):
- Ethics Score: 70+ for genuine applicants, lower only for concerning content
- Authenticity Score: 70+ for real-sounding applications, lower only for fake/copied content  
- Professionalism Score: Based on experience level - a junior professional can still score high
- Confidence: Your confidence in your assessment

THRESHOLDS:
- Average score 55+ with no blocking red flags = AUTO_APPROVE
- Specific serious concerns = MANUAL_REVIEW (must explain WHY in detail)
- Clear violations = AUTO_REJECT

When flagging for MANUAL_REVIEW, you MUST provide a detailed explanation of the SPECIFIC concern in the adminSummary field. Vague concerns like "needs more review" are not acceptable.

You must respond with a JSON object only, no additional text.`;
}

function buildReviewPrompt(application: MentorApplication): string {
  return `Please review this mentor application:

APPLICANT INFORMATION:
- Full Name: ${application.full_name}
- Email: ${application.email}
- Company: ${application.company || 'Not provided'}
- Job Title: ${application.job_title || 'Not provided'}
- Years of Experience: ${application.years_of_experience || 'Not provided'}
- LinkedIn: ${application.linkedin_url || 'Not provided'}

EXPERTISE AREAS:
${(application.expertise_areas || []).join(', ') || 'Not provided'}

PROFESSIONAL BIO:
${application.bio || 'Not provided'}

WHY THEY WANT TO MENTOR:
${application.why_mentor || 'Not provided'}

MENTORSHIP APPROACH:
${application.mentorship_approach || 'Not provided'}

ACHIEVEMENTS:
${application.achievements || 'Not provided'}

CERTIFICATIONS:
${application.certifications || 'Not provided'}

Please analyze this application and provide your assessment as a JSON object with this exact structure:
{
  "decision": "auto_approve" | "manual_review" | "auto_reject",
  "confidence": <number 0-100>,
  "ethicsScore": <number 0-100>,
  "authenticityScore": <number 0-100>,
  "professionalismScore": <number 0-100>,
  "redFlags": ["list of any concerns"],
  "positiveIndicators": ["list of positive aspects"],
  "reasoning": "Brief explanation of your decision",
  "adminSummary": "One-paragraph summary for admin review"
}`;
}

async function processReviewDecision(
  supabase: any, 
  application: MentorApplication, 
  review: AIReviewResult
) {
  const updateData: any = {
    ai_review_completed_at: new Date().toISOString(),
    ai_review_result: review,
  };

  if (review.decision === 'auto_approve') {
    // Auto-approve the application
    updateData.status = 'approved';
    updateData.reviewed_at = new Date().toISOString();
    updateData.admin_notes = `[AI Auto-Approved] ${review.adminSummary}\n\nScores: Ethics ${review.ethicsScore}, Authenticity ${review.authenticityScore}, Professionalism ${review.professionalismScore}\nConfidence: ${review.confidence}%`;

    // Update profiles to mark as approved mentor
    const { error: profileUpdateError } = await supabase
      .from('profiles')
      .update({
        is_mentor: true,
        mentor_verification_status: 'approved',
        verified_at: new Date().toISOString()
      })
      .eq('id', application.user_id);

    if (profileUpdateError) {
      logStep("Error updating profile", { error: profileUpdateError.message });
    } else {
      logStep("Profile updated to approved mentor", { userId: application.user_id });
    }

    // Send approval email to applicant
    await sendApplicantEmail(application, 'approved');

    logStep("Application auto-approved", { userId: application.user_id });

  } else if (review.decision === 'manual_review') {
    // Flag for manual review - notify admins with DETAILED reasoning
    updateData.status = 'pending';
    updateData.requires_manual_review = true;
    
    // Build comprehensive admin notes explaining WHY this needs review
    const redFlagsList = review.redFlags?.length ? review.redFlags.join('; ') : 'None specified';
    const reasoningText = review.reasoning || 'No specific reasoning provided';
    
    updateData.admin_notes = `[AI Flagged for Manual Review]

REASON FOR MANUAL REVIEW:
${review.adminSummary || reasoningText}

RED FLAGS DETECTED:
${redFlagsList}

POSITIVE INDICATORS:
${review.positiveIndicators?.join('; ') || 'None noted'}

SCORES:
- Ethics: ${review.ethicsScore}/100
- Authenticity: ${review.authenticityScore}/100  
- Professionalism: ${review.professionalismScore}/100
- AI Confidence: ${review.confidence}%

DETAILED REASONING:
${reasoningText}`;

    // Send admin notification email
    await sendAdminNotificationEmail(application, review);
    
    logStep("Application flagged for manual review", { userId: application.user_id });


  } else if (review.decision === 'auto_reject') {
    // Auto-reject with clear violations
    updateData.status = 'rejected';
    updateData.reviewed_at = new Date().toISOString();
    updateData.rejection_reason = `Application did not meet platform standards. ${review.reasoning}`;
    updateData.admin_notes = `[AI Auto-Rejected] ${review.adminSummary}\n\nRed Flags: ${review.redFlags?.join(', ')}\nScores: Ethics ${review.ethicsScore}, Authenticity ${review.authenticityScore}, Professionalism ${review.professionalismScore}`;

    logStep("Application auto-rejected", { userId: application.user_id, redFlags: review.redFlags });
  }

  // Update the application record
  logStep("Updating application record", { 
    applicationId: application.id, 
    updateDataKeys: Object.keys(updateData),
    status: updateData.status 
  });
  
  const { data: updatedRecord, error: updateError } = await supabase
    .from('mentor_verification_requests')
    .update(updateData)
    .eq('id', application.id)
    .select()
    .single();

  if (updateError) {
    logStep("Error updating application", { error: updateError.message, code: updateError.code });
    throw updateError;
  }
  
  logStep("Application record updated successfully", { 
    updatedStatus: updatedRecord?.status,
    hasAdminNotes: !!updatedRecord?.admin_notes 
  });

  return {
    status: updateData.status,
    scores: {
      ethics: review.ethicsScore,
      authenticity: review.authenticityScore,
      professionalism: review.professionalismScore,
      confidence: review.confidence
    },
    redFlags: review.redFlags,
    positiveIndicators: review.positiveIndicators,
    reasoning: review.reasoning
  };
}

async function sendAdminNotificationEmail(
  application: MentorApplication,
  review: AIReviewResult
) {
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
    
    // Call the email edge function
    await fetch(`${SUPABASE_URL}/functions/v1/send-mentor-status-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`
      },
      body: JSON.stringify({
        type: 'admin_manual_review',
        applicationId: application.id,
        applicantName: application.full_name,
        applicantEmail: application.email,
        redFlags: review.redFlags,
        aiScores: {
          ethics: review.ethicsScore,
          authenticity: review.authenticityScore,
          professionalism: review.professionalismScore,
          overallScore: Math.round(((review.ethicsScore || 0) + (review.authenticityScore || 0) + (review.professionalismScore || 0)) / 3)
        },
        reasoning: review.reasoning
      })
    });
    
    logStep("Admin notification email sent", { applicant: application.full_name });
  } catch (error) {
    logStep("Failed to send admin notification email", { error: error.message });
  }
}

async function sendApplicantEmail(
  application: MentorApplication,
  type: 'approved' | 'rejected',
  rejectionReason?: string
) {
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
    
    await fetch(`${SUPABASE_URL}/functions/v1/send-mentor-status-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`
      },
      body: JSON.stringify({
        type: type === 'approved' ? 'applicant_approved' : 'applicant_rejected',
        applicationId: application.id,
        applicantName: application.full_name,
        applicantEmail: application.email,
        rejectionReason
      })
    });
    
    logStep(`Applicant ${type} email sent`, { email: application.email });
  } catch (error) {
    logStep(`Failed to send applicant ${type} email`, { error: error.message });
  }
}

function createManualReviewResponse(application: any, reason: string) {
  return new Response(JSON.stringify({
    success: true,
    applicationId: application.id,
    decision: 'manual_review',
    status: 'pending',
    reasoning: reason,
    requiresManualReview: true
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
