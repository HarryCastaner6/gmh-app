import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronRight, ChevronLeft, UserCheck, Briefcase, Target, Award, Clock, CheckCircle, Sparkles } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { SmartTagInput } from '@/components/smarttags/SmartTagInput';
import { SmartTag } from '@/hooks/useSmartTags';

interface VerificationData {
  full_name: string;
  email: string;
  linkedin_url: string;
  company: string;
  job_title: string;
  years_of_experience: number;
  expertise_areas: string[];
  bio: string;
  why_mentor: string;
  availability: string;
  mentorship_approach: string;
  certifications: string;
  achievements: string;
}

const MentorVerificationForm = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [verificationData, setVerificationData] = useState<VerificationData>({
    full_name: '',
    email: '',
    linkedin_url: '',
    company: '',
    job_title: '',
    years_of_experience: 0,
    expertise_areas: [],
    bio: '',
    why_mentor: '',
    availability: '',
    mentorship_approach: '',
    certifications: '',
    achievements: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [existingRequest, setExistingRequest] = useState<any>(null);
  const [smartTags, setSmartTags] = useState<SmartTag[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  const expertiseOptions = [
    'Leadership Development', 'Career Growth', 'Entrepreneurship',
    'Technology', 'Marketing', 'Sales', 'Finance', 'Operations',
    'Product Management', 'Engineering', 'Design', 'Consulting',
    'Strategy', 'Innovation', 'Team Building', 'Communication',
    'Public Speaking', 'Personal Branding', 'Work-Life Balance',
    'Industry Knowledge', 'Project Management', 'Problem Solving'
  ];

  const availabilityOptions = [
    '1-2 hours per week',
    '3-5 hours per week', 
    '6-10 hours per week',
    'More than 10 hours per week',
    'Flexible based on mentee needs'
  ];

  useEffect(() => {
    if (user) {
      // Pre-fill user data
      setVerificationData(prev => ({
        ...prev,
        full_name: user.user_metadata?.full_name || '',
        email: user.email || ''
      }));

      // Check for existing verification request
      checkExistingRequest();
    }
  }, [user]);

  const checkExistingRequest = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('mentor_verification_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (data && !error) {
        setExistingRequest(data);
      }
    } catch (error) {
      // No existing request found
    }
  };

  const handleExpertiseToggle = (expertise: string) => {
    setVerificationData(prev => ({
      ...prev,
      expertise_areas: prev.expertise_areas.includes(expertise)
        ? prev.expertise_areas.filter(e => e !== expertise)
        : [...prev.expertise_areas, expertise]
    }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!user) return;
    
    setIsLoading(true);
    
    try {
      const { error } = await supabase
        .from('mentor_verification_requests')
        .insert({
          user_id: user.id,
          ...verificationData
        });

      if (error) throw error;

      // Auto-generate SmartTags for the mentor profile
      if (verificationData.bio && verificationData.bio.length >= 10) {
        await supabase.functions.invoke('generate-smart-tags', {
          body: {
            text: `${verificationData.full_name} - ${verificationData.job_title} at ${verificationData.company}. ${verificationData.bio}. Expertise: ${verificationData.expertise_areas.join(', ')}`,
            entityType: 'profile',
            entityId: user.id,
            existingTags: smartTags.map(t => t.name),
          },
        });
      }

      toast({
        title: "Verification Request Submitted!",
        description: "Your mentor verification request has been submitted with SmartTags. We'll review it within 2-3 business days.",
      });

      navigate('/admin');
    } catch (error: any) {
      console.error('Error submitting verification request:', error);
      toast({
        title: "Error",
        description: "Failed to submit verification request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return verificationData.full_name && 
               verificationData.email && 
               verificationData.company && 
               verificationData.job_title && 
               verificationData.years_of_experience > 0;
      case 2:
        return verificationData.expertise_areas.length >= 2 && 
               verificationData.bio.length >= 100;
      case 3:
        return verificationData.why_mentor.length >= 50 && 
               verificationData.availability && 
               verificationData.mentorship_approach.length >= 50;
      case 4:
        return true;
      default:
        return false;
    }
  };

  // If user has existing request, show status
  if (existingRequest) {
    const getStatusColor = (status: string) => {
      switch (status) {
        case 'approved': return 'bg-green-500';
        case 'rejected': return 'bg-red-500';
        default: return 'bg-yellow-500';
      }
    };

    const getStatusIcon = (status: string) => {
      switch (status) {
        case 'approved': return <CheckCircle className="w-8 h-8 text-green-600" />;
        case 'rejected': return <Award className="w-8 h-8 text-red-600" />;
        default: return <Clock className="w-8 h-8 text-yellow-600" />;
      }
    };

    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl shadow-elegant border-border">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              {getStatusIcon(existingRequest.status)}
            </div>
            <CardTitle className="text-2xl font-bold text-gmh-slate">
              Mentor Verification Status
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <Badge 
              variant="secondary" 
              className={`${getStatusColor(existingRequest.status)} text-white mb-4`}
            >
              {existingRequest.status.charAt(0).toUpperCase() + existingRequest.status.slice(1)}
            </Badge>
            
            <div className="space-y-4">
              {existingRequest.status === 'pending' && (
                <div>
                  <p className="text-muted-foreground mb-4">
                    Your mentor verification request is currently under review. 
                    We typically review applications within 2-3 business days.
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Submitted on: {new Date(existingRequest.submitted_at).toLocaleDateString()}
                  </p>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-700">
                      <strong>Good news!</strong> While your mentor application is being reviewed, 
                      you can still use GetMyselfHelp as a Finder to connect with other mentors.
                    </p>
                  </div>
                </div>
              )}
              
              {existingRequest.status === 'approved' && (
                <div>
                  <p className="text-green-600 font-medium mb-2">
                    🎉 Congratulations! You are now a verified mentor.
                  </p>
                  <p className="text-muted-foreground">
                    You can now start accepting mentee connections and building your mentorship profile.
                  </p>
                </div>
              )}
              
              {existingRequest.status === 'rejected' && (
                <div>
                  <p className="text-red-600 font-medium mb-2">
                    Your verification request was not approved.
                  </p>
                  {existingRequest.rejection_reason && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                      <p className="text-sm text-red-700">
                        <strong>Reason:</strong> {existingRequest.rejection_reason}
                      </p>
                    </div>
                  )}
                  <p className="text-muted-foreground mb-4">
                    You can submit a new application after addressing the feedback.
                  </p>
                  <Button
                    variant="hero"
                    onClick={() => setExistingRequest(null)}
                  >
                    Submit New Application
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              {existingRequest.status === 'pending' && (
              <Button variant="hero" onClick={() => navigate('/dashboard/finder')}>
                Continue as Finder
              </Button>
              )}
              {existingRequest.status === 'approved' && (
                <Button variant="hero" onClick={() => navigate('/admin')}>
                  Go to Mentor Dashboard
                </Button>
              )}
              <Button variant="outline" onClick={() => navigate('/')}>
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <UserCheck className="w-12 h-12 text-gmh-amber mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gmh-slate mb-2">Basic Information</h2>
              <p className="text-muted-foreground">Tell us about your professional background</p>
            </div>

            <div className="grid gap-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="full_name" className="text-gmh-slate font-medium">
                    Full Name *
                  </Label>
                  <Input
                    id="full_name"
                    value={verificationData.full_name}
                    onChange={(e) => setVerificationData(prev => ({ ...prev, full_name: e.target.value }))}
                    className="h-12 bg-muted border-border"
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="text-gmh-slate font-medium">
                    Email Address *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={verificationData.email}
                    onChange={(e) => setVerificationData(prev => ({ ...prev, email: e.target.value }))}
                    className="h-12 bg-muted border-border"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="linkedin_url" className="text-gmh-slate font-medium">
                  LinkedIn Profile URL
                </Label>
                <Input
                  id="linkedin_url"
                  placeholder="https://linkedin.com/in/yourprofile"
                  value={verificationData.linkedin_url}
                  onChange={(e) => setVerificationData(prev => ({ ...prev, linkedin_url: e.target.value }))}
                  className="h-12 bg-muted border-border"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="company" className="text-gmh-slate font-medium">
                    Current Company *
                  </Label>
                  <Input
                    id="company"
                    value={verificationData.company}
                    onChange={(e) => setVerificationData(prev => ({ ...prev, company: e.target.value }))}
                    className="h-12 bg-muted border-border"
                  />
                </div>
                <div>
                  <Label htmlFor="job_title" className="text-gmh-slate font-medium">
                    Job Title *
                  </Label>
                  <Input
                    id="job_title"
                    value={verificationData.job_title}
                    onChange={(e) => setVerificationData(prev => ({ ...prev, job_title: e.target.value }))}
                    className="h-12 bg-muted border-border"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="years_of_experience" className="text-gmh-slate font-medium">
                  Years of Professional Experience *
                </Label>
                <Select 
                  value={verificationData.years_of_experience.toString()} 
                  onValueChange={(value) => setVerificationData(prev => ({ ...prev, years_of_experience: parseInt(value) }))}
                >
                  <SelectTrigger className="h-12 bg-muted border-border">
                    <SelectValue placeholder="Select experience level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1-2 years</SelectItem>
                    <SelectItem value="3">3-5 years</SelectItem>
                    <SelectItem value="6">6-10 years</SelectItem>
                    <SelectItem value="15">11-15 years</SelectItem>
                    <SelectItem value="16">16+ years</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Briefcase className="w-12 h-12 text-gmh-amber mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gmh-slate mb-2">Expertise & Bio</h2>
              <p className="text-muted-foreground">Share your areas of expertise and professional story</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label className="text-gmh-slate font-medium">
                  Areas of Expertise * (Select at least 2)
                </Label>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  {expertiseOptions.map((expertise) => (
                    <div key={expertise} className="flex items-center space-x-2">
                      <Checkbox
                        id={expertise}
                        checked={verificationData.expertise_areas.includes(expertise)}
                        onCheckedChange={() => handleExpertiseToggle(expertise)}
                      />
                      <Label htmlFor={expertise} className="text-sm cursor-pointer">
                        {expertise}
                      </Label>
                    </div>
                  ))}
                </div>
                <div className="text-sm text-muted-foreground mt-2">
                  Selected: {verificationData.expertise_areas.length}/2 minimum
                </div>
              </div>

              <div>
                <Label htmlFor="bio" className="text-gmh-slate font-medium">
                  Professional Bio * (Minimum 100 characters)
                </Label>
                <Textarea
                  id="bio"
                  placeholder="Share your professional journey, key achievements, and what makes you a great mentor..."
                  value={verificationData.bio}
                  onChange={(e) => setVerificationData(prev => ({ ...prev, bio: e.target.value }))}
                  rows={6}
                  className="bg-muted border-border"
                />
                <div className="text-sm text-muted-foreground mt-1">
                  {verificationData.bio.length}/100 characters minimum
                </div>
              </div>

              <div>
                <Label htmlFor="achievements" className="text-gmh-slate font-medium">
                  Key Achievements (Optional)
                </Label>
                <Textarea
                  id="achievements"
                  placeholder="Notable accomplishments, awards, recognitions..."
                  value={verificationData.achievements}
                  onChange={(e) => setVerificationData(prev => ({ ...prev, achievements: e.target.value }))}
                  rows={3}
                  className="bg-muted border-border"
                />
              </div>

              {/* SmartTags Section */}
              <div className="space-y-2 p-4 rounded-lg border bg-muted/30">
                <Label className="flex items-center gap-2 text-gmh-slate font-medium">
                  <Sparkles className="h-4 w-4 text-gmh-amber" />
                  SmartTags (AI-Powered Matching)
                </Label>
                <p className="text-xs text-muted-foreground mb-3">
                  Scout will generate tags to help match you with the right mentees
                </p>
                <SmartTagInput
                  entityType="profile"
                  entityId={user?.id}
                  description={`${verificationData.job_title} at ${verificationData.company}. ${verificationData.bio}`}
                  onTagsChange={setSmartTags}
                  maxTags={10}
                />
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Target className="w-12 h-12 text-gmh-amber mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gmh-slate mb-2">Mentorship Details</h2>
              <p className="text-muted-foreground">Tell us about your mentoring philosophy and availability</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label htmlFor="why_mentor" className="text-gmh-slate font-medium">
                  Why do you want to be a mentor? * (Minimum 50 characters)
                </Label>
                <Textarea
                  id="why_mentor"
                  placeholder="Share your motivation for mentoring and what you hope to achieve..."
                  value={verificationData.why_mentor}
                  onChange={(e) => setVerificationData(prev => ({ ...prev, why_mentor: e.target.value }))}
                  rows={4}
                  className="bg-muted border-border"
                />
                <div className="text-sm text-muted-foreground mt-1">
                  {verificationData.why_mentor.length}/50 characters minimum
                </div>
              </div>

              <div>
                <Label htmlFor="availability" className="text-gmh-slate font-medium">
                  Weekly Availability *
                </Label>
                <Select 
                  value={verificationData.availability} 
                  onValueChange={(value) => setVerificationData(prev => ({ ...prev, availability: value }))}
                >
                  <SelectTrigger className="h-12 bg-muted border-border">
                    <SelectValue placeholder="Select your availability" />
                  </SelectTrigger>
                  <SelectContent>
                    {availabilityOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="mentorship_approach" className="text-gmh-slate font-medium">
                  Communication Approach * (Minimum 50 characters)
                </Label>
                <Textarea
                  id="mentorship_approach"
                  placeholder="Describe your communication style, preferred methods, and how you typically work with mentees..."
                  value={verificationData.mentorship_approach}
                  onChange={(e) => setVerificationData(prev => ({ ...prev, mentorship_approach: e.target.value }))}
                  rows={4}
                  className="bg-muted border-border"
                />
                <div className="text-sm text-muted-foreground mt-1">
                  {verificationData.mentorship_approach.length}/50 characters minimum
                </div>
              </div>

              <div>
                <Label htmlFor="certifications" className="text-gmh-slate font-medium">
                  Relevant Certifications (Optional)
                </Label>
                <Textarea
                  id="certifications"
                  placeholder="List any relevant certifications, courses, or training programs..."
                  value={verificationData.certifications}
                  onChange={(e) => setVerificationData(prev => ({ ...prev, certifications: e.target.value }))}
                  rows={3}
                  className="bg-muted border-border"
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Award className="w-12 h-12 text-gmh-amber mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gmh-slate mb-2">Review & Submit</h2>
              <p className="text-muted-foreground">Review your application before submission</p>
            </div>

            <div className="space-y-4">
              <div className="bg-muted/50 p-4 rounded-lg border border-border">
                <h4 className="font-medium text-gmh-slate mb-2">Basic Information</h4>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p><strong>Name:</strong> {verificationData.full_name}</p>
                  <p><strong>Company:</strong> {verificationData.company}</p>
                  <p><strong>Role:</strong> {verificationData.job_title}</p>
                  <p><strong>Experience:</strong> {verificationData.years_of_experience} years</p>
                </div>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg border border-border">
                <h4 className="font-medium text-gmh-slate mb-2">Expertise Areas</h4>
                <div className="flex flex-wrap gap-2">
                  {verificationData.expertise_areas.map((area) => (
                    <Badge key={area} variant="secondary" className="text-xs">
                      {area}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg border border-border">
                <h4 className="font-medium text-gmh-slate mb-2">Availability</h4>
                <p className="text-sm text-muted-foreground">{verificationData.availability}</p>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-medium text-yellow-800 mb-2">📋 What happens next?</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Our team will review your application within 2-3 business days</li>
                  <li>• We may contact you for additional information if needed</li>
                  <li>• Once approved, you'll be notified and can start mentoring</li>
                  <li>• If not approved, we'll provide feedback for improvement</li>
                </ul>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="shadow-elegant border-border">
          <CardHeader className="pb-4">
            <div className="text-center mb-6">
              <CardTitle className="text-2xl font-bold text-gmh-slate mb-2">
                Mentor Verification Application
              </CardTitle>
              <p className="text-muted-foreground">
                Step {currentStep} of {totalSteps}
              </p>
            </div>
            <Progress value={progress} className="h-2" />
          </CardHeader>

          <CardContent>
            {renderStep()}

            <div className="flex justify-between mt-8 pt-6 border-t border-border">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStep === 1}
                className="flex items-center space-x-2"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </Button>

              {currentStep === totalSteps ? (
                <Button
                  variant="hero"
                  onClick={handleSubmit}
                  disabled={!isStepValid() || isLoading}
                  className="flex items-center space-x-2"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Application</span>
                      <CheckCircle className="w-4 h-4" />
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  variant="gold-glow"
                  onClick={handleNext}
                  disabled={!isStepValid()}
                  className="flex items-center space-x-2"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MentorVerificationForm;