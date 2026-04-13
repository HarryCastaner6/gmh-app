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
import { ChevronRight, ChevronLeft, User, Briefcase, Target, Star, Upload } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useProfileCompletionDraft } from '@/hooks/useProfileCompletionDraft';
import { AutoSaveIndicator } from '@/components/ui/auto-save-indicator';
import { ResumeDraftBanner } from '@/components/ui/resume-draft-banner';

interface ProfileData {
  bio: string;
  industry: string;
  career_level: string;
  goals: string;
  interests: string[];
  preferences: any;
  avatar_url?: string;
}

const ProfileCompletionFlow = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [profileData, setProfileData] = useState<ProfileData>({
    bio: '',
    industry: '',
    career_level: '',
    goals: '',
    interests: [],
    preferences: {}
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showDraftBanner, setShowDraftBanner] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { loadDraft, saveDraft, clearDraft, hasDraft, lastSaved, isSaving } = useProfileCompletionDraft();

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  // Check for existing draft on mount
  useEffect(() => {
    const existingDraft = loadDraft();
    if (existingDraft && (existingDraft.bio || existingDraft.industry)) {
      setShowDraftBanner(true);
    }
  }, [loadDraft]);

  // Auto-save on profile data changes
  useEffect(() => {
    if (profileData.bio || profileData.industry || profileData.goals) {
      saveDraft({ ...profileData, currentStep });
    }
  }, [profileData, currentStep, saveDraft]);

  const handleResumeDraft = () => {
    const draft = loadDraft();
    if (draft) {
      setProfileData({
        bio: draft.bio || '',
        industry: draft.industry || '',
        career_level: draft.career_level || '',
        goals: draft.goals || '',
        interests: draft.interests || [],
        preferences: draft.preferences || {},
        avatar_url: draft.avatar_url,
      });
      setCurrentStep(draft.currentStep || 1);
    }
    setShowDraftBanner(false);
  };

  const handleDiscardDraft = () => {
    clearDraft();
    setShowDraftBanner(false);
  };

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Marketing',
    'Sales', 'Consulting', 'Engineering', 'Design', 'Legal',
    'Real Estate', 'Manufacturing', 'Retail', 'Hospitality', 'Other'
  ];

  const careerLevels = [
    'Student', 'Entry Level', 'Mid Level', 'Senior Level', 
    'Management', 'Executive', 'Entrepreneur', 'Career Changer'
  ];

  const interestOptions = [
    'Leadership Development', 'Career Growth', 'Entrepreneurship',
    'Technical Skills', 'Communication', 'Networking', 'Work-Life Balance',
    'Industry Knowledge', 'Personal Branding', 'Public Speaking',
    'Project Management', 'Innovation', 'Team Building', 'Problem Solving'
  ];

  const handleInterestToggle = (interest: string) => {
    setProfileData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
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
      // Update profile table
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          bio: profileData.bio,
          avatar_url: profileData.avatar_url
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      // Insert or update user interests
      const { error: interestsError } = await supabase
        .from('user_interests')
        .upsert({
          user_id: user.id,
          industry: profileData.industry,
          career_level: profileData.career_level,
          goals: profileData.goals,
          interests: profileData.interests,
          preferences: profileData.preferences
        });

      if (interestsError) throw interestsError;

      toast({
        title: "Profile Completed!",
        description: "Your profile has been successfully set up. Welcome to Get Myself Help!",
      });

      navigate('/finder-profile');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to save profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return profileData.bio.length >= 50;
      case 2:
        return profileData.industry && profileData.career_level;
      case 3:
        return profileData.goals.length >= 20 && profileData.interests.length >= 3;
      case 4:
        return true;
      default:
        return false;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <User className="w-12 h-12 text-gmh-amber mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gmh-slate mb-2">Tell us about yourself</h2>
              <p className="text-muted-foreground">Help others understand who you are and what you're about</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="bio" className="text-gmh-slate font-medium">
                  Bio (Minimum 50 characters)
                </Label>
                <Textarea
                  id="bio"
                  placeholder="Share your background, current role, and what drives you professionally..."
                  value={profileData.bio}
                  onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                  rows={6}
                  className="bg-muted border-border"
                />
                <div className="text-sm text-muted-foreground mt-1">
                  {profileData.bio.length}/50 characters minimum
                </div>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg border border-border">
                <div className="flex items-start space-x-3">
                  <Upload className="w-5 h-5 text-gmh-amber mt-1" />
                  <div>
                    <h4 className="font-medium text-gmh-slate">Add a Profile Photo (Optional)</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Upload a professional photo to make your profile stand out
                    </p>
                    <Button variant="outline" size="sm">
                      Upload Photo
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Briefcase className="w-12 h-12 text-gmh-amber mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gmh-slate mb-2">Professional Background</h2>
              <p className="text-muted-foreground">Help us understand your industry and experience level</p>
            </div>

            <div className="grid gap-6">
              <div>
                <Label htmlFor="industry" className="text-gmh-slate font-medium">
                  Industry
                </Label>
                <Select value={profileData.industry} onValueChange={(value) => setProfileData(prev => ({ ...prev, industry: value }))}>
                  <SelectTrigger className="h-12 bg-muted border-border">
                    <SelectValue placeholder="Select your industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map((industry) => (
                      <SelectItem key={industry} value={industry.toLowerCase()}>
                        {industry}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="career_level" className="text-gmh-slate font-medium">
                  Career Level
                </Label>
                <Select value={profileData.career_level} onValueChange={(value) => setProfileData(prev => ({ ...prev, career_level: value }))}>
                  <SelectTrigger className="h-12 bg-muted border-border">
                    <SelectValue placeholder="Select your career level" />
                  </SelectTrigger>
                  <SelectContent>
                    {careerLevels.map((level) => (
                      <SelectItem key={level} value={level.toLowerCase().replace(' ', '_')}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Target className="w-12 h-12 text-gmh-amber mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gmh-slate mb-2">Goals & Interests</h2>
              <p className="text-muted-foreground">Define what you want to achieve and what interests you</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label htmlFor="goals" className="text-gmh-slate font-medium">
                  Professional Goals (Minimum 20 characters)
                </Label>
                <Textarea
                  id="goals"
                  placeholder="What are your short-term and long-term professional goals? What do you hope to achieve through mentorship?"
                  value={profileData.goals}
                  onChange={(e) => setProfileData(prev => ({ ...prev, goals: e.target.value }))}
                  rows={4}
                  className="bg-muted border-border"
                />
                <div className="text-sm text-muted-foreground mt-1">
                  {profileData.goals.length}/20 characters minimum
                </div>
              </div>

              <div>
                <Label className="text-gmh-slate font-medium">
                  Areas of Interest (Select at least 3)
                </Label>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  {interestOptions.map((interest) => (
                    <div key={interest} className="flex items-center space-x-2">
                      <Checkbox
                        id={interest}
                        checked={profileData.interests.includes(interest)}
                        onCheckedChange={() => handleInterestToggle(interest)}
                      />
                      <Label
                        htmlFor={interest}
                        className="text-sm cursor-pointer"
                      >
                        {interest}
                      </Label>
                    </div>
                  ))}
                </div>
                <div className="text-sm text-muted-foreground mt-2">
                  {profileData.interests.length}/3 interests minimum
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Star className="w-12 h-12 text-gmh-amber mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gmh-slate mb-2">Review & Complete</h2>
              <p className="text-muted-foreground">Review your profile information before completing setup</p>
            </div>

            <div className="space-y-4">
              <div className="bg-muted/50 p-4 rounded-lg border border-border">
                <h4 className="font-medium text-gmh-slate mb-2">Bio</h4>
                <p className="text-sm text-muted-foreground">{profileData.bio}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/50 p-4 rounded-lg border border-border">
                  <h4 className="font-medium text-gmh-slate mb-1">Industry</h4>
                  <p className="text-sm text-muted-foreground capitalize">{profileData.industry.replace('_', ' ')}</p>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg border border-border">
                  <h4 className="font-medium text-gmh-slate mb-1">Career Level</h4>
                  <p className="text-sm text-muted-foreground capitalize">{profileData.career_level.replace('_', ' ')}</p>
                </div>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg border border-border">
                <h4 className="font-medium text-gmh-slate mb-2">Goals</h4>
                <p className="text-sm text-muted-foreground">{profileData.goals}</p>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg border border-border">
                <h4 className="font-medium text-gmh-slate mb-2">Interests</h4>
                <div className="flex flex-wrap gap-2">
                  {profileData.interests.map((interest) => (
                    <Badge key={interest} variant="secondary" className="text-xs">
                      {interest}
                    </Badge>
                  ))}
                </div>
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
      <div className="w-full max-w-2xl space-y-4">
        {showDraftBanner && (
          <ResumeDraftBanner
            onResume={handleResumeDraft}
            onDiscard={handleDiscardDraft}
            lastSaved={lastSaved}
          />
        )}
        <Card className="shadow-elegant border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="text-center flex-1">
                <CardTitle className="text-2xl font-bold text-gmh-slate mb-2">
                  Complete Your Profile
                </CardTitle>
                <p className="text-muted-foreground">
                  Step {currentStep} of {totalSteps}
                </p>
              </div>
              <AutoSaveIndicator isSaving={isSaving} lastSaved={lastSaved} />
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
                      <span>Completing...</span>
                    </>
                  ) : (
                    <>
                      <span>Complete Profile</span>
                      <Star className="w-4 h-4" />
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

export default ProfileCompletionFlow;