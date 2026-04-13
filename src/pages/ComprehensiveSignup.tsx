import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Header } from "@/components/navigation/Header";
import { Crown, Star, AlertCircle, Award, Sparkles } from "lucide-react";

import { MentorOnboardingSteps } from "@/components/mentor/MentorOnboardingSteps";

interface FormData {
  // Account Info
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  phone: string;
  gender: 'male' | 'female' | '';
  
  // Location
  country: string;
  city: string;
  state: string;
  language: string;
  
  
  // Professional Info
  jobTitle: string;
  company: string;
  industry: string;
  careerLevel: string;
  yearsExperience: string;
  linkedinUrl: string;
  
  // Bio & Goals
  bio: string;
  goals: string;
  interests: string[];
  
  // Mentor Specific
  whyMentor: string;
  mentorshipApproach: string;
  achievements: string;
  availability: string;
  expertiseAreas: string[];
  
  // Partner Interest
  interestedInFoundingMembership: boolean;
}

const ComprehensiveSignup = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { signUp, user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading } = useUserProfile();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const intent = searchParams.get('intent');
  const returnUrl = searchParams.get('returnUrl');
  const [existingApplication, setExistingApplication] = useState<any>(null);
  const [checkingApplication, setCheckingApplication] = useState(true);

  // Check if user is already logged in and has an existing application
  useEffect(() => {
    const checkExistingApplication = async () => {
      if (authLoading) return;
      
      if (!user) {
        setCheckingApplication(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('mentor_verification_requests')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (data && !error) {
          setExistingApplication(data);
        }
      } catch (error) {
        console.error('Error checking existing application:', error);
      } finally {
        setCheckingApplication(false);
      }
    };

    checkExistingApplication();
  }, [user, authLoading]);


  const [formData, setFormData] = useState<FormData>({
    email: '', password: '', confirmPassword: '', fullName: '', phone: '', gender: '',
    country: '', city: '', state: '', language: 'english',
    jobTitle: '', company: '', industry: '', careerLevel: '', yearsExperience: '',
    linkedinUrl: '', bio: '', goals: '', interests: [],
    whyMentor: '', mentorshipApproach: '', achievements: '', availability: '',
    expertiseAreas: [],
    interestedInFoundingMembership: false
  });

  // Prefill form with user data if logged in
  useEffect(() => {
    if (user && !checkingApplication) {
      const fetchProfile = async () => {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, email, phone, country, city, bio, job_title, company, linkedin_url')
          .eq('id', user.id)
          .single();
        
        if (profile) {
          setFormData(prev => ({
            ...prev,
            fullName: profile.full_name || prev.fullName,
            email: profile.email || user.email || prev.email,
            phone: profile.phone || prev.phone,
            country: profile.country || prev.country,
            city: profile.city || prev.city,
            bio: profile.bio || prev.bio,
            jobTitle: profile.job_title || prev.jobTitle,
            company: profile.company || prev.company,
            linkedinUrl: profile.linkedin_url || prev.linkedinUrl,
          }));
        }
      };
      fetchProfile();
    }
  }, [user, checkingApplication]);

  // AI Wizard form data mapping
  const wizardFormData = {
    full_name: formData.fullName,
    email: formData.email,
    gender: formData.gender,
    company: formData.company,
    job_title: formData.jobTitle,
    years_of_experience: formData.yearsExperience,
    expertise_areas: formData.expertiseAreas,
    linkedin_url: formData.linkedinUrl,
    bio: formData.bio,
    why_mentor: formData.whyMentor,
    availability: formData.availability,
    mentorship_approach: formData.mentorshipApproach,
    certifications: '',
    achievements: formData.achievements
  };

  const handleWizardFormUpdate = (updates: Partial<typeof wizardFormData>) => {
    setFormData(prev => ({
      ...prev,
      fullName: updates.full_name ?? prev.fullName,
      email: updates.email ?? prev.email,
      gender: updates.gender ?? prev.gender,
      company: updates.company ?? prev.company,
      jobTitle: updates.job_title ?? prev.jobTitle,
      yearsExperience: updates.years_of_experience ?? prev.yearsExperience,
      expertiseAreas: updates.expertise_areas ?? prev.expertiseAreas,
      linkedinUrl: updates.linkedin_url ?? prev.linkedinUrl,
      bio: updates.bio ?? prev.bio,
      whyMentor: updates.why_mentor ?? prev.whyMentor,
      availability: updates.availability ?? prev.availability,
      mentorshipApproach: updates.mentorship_approach ?? prev.mentorshipApproach,
      achievements: updates.achievements ?? prev.achievements
    }));
  };

  const handleWizardSubmit = (accountData?: { email: string; password: string; confirmPassword: string; gender: 'male' | 'female' | '' }) => {
    // Create merged form data with account data to avoid async state timing issues
    const mergedData = accountData ? {
      ...formData,
      email: accountData.email || formData.email,
      password: accountData.password,
      confirmPassword: accountData.confirmPassword,
      gender: accountData.gender
    } : formData;
    
    // Pass the merged data directly to handleSubmit to avoid React state async issues
    const syntheticEvent = { preventDefault: () => {} } as React.FormEvent;
    handleSubmitWithData(syntheticEvent, mergedData);
  };

  // Data arrays
  const countries = [
    'United States', 'Canada', 'United Kingdom', 'Australia', 'Germany', 'France',
    'Spain', 'Italy', 'Netherlands', 'Sweden', 'Norway', 'Denmark', 'India',
    'Singapore', 'Japan', 'South Korea', 'Brazil', 'Mexico', 'Other'
  ];

  const languages = [
    'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese',
    'Dutch', 'Swedish', 'Norwegian', 'Danish', 'Hindi', 'Mandarin', 'Japanese'
  ];

  const industries = [
    'Technology', 'Healthcare', 'Finance & Banking', 'Education', 'Marketing & Advertising',
    'Sales', 'Consulting', 'Engineering', 'Design & Creative', 'Legal', 'Real Estate',
    'Manufacturing', 'Retail & E-commerce', 'Hospitality & Tourism', 'Media & Entertainment',
    'Non-profit', 'Government', 'Agriculture', 'Energy & Utilities', 'Transportation',
    'Construction', 'Pharmaceutical', 'Biotechnology', 'Other'
  ];

  const careerLevels = [
    'Student', 'Recent Graduate', 'Entry Level (0-2 years)', 'Mid Level (3-5 years)',
    'Senior Level (6-10 years)', 'Lead/Manager (8-15 years)', 'Director (10-20 years)',
    'VP/Executive (15+ years)', 'C-Level/Founder', 'Entrepreneur', 'Career Changer', 'Consultant'
  ];

  const interestOptions = [
    'Leadership Development', 'Career Growth', 'Entrepreneurship', 'Technical Skills',
    'Communication Skills', 'Public Speaking', 'Networking', 'Work-Life Balance',
    'Industry Knowledge', 'Personal Branding', 'Project Management', 'Innovation',
    'Team Building', 'Problem Solving', 'Strategic Thinking', 'Negotiation',
    'Digital Marketing', 'Data Analysis', 'Product Management', 'Sales Skills'
  ];

  const expertiseOptions = [
    'Leadership & Management', 'Career Development', 'Entrepreneurship', 'Technology & Engineering',
    'Marketing & Sales', 'Finance & Accounting', 'Design & Creativity', 'Operations & Strategy',
    'HR & People Management', 'Product Development', 'Data & Analytics', 'Consulting',
    'Public Speaking', 'Personal Branding', 'Industry Expertise', 'Life Coaching'
  ];

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const toggleExpertise = (expertise: string) => {
    setFormData(prev => ({
      ...prev,
      expertiseAreas: prev.expertiseAreas.includes(expertise)
        ? prev.expertiseAreas.filter(e => e !== expertise)
        : [...prev.expertiseAreas, expertise]
    }));
  };

  const validateForm = (data: FormData = formData) => {
    // Skip password validation if user is already logged in
    if (!user) {
      if (data.password !== data.confirmPassword) {
        toast.error("Passwords do not match");
        return false;
      }
      
      if (data.password.length < 8) {
        toast.error("Password must be at least 8 characters");
        return false;
      }
    }

    if (!data.fullName || !data.bio) {
      toast.error("Please fill in all required fields");
      return false;
    }

    // Only require email if not logged in
    if (!user && !data.email) {
      toast.error("Please provide an email address");
      return false;
    }

    if (!data.gender) {
      toast.error("Please select your gender");
      return false;
    }

    if (data.bio.length < 50) {
      toast.error("Bio must be at least 50 characters");
      return false;
    }

    return true;
  };

  const handleSubmitWithData = async (e: React.FormEvent, data: FormData = formData) => {
    e.preventDefault();
    
    if (!validateForm(data)) return;

    setIsLoading(true);

    try {
      let userId: string;

      // If user is already logged in, skip account creation
      if (user) {
        userId = user.id;
      } else {
        // Create user account as finder with mentor layer enabled
        // Everyone is a finder first - mentor is an add-on layer
        const { error: signUpError } = await signUp(data.email, data.password, {
          full_name: data.fullName,
          phone: data.phone,
          country: data.country,
          city: data.city,
          state: data.state,
          language: data.language,
          gender: data.gender,
          account_type: 'finder',
          is_mentor: true
        });

        if (signUpError) throw signUpError;

        // Sign in to get session
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password
        });

        if (signInError) throw signInError;

        userId = signInData.user?.id!;
        if (!userId) throw new Error('User ID not available');
      }

      // Update profile with additional info
      const isFoundingMemberSignup = intent === 'founding-member' || data.interestedInFoundingMembership;
      const activationDate = isFoundingMemberSignup ? new Date('2025-09-16T21:00:00Z').toISOString() : null;
      
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: data.fullName,
          job_title: data.jobTitle,
          company: data.company,
          bio: data.bio,
          linkedin_url: data.linkedinUrl,
          is_mentor: true,
          account_type: 'finder', // Everyone is a finder first - mentor is a layer
          is_partner: intent === 'founding-member',
          interested_in_partnership: data.interestedInFoundingMembership,
          is_partner_presignup: isFoundingMemberSignup,
          account_status: isFoundingMemberSignup ? 'pending_activation' : 'active',
          activation_date: activationDate,
          mentor_verification_status: 'approved', // Immediate access - background review for fraud/spam only
          has_configured_finder_profile: false // Will prompt on first profile access
        })
        .eq('id', userId);

      if (profileError) throw profileError;

      // Insert user interests
      const { error: interestsError } = await supabase
        .from('user_interests')
        .insert({
          user_id: userId,
          industry: data.industry,
          career_level: data.careerLevel,
          goals: data.goals,
          interests: data.interests,
          preferences: {
            availability: data.availability,
            communication_style: 'flexible'
          }
        });

      if (interestsError) throw interestsError;

      // Create mentor verification request
      // For logged-in users, always use their authenticated email
      const userEmail = user ? (user.email || data.email) : data.email;
      
      const { data: verificationData, error: verificationError } = await supabase
        .from('mentor_verification_requests')
        .insert({
          user_id: userId,
          full_name: data.fullName,
          email: userEmail,
          linkedin_url: data.linkedinUrl,
          company: data.company,
          job_title: data.jobTitle,
          years_of_experience: parseInt(data.yearsExperience) || 0,
          expertise_areas: data.expertiseAreas,
          bio: data.bio,
          why_mentor: data.whyMentor,
          availability: data.availability,
          mentorship_approach: data.mentorshipApproach,
          achievements: data.achievements,
          status: 'pending'
        })
        .select('id')
        .single();

      if (verificationError) throw verificationError;

      // Trigger AI review in background (non-blocking)
      if (verificationData?.id) {
        supabase.functions.invoke('ai-review-mentor-application', {
          body: { applicationId: verificationData.id }
        }).then(({ data: reviewData, error: reviewError }) => {
          if (reviewError) {
            console.error('AI review failed (non-blocking):', reviewError);
          } else {
            console.log('AI review completed:', reviewData);
          }
        });
      }

      // Link referral if exists (from session/local storage or URL)
      const referralCode = searchParams.get('ref') || 
                          sessionStorage.getItem('pap_referral') || 
                          localStorage.getItem('pap_referral_persistent');
      
      if (referralCode) {
        try {
          await supabase.functions.invoke('link-referral-on-signup', {
            body: {
              userId: userId,
              email: data.email,
              referralCode: referralCode,
            },
          });
          console.log('Referral linked successfully for:', referralCode);
        } catch (refError) {
          console.error('Referral link error (non-fatal):', refError);
          // Don't fail signup if referral link fails
        }
      }

      if (isFoundingMemberSignup) {
        toast.success("Mentor pre-registration successful! Your account will be activated on September 24th at 9:00 PM EST.");
        navigate('/presignup-success?presignup=success');
      } else if (returnUrl) {
        toast.success("Mentor registration successful!");
        navigate(returnUrl);
      } else {
        toast.success("Welcome! Your mentor profile is ready to customize.");
        navigate('/mentor-profile');
      }

    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error(error.message || "Failed to create account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Wrapper for manual form submission
  const handleSubmit = (e: React.FormEvent) => handleSubmitWithData(e, formData);


  // Show loading state while checking auth/application
  if (authLoading || checkingApplication) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        <main className="min-h-screen flex items-center justify-center p-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gmh-amber mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </main>
      </div>
    );
  }

  // If user is already a mentor, redirect them instead of showing "under review"
  if (user && profile?.is_mentor === true) {
    const destination = returnUrl || '/create-circle';
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        <main className="min-h-screen flex items-center justify-center p-4 pt-28 sm:pt-32">
          <Card className="w-full max-w-2xl shadow-elegant">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Award className="w-16 h-16 text-green-600" />
              </div>
              <CardTitle className="text-2xl font-bold text-foreground">
                🎉 You're Already a Mentor!
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              <p className="text-muted-foreground">
                Your mentor profile is active. Start creating circles and connecting with finders.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button onClick={() => navigate('/create-circle')} variant="hero">
                  Create a Listing
                </Button>
                <Button onClick={() => navigate('/mentor-profile')} variant="outline">
                  Edit Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // Show existing application status if user already has one
  if (existingApplication) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        <main className="min-h-screen flex items-center justify-center p-4 pt-28 sm:pt-32">
          <Card className="w-full max-w-2xl shadow-elegant">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                {existingApplication.status === 'approved' ? (
                  <Award className="w-16 h-16 text-green-600" />
                ) : existingApplication.status === 'rejected' ? (
                  <AlertCircle className="w-16 h-16 text-red-600" />
                ) : (
                  <Sparkles className="w-16 h-16 text-gmh-amber animate-pulse" />
                )}
              </div>
              <CardTitle className="text-2xl font-bold text-foreground">
                {existingApplication.status === 'approved' 
                  ? '🎉 You\'re an Approved Mentor!' 
                  : existingApplication.status === 'rejected'
                  ? 'Application Not Approved'
                  : 'Application Under Review'}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              {existingApplication.status === 'pending' && (
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    Your mentor application is currently being reviewed by our team. 
                    We typically respond within 2-3 business days.
                  </p>
                  {existingApplication.application_score && (
                    <div className="bg-muted/50 p-4 rounded-lg">
                      <p className="text-sm text-gmh-slate">
                        Application Score: <span className="font-bold">{existingApplication.application_score}/100</span>
                      </p>
                    </div>
                  )}
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <p className="text-blue-800 text-sm">
                      <strong>What happens next?</strong> Once approved, you'll be able to create Circles, 
                      set your availability, and start connecting with mentees.
                    </p>
                  </div>
                </div>
              )}
              {existingApplication.status === 'approved' && (
                <div className="space-y-4">
                  <p className="text-green-600 font-medium">
                    Congratulations! You're a verified mentor. Start building your profile and connecting with mentees.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button onClick={() => navigate('/create-circle')} variant="hero">
                      Create a Listing
                    </Button>
                    <Button onClick={() => navigate('/profile')} variant="outline">
                      Edit Profile
                    </Button>
                  </div>
                </div>
              )}
              {existingApplication.status === 'rejected' && (
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    {existingApplication.rejection_reason || 'Your application was not approved at this time. You may reapply with updated information.'}
                  </p>
                  <Button 
                    onClick={() => setExistingApplication(null)} 
                    variant="hero"
                  >
                    Submit New Application
                  </Button>
                </div>
              )}
              <div className="pt-4">
                <Button variant="outline" onClick={() => navigate('/academy')}>
                  Go to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="min-h-screen pt-28 sm:pt-32 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Mentor Registration Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Award className="w-12 h-12 text-gmh-amber" />
              <h1 className="text-4xl font-bold text-gmh-slate">
                {user ? 'Become a Mentor' : 'Mentor Registration'}
              </h1>
            </div>
            <p className="text-xl text-muted-foreground mb-4">
              {user 
                ? 'Apply to become a verified mentor and start making an impact'
                : 'Join Get Myself Help as a verified mentor and start making an impact'
              }
            </p>
            <div className="bg-gmh-amber/10 border border-gmh-amber/30 rounded-lg p-4 max-w-2xl mx-auto">
              <p className="text-gmh-slate font-medium">
                {user 
                  ? '🌟 Complete this application to unlock mentorship capabilities. You\'ll be able to create Circles, connect with mentees, and build your public mentor profile.'
                  : '🌟 This registration creates your mentor account with full mentorship capabilities. You\'ll be able to connect with mentees, set your availability, and build your mentor profile.'
                }
              </p>
            </div>
          </div>
          
          {/* Step-based Mentor Onboarding */}
          <MentorOnboardingSteps
            userEmail={user?.email}
            isLoggedIn={!!user}
            initialData={{
              full_name: formData.fullName,
              email: formData.email,
              gender: formData.gender,
              company: formData.company,
              job_title: formData.jobTitle,
              years_of_experience: formData.yearsExperience,
              expertise_areas: formData.expertiseAreas,
              linkedin_url: formData.linkedinUrl,
              bio: formData.bio,
              why_mentor: formData.whyMentor,
              availability: formData.availability,
              mentorship_approach: formData.mentorshipApproach,
            }}
            onComplete={async (data) => {
              // Map data to form format and submit
              const mappedData: FormData = {
                ...formData,
                fullName: data.full_name,
                email: data.email,
                password: data.password || formData.password,
                confirmPassword: data.confirmPassword || formData.confirmPassword,
                gender: data.gender,
                company: data.company,
                jobTitle: data.job_title,
                yearsExperience: data.years_of_experience,
                expertiseAreas: data.expertise_areas,
                linkedinUrl: data.linkedin_url,
                bio: data.bio,
                whyMentor: data.why_mentor,
                availability: data.availability,
                mentorshipApproach: data.mentorship_approach,
              };
              const syntheticEvent = { preventDefault: () => {} } as React.FormEvent;
              handleSubmitWithData(syntheticEvent, mappedData);
            }}
            isSubmitting={isLoading}
          />
        </div>
      </main>
    </div>
  );
};

export default ComprehensiveSignup;