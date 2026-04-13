import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowRight, ArrowLeft, User, Upload, X, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

interface ProfileBuilderStepProps {
  onComplete: (data: any) => void;
  onBack?: () => void;
  setIsValid: (valid: boolean) => void;
  stepData?: any;
  allStepData?: any;
}

export const ProfileBuilderStep = ({ 
  onComplete, 
  onBack, 
  setIsValid, 
  stepData,
  allStepData 
}: ProfileBuilderStepProps) => {
  const [formData, setFormData] = useState({
    full_name: stepData?.full_name || '',
    bio: stepData?.bio || '',
    phone: stepData?.phone || '',
    country: stepData?.country || '',
    city: stepData?.city || '',
    language: stepData?.language || 'english',
    industry: stepData?.industry || '',
    career_level: stepData?.career_level || '',
    interests: stepData?.interests || [],
    skills: stepData?.skills || [],
    avatar_url: stepData?.avatar_url || ''
  });
  
  const [customInterest, setCustomInterest] = useState('');
  const [customSkill, setCustomSkill] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const accountType = allStepData?.['account-type']?.account_type || 'finder';

  useEffect(() => {
    const isValid = 
      formData.full_name.trim().length >= 2 &&
      formData.bio.trim().length >= 50 &&
      formData.country &&
      formData.industry &&
      formData.career_level;
    setIsValid(isValid);
  }, [formData, setIsValid]);

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Marketing',
    'Consulting', 'Engineering', 'Design', 'Sales', 'Operations',
    'Human Resources', 'Legal', 'Media', 'Non-profit', 'Government',
    'Real Estate', 'Retail', 'Manufacturing', 'Other'
  ];

  const careerLevels = [
    'Student/Recent Graduate',
    'Entry Level (0-2 years)',
    'Mid-Level (3-7 years)',
    'Senior Level (8-15 years)',
    'Executive Level (15+ years)',
    'Entrepreneur/Founder',
    'Career Changer'
  ];

  const commonInterests = [
    'Leadership Development', 'Career Advancement', 'Technical Skills',
    'Entrepreneurship', 'Work-Life Balance', 'Networking',
    'Public Speaking', 'Team Management', 'Strategic Planning',
    'Innovation', 'Digital Transformation', 'Data Analytics',
    'Product Management', 'Business Development', 'Personal Branding'
  ];

  const commonSkills = [
    'Communication', 'Project Management', 'Leadership', 'Problem Solving',
    'Data Analysis', 'Strategic Thinking', 'Creativity', 'Adaptability',
    'Time Management', 'Negotiation', 'Presentation', 'Mentoring',
    'Coaching', 'Team Building', 'Decision Making'
  ];

  const countries = [
    'United States', 'Canada', 'United Kingdom', 'Germany', 'France',
    'Australia', 'Netherlands', 'Sweden', 'Singapore', 'India',
    'Brazil', 'Mexico', 'Spain', 'Italy', 'Japan', 'Other'
  ];

  const languages = [
    { value: 'english', label: 'English' },
    { value: 'spanish', label: 'Spanish' },
    { value: 'french', label: 'French' },
    { value: 'german', label: 'German' },
    { value: 'portuguese', label: 'Portuguese' },
    { value: 'mandarin', label: 'Mandarin' },
    { value: 'other', label: 'Other' }
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleInterestToggle = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleSkillToggle = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const addCustomInterest = () => {
    if (customInterest.trim() && !formData.interests.includes(customInterest.trim())) {
      setFormData(prev => ({
        ...prev,
        interests: [...prev.interests, customInterest.trim()]
      }));
      setCustomInterest('');
    }
  };

  const addCustomSkill = () => {
    if (customSkill.trim() && !formData.skills.includes(customSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, customSkill.trim()]
      }));
      setCustomSkill('');
    }
  };

  const removeInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  const removeSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  const handleContinue = async () => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      // Update main profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name.trim(),
          bio: formData.bio.trim(),
          phone: formData.phone || null,
          country: formData.country,
          city: formData.city || null,
          language: formData.language,
          avatar_url: formData.avatar_url || null
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      // Update/insert user interests
      const { error: interestsError } = await supabase
        .from('user_interests')
        .upsert({
          user_id: user.id,
          industry: formData.industry,
          career_level: formData.career_level,
          interests: formData.interests,
          preferences: {
            skills: formData.skills,
            ...stepData?.preferences
          }
        }, {
          onConflict: 'user_id'
        });

      if (interestsError) throw interestsError;

      toast({
        title: "Profile saved!",
        description: "Your profile information has been updated successfully.",
      });

      onComplete({
        ...formData,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Error",
        description: "Failed to save your profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="shadow-elegant">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-hero rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl text-gmh-slate mb-2">Build Your Profile</CardTitle>
          <p className="text-muted-foreground">
            Create a comprehensive profile that showcases who you are and what you're looking for.
          </p>
        </CardHeader>

        <CardContent className="p-8 space-y-8">
          {/* Basic Information */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name *</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => handleInputChange('full_name', e.target.value)}
                placeholder="Your full name"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio">About You *</Label>
            <Textarea
              id="bio"
              value={formData.bio}
              onChange={(e) => handleInputChange('bio', e.target.value)}
              placeholder={accountType === 'finder' 
                ? "Tell us about yourself, your background, current situation, and what you're passionate about. This helps mentors understand who you are and how they can best support you..."
                : "Share your professional background, expertise, and what motivates you to mentor others. Describe your experience and the unique value you bring to mentoring relationships..."
              }
              className="min-h-32"
              maxLength={1000}
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Minimum 50 characters</span>
              <span>{formData.bio.length}/1000</span>
            </div>
          </div>

          {/* Location and Language */}
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="country">Country *</Label>
              <Select value={formData.country} onValueChange={(value) => handleInputChange('country', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map(country => (
                    <SelectItem key={country} value={country}>{country}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                placeholder="Your city"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="language">Primary Language *</Label>
              <Select value={formData.language} onValueChange={(value) => handleInputChange('language', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {languages.map(lang => (
                    <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Professional Information */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="industry">Industry *</Label>
              <Select value={formData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  {industries.map(industry => (
                    <SelectItem key={industry} value={industry}>{industry}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="career_level">Career Level *</Label>
              <Select value={formData.career_level} onValueChange={(value) => handleInputChange('career_level', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select career level" />
                </SelectTrigger>
                <SelectContent>
                  {careerLevels.map(level => (
                    <SelectItem key={level} value={level}>{level}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Interests */}
          <div className="space-y-4">
            <Label>Areas of Interest</Label>
            <div className="flex flex-wrap gap-2">
              {commonInterests.map(interest => (
                <Badge
                  key={interest}
                  variant={formData.interests.includes(interest) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => handleInterestToggle(interest)}
                >
                  {interest}
                </Badge>
              ))}
            </div>
            
            {/* Selected Interests */}
            {formData.interests.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm">Selected Interests:</Label>
                <div className="flex flex-wrap gap-2">
                  {formData.interests.map(interest => (
                    <Badge key={interest} variant="default" className="flex items-center gap-1">
                      {interest}
                      <X 
                        className="w-3 h-3 cursor-pointer" 
                        onClick={() => removeInterest(interest)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {/* Custom Interest */}
            <div className="flex gap-2">
              <Input
                value={customInterest}
                onChange={(e) => setCustomInterest(e.target.value)}
                placeholder="Add custom interest"
                onKeyPress={(e) => e.key === 'Enter' && addCustomInterest()}
              />
              <Button type="button" variant="outline" onClick={addCustomInterest}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Skills */}
          <div className="space-y-4">
            <Label>Skills & Strengths</Label>
            <div className="flex flex-wrap gap-2">
              {commonSkills.map(skill => (
                <Badge
                  key={skill}
                  variant={formData.skills.includes(skill) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => handleSkillToggle(skill)}
                >
                  {skill}
                </Badge>
              ))}
            </div>
            
            {/* Selected Skills */}
            {formData.skills.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm">Selected Skills:</Label>
                <div className="flex flex-wrap gap-2">
                  {formData.skills.map(skill => (
                    <Badge key={skill} variant="default" className="flex items-center gap-1">
                      {skill}
                      <X 
                        className="w-3 h-3 cursor-pointer" 
                        onClick={() => removeSkill(skill)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {/* Custom Skill */}
            <div className="flex gap-2">
              <Input
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                placeholder="Add custom skill"
                onKeyPress={(e) => e.key === 'Enter' && addCustomSkill()}
              />
              <Button type="button" variant="outline" onClick={addCustomSkill}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex justify-between items-center">
            {onBack && (
              <Button variant="outline" onClick={onBack} className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            )}
            
            <div className="flex-1"></div>
            
            <Button
              onClick={handleContinue}
              disabled={
                formData.full_name.trim().length < 2 ||
                formData.bio.trim().length < 50 ||
                !formData.country ||
                !formData.industry ||
                !formData.career_level ||
                isSubmitting
              }
              variant="hero"
              className="flex items-center gap-2"
            >
              {isSubmitting ? 'Saving...' : 'Continue'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};