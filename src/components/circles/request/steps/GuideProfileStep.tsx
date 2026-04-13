import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CircleRequestData } from '../CircleRequestFlow';
import { ArrowLeft, ArrowRight, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

interface GuideProfileStepProps {
  formData: CircleRequestData;
  onComplete: (data: Partial<CircleRequestData>) => void;
  onBack?: () => void;
  onClose: () => void;
}

const expertiseOptions = [
  'Technology & Software',
  'Business & Entrepreneurship',
  'Marketing & Sales',
  'Finance & Investment',
  'Design & Creative',
  'Healthcare & Wellness',
  'Education & Coaching',
  'Leadership & Management',
  'Personal Development',
  'Real Estate',
  'Consulting',
  'Other'
];

export const GuideProfileStep = ({ formData, onComplete, onBack }: GuideProfileStepProps) => {
  const { user } = useAuth();
  const [localData, setLocalData] = useState({
    full_name: formData.full_name || '',
    email: formData.email || user?.email || '',
    linkedin_url: formData.linkedin_url || '',
    bio: formData.bio || '',
    expertise_areas: formData.expertise_areas || [],
    years_of_experience: formData.years_of_experience || '',
    why_become_guide: formData.why_become_guide || '',
  });

  // Load profile data if available
  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, email, bio, linkedin_url')
        .eq('id', user.id)
        .single();
      
      if (profile) {
        setLocalData(prev => ({
          ...prev,
          full_name: prev.full_name || profile.full_name || '',
          email: prev.email || profile.email || '',
          bio: prev.bio || profile.bio || '',
          linkedin_url: prev.linkedin_url || profile.linkedin_url || '',
        }));
      }
    };
    loadProfile();
  }, [user]);

  const handleExpertiseToggle = (expertise: string) => {
    setLocalData(prev => ({
      ...prev,
      expertise_areas: prev.expertise_areas.includes(expertise)
        ? prev.expertise_areas.filter(e => e !== expertise)
        : [...prev.expertise_areas, expertise]
    }));
  };

  const isValid = localData.full_name && 
    localData.bio.length >= 50 && 
    localData.expertise_areas.length > 0 && 
    localData.years_of_experience &&
    localData.why_become_guide.length >= 30;

  const handleContinue = () => {
    if (isValid) {
      onComplete(localData);
    }
  };

  return (
    <div className="bg-white rounded-[22px] shadow-[0_14px_32px_rgba(0,0,0,0.06)] border border-[#E8E9F1] p-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-full flex items-center justify-center"
          style={{
            background: "radial-gradient(circle at 25% 20%, #F9F9FF 0%, #215F8B 40%, #030636 100%)"
          }}
        >
          <User className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[hsl(240,92%,11%)]">Tell Us About You</h2>
          <p className="text-[hsl(237,17%,37%)]">Share your background and expertise</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Name & Email */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="full_name" className="text-[hsl(240,92%,11%)]">Full Name *</Label>
            <Input
              id="full_name"
              value={localData.full_name}
              onChange={(e) => setLocalData(prev => ({ ...prev, full_name: e.target.value }))}
              placeholder="Your full name"
              className="border-[#D7D9E6] focus:border-[hsl(41,82%,52%)] focus:ring-[hsl(41,82%,52%)]"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-[hsl(240,92%,11%)]">Email *</Label>
            <Input
              id="email"
              type="email"
              value={localData.email}
              onChange={(e) => setLocalData(prev => ({ ...prev, email: e.target.value }))}
              placeholder="your@email.com"
              className="border-[#D7D9E6] focus:border-[hsl(41,82%,52%)] focus:ring-[hsl(41,82%,52%)]"
            />
          </div>
        </div>

        {/* LinkedIn */}
        <div className="space-y-2">
          <Label htmlFor="linkedin_url" className="text-[hsl(240,92%,11%)]">LinkedIn Profile (optional)</Label>
          <Input
            id="linkedin_url"
            value={localData.linkedin_url}
            onChange={(e) => setLocalData(prev => ({ ...prev, linkedin_url: e.target.value }))}
            placeholder="https://linkedin.com/in/yourprofile"
            className="border-[#D7D9E6] focus:border-[hsl(41,82%,52%)] focus:ring-[hsl(41,82%,52%)]"
          />
        </div>

        {/* Bio */}
        <div className="space-y-2">
          <Label htmlFor="bio" className="text-[hsl(240,92%,11%)]">
            Professional Bio * <span className="text-[hsl(237,17%,37%)] font-normal">(minimum 50 characters)</span>
          </Label>
          <Textarea
            id="bio"
            value={localData.bio}
            onChange={(e) => setLocalData(prev => ({ ...prev, bio: e.target.value }))}
            placeholder="Tell us about your professional background, achievements, and what makes you uniquely qualified to guide others..."
            rows={4}
            className="border-[#D7D9E6] focus:border-[hsl(41,82%,52%)] focus:ring-[hsl(41,82%,52%)]"
          />
          <p className="text-xs text-[hsl(237,17%,37%)]">{localData.bio.length}/50 characters minimum</p>
        </div>

        {/* Expertise Areas */}
        <div className="space-y-3">
          <Label className="text-[hsl(240,92%,11%)]">Areas of Expertise * <span className="text-[hsl(237,17%,37%)] font-normal">(select all that apply)</span></Label>
          <div className="flex flex-wrap gap-2">
            {expertiseOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => handleExpertiseToggle(option)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  localData.expertise_areas.includes(option)
                    ? 'bg-[hsl(41,82%,52%)] text-white shadow-[0_4px_12px_rgba(234,170,33,0.25)]'
                    : 'bg-[#F3F4FB] text-[hsl(237,17%,37%)] hover:bg-[#E8E9F1]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Years of Experience */}
        <div className="space-y-2">
          <Label htmlFor="years_of_experience" className="text-[hsl(240,92%,11%)]">Years of Experience *</Label>
          <Select
            value={localData.years_of_experience}
            onValueChange={(value) => setLocalData(prev => ({ ...prev, years_of_experience: value }))}
          >
            <SelectTrigger className="border-[#D7D9E6] focus:ring-[hsl(41,82%,52%)]">
              <SelectValue placeholder="Select your experience level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1-2">1-2 years</SelectItem>
              <SelectItem value="3-5">3-5 years</SelectItem>
              <SelectItem value="6-10">6-10 years</SelectItem>
              <SelectItem value="11-15">11-15 years</SelectItem>
              <SelectItem value="16+">16+ years</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Why Become a Guide */}
        <div className="space-y-2">
          <Label htmlFor="why_become_guide" className="text-[hsl(240,92%,11%)]">
            Why do you want to become a Circle Guide? * <span className="text-[hsl(237,17%,37%)] font-normal">(minimum 30 characters)</span>
          </Label>
          <Textarea
            id="why_become_guide"
            value={localData.why_become_guide}
            onChange={(e) => setLocalData(prev => ({ ...prev, why_become_guide: e.target.value }))}
            placeholder="What motivates you to guide others? What unique perspective can you offer?"
            rows={3}
            className="border-[#D7D9E6] focus:border-[hsl(41,82%,52%)] focus:ring-[hsl(41,82%,52%)]"
          />
          <p className="text-xs text-[hsl(237,17%,37%)]">{localData.why_become_guide.length}/30 characters minimum</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between mt-8 pt-6 border-t border-[#E8E9F1]">
        <Button
          variant="ghost"
          onClick={onBack}
          className="text-[hsl(237,17%,37%)]"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!isValid}
          className="px-6 rounded-full bg-[hsl(240,92%,11%)] hover:bg-[hsl(240,92%,15%)] text-white disabled:opacity-50"
        >
          Continue
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};
