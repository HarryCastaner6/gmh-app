import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Crown, Plus, X } from 'lucide-react';
import { Header } from '@/components/navigation/Header';
import { FooterSection } from '@/components/sections/FooterSection';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export default function FounderSignup() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    // Account creation
    email: '',
    password: '',
    confirmPassword: '',
    
    // Basic profile info
    fullName: '',
    phone: '',
    country: '',
    city: '',
    
    // Mentor profile data
    jobTitle: '',
    company: '',
    bio: '',
    yearsOfExperience: '',
    linkedinUrl: '',
    whyMentor: '',
    mentorshipApproach: '',
    achievements: '',
    certifications: '',
    availability: '',
    
    // Expertise areas
    expertiseAreas: [],
    customExpertise: '',
    
    // Terms
    agreeToTerms: false,
    agreeToFounderTerms: false,
  });
  
  const expertiseOptions = [
    'Leadership & Management',
    'Software Engineering',
    'Product Management',
    'Marketing & Growth',
    'Sales & Business Development',
    'Finance & Accounting',
    'Operations & Strategy',
    'Design & UX/UI',
    'Data Science & Analytics',
    'Entrepreneurship',
    'Career Transitions',
    'Work-Life Balance',
    'Diversity & Inclusion',
    'Public Speaking',
    'Networking',
    'Negotiation',
    'Team Building',
    'Innovation'
  ];
  
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const toggleExpertise = (expertise: string) => {
    setFormData(prev => ({
      ...prev,
      expertiseAreas: prev.expertiseAreas.includes(expertise)
        ? prev.expertiseAreas.filter(e => e !== expertise)
        : [...prev.expertiseAreas, expertise]
    }));
  };
  
  const addCustomExpertise = () => {
    if (formData.customExpertise.trim()) {
      setFormData(prev => ({
        ...prev,
        expertiseAreas: [...prev.expertiseAreas, prev.customExpertise.trim()],
        customExpertise: ''
      }));
    }
  };
  
  const removeExpertise = (expertise: string) => {
    setFormData(prev => ({
      ...prev,
      expertiseAreas: prev.expertiseAreas.filter(e => e !== expertise)
    }));
  };
  
  const validateForm = () => {
    if (!formData.email || !formData.password || !formData.fullName) {
      toast({
        title: "Missing Required Fields",
        description: "Please fill in all required fields (email, password, full name).",
        variant: "destructive",
      });
      return false;
    }
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      return false;
    }
    
    if (formData.password.length < 8) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 8 characters long.",
        variant: "destructive",
      });
      return false;
    }
    
    if (!formData.agreeToTerms || !formData.agreeToFounderTerms) {
      toast({
        title: "Agreement Required",
        description: "Please agree to all terms to continue.",
        variant: "destructive",
      });
      return false;
    }
    
    if (formData.expertiseAreas.length === 0) {
      toast({
        title: "Expertise Required",
        description: "Please select at least one area of expertise.",
        variant: "destructive",
      });
      return false;
    }
    
    return true;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      // 1. Create account with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            full_name: formData.fullName,
            phone: formData.phone,
            country: formData.country,
            city: formData.city,
            account_type: 'mentor',
            is_mentor: true,
          }
        }
      });
      
      if (authError) throw authError;
      if (!authData.user) throw new Error('No user created');

      // Ensure the user can act immediately: confirm email and sign in to obtain a session
      try {
        await supabase.rpc('confirm_user_email', { user_email: formData.email });
      } catch (e) {
        // non-critical; continue
      }

      const { error: signInError, data: signInData } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });
      if (signInError) throw signInError;

      const authedUserId = signInData.user?.id || authData.user.id;

      // 2. Update profile to mark as founder (as the authenticated user)
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          is_partner: true,
          membership_type: 'founder',
          mentor_verification_status: 'approved',
          is_mentor: true,
          verified_at: new Date().toISOString()
        })
        .eq('id', authedUserId);
      
      if (profileError) throw profileError;
      
      // 3. Create mentor verification record (pre-approved) as the authenticated user
      const { error: verificationError } = await supabase
        .from('mentor_verification_requests')
        .insert({
          user_id: authedUserId,
          full_name: formData.fullName,
          email: formData.email,
          bio: formData.bio,
          job_title: formData.jobTitle,
          company: formData.company,
          years_of_experience: parseInt(formData.yearsOfExperience) || 0,
          expertise_areas: formData.expertiseAreas,
          linkedin_url: formData.linkedinUrl,
          why_mentor: formData.whyMentor,
          mentorship_approach: formData.mentorshipApproach,
          achievements: formData.achievements,
          certifications: formData.certifications,
          availability: formData.availability,
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: authedUserId
        });
      
      if (verificationError) throw verificationError;
      
      toast({
        title: "Founder Account Created!",
        description: "Welcome to the Get Myself Help founding team! You can now access your profile and mentor dashboard.",
      });
      
      // Redirect to profile or dashboard
      navigate('/profile');
      
    } catch (error: any) {
      console.error('Error creating founder account:', error);
      toast({
        title: "Error Creating Account",
        description: error.message || "There was an error creating your founder account. Please try again. If this persists, try logging in first, then submit the form again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="flex justify-center items-center gap-2 mb-4">
              <Crown className="h-8 w-8 text-gmh-amber" />
              <h1 className="text-3xl font-bold">Join the Founding Team</h1>
            </div>
            <p className="text-lg text-muted-foreground">
              Create your founder account and mentor profile to join the Get Myself Help founding team.
            </p>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-gmh-amber" />
                Founder Registration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Account Creation Section */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Account Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        value={formData.fullName}
                        onChange={(e) => handleInputChange('fullName', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Password *</Label>
                      <Input
                        id="password"
                        type="password"
                        value={formData.password}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="confirmPassword">Confirm Password *</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        value={formData.country}
                        onChange={(e) => handleInputChange('country', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                
                {/* Professional Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Professional Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="jobTitle">Job Title</Label>
                      <Input
                        id="jobTitle"
                        value={formData.jobTitle}
                        onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="company">Company</Label>
                      <Input
                        id="company"
                        value={formData.company}
                        onChange={(e) => handleInputChange('company', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="yearsOfExperience">Years of Experience</Label>
                      <Select value={formData.yearsOfExperience} onValueChange={(value) => handleInputChange('yearsOfExperience', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select experience level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1-2 years</SelectItem>
                          <SelectItem value="3">3-5 years</SelectItem>
                          <SelectItem value="6">6-10 years</SelectItem>
                          <SelectItem value="11">11-15 years</SelectItem>
                          <SelectItem value="16">16+ years</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                      <Input
                        id="linkedinUrl"
                        value={formData.linkedinUrl}
                        onChange={(e) => handleInputChange('linkedinUrl', e.target.value)}
                        placeholder="https://linkedin.com/in/yourprofile"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Areas of Expertise */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Areas of Expertise *</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
                    {expertiseOptions.map((expertise) => (
                      <Button
                        key={expertise}
                        type="button"
                        variant={formData.expertiseAreas.includes(expertise) ? "default" : "outline"}
                        size="sm"
                        onClick={() => toggleExpertise(expertise)}
                        className="justify-start text-left h-auto py-2"
                      >
                        {expertise}
                      </Button>
                    ))}
                  </div>
                  
                  <div className="flex gap-2 mb-4">
                    <Input
                      placeholder="Add custom expertise area"
                      value={formData.customExpertise}
                      onChange={(e) => handleInputChange('customExpertise', e.target.value)}
                    />
                    <Button type="button" onClick={addCustomExpertise} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {formData.expertiseAreas.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.expertiseAreas.map((expertise) => (
                        <Badge key={expertise} variant="secondary" className="flex items-center gap-1">
                          {expertise}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeExpertise(expertise)}
                            className="h-4 w-4 p-0 hover:bg-transparent"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Business Profile Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Business Profile</h3>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={formData.bio}
                        onChange={(e) => handleInputChange('bio', e.target.value)}
                        placeholder="Tell us about yourself and your background..."
                        rows={3}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="whyMentor">Why do you want to mentor?</Label>
                      <Textarea
                        id="whyMentor"
                        value={formData.whyMentor}
                        onChange={(e) => handleInputChange('whyMentor', e.target.value)}
                        placeholder="Share your motivation for mentoring..."
                        rows={3}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="mentorshipApproach">Communication Approach</Label>
                      <Textarea
                        id="mentorshipApproach"
                        value={formData.mentorshipApproach}
                        onChange={(e) => handleInputChange('mentorshipApproach', e.target.value)}
                        placeholder="Describe your communication style and approach..."
                        rows={3}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="achievements">Key Achievements</Label>
                      <Textarea
                        id="achievements"
                        value={formData.achievements}
                        onChange={(e) => handleInputChange('achievements', e.target.value)}
                        placeholder="List your key professional achievements..."
                        rows={3}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="certifications">Certifications</Label>
                      <Textarea
                        id="certifications"
                        value={formData.certifications}
                        onChange={(e) => handleInputChange('certifications', e.target.value)}
                        placeholder="List any relevant certifications..."
                        rows={2}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="availability">Availability</Label>
                      <Select value={formData.availability} onValueChange={(value) => handleInputChange('availability', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your availability" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1-2 hours/week">1-2 hours per week</SelectItem>
                          <SelectItem value="3-5 hours/week">3-5 hours per week</SelectItem>
                          <SelectItem value="5+ hours/week">5+ hours per week</SelectItem>
                          <SelectItem value="flexible">Flexible schedule</SelectItem>
                          <SelectItem value="limited">Limited availability</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                
                {/* Terms and Agreements */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="agreeToTerms"
                      checked={formData.agreeToTerms}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, agreeToTerms: checked as boolean }))}
                    />
                    <Label htmlFor="agreeToTerms" className="text-sm">
                      I agree to the Get Myself Help Terms of Service and Privacy Policy
                    </Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="agreeToFounderTerms"
                      checked={formData.agreeToFounderTerms}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, agreeToFounderTerms: checked as boolean }))}
                    />
                    <Label htmlFor="agreeToFounderTerms" className="text-sm">
                      I understand and agree to the responsibilities of being a founding team member
                    </Label>
                  </div>
                </div>
                
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting ? 'Creating Account...' : 'Join as Partner'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <FooterSection />
    </div>
  );
}