import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CircleRequestData } from '../CircleRequestFlow';
import { ArrowLeft, Send, CheckCircle, Loader2, User, Circle, DollarSign, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface ConfirmationStepProps {
  formData: CircleRequestData;
  onComplete: (data: Partial<CircleRequestData>) => void;
  onBack?: () => void;
  onClose: () => void;
  onSubmit: () => void;
}

export const ConfirmationStep = ({ formData, onBack, onSubmit }: ConfirmationStepProps) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('guide_applications').insert({
        user_id: user.id,
        full_name: formData.full_name,
        email: formData.email,
        linkedin_url: formData.linkedin_url || null,
        bio: formData.bio,
        expertise_areas: formData.expertise_areas,
        years_of_experience: formData.years_of_experience,
        why_become_guide: formData.why_become_guide,
        proposed_circle_name: formData.proposed_circle_name,
        proposed_topic: formData.proposed_topic,
        proposed_description: formData.proposed_description,
        proposed_price_cents: formData.proposed_price_cents,
        proposed_max_members: formData.proposed_max_members,
        target_audience: formData.target_audience || null,
        unique_value_proposition: formData.unique_value_proposition || null,
        proposed_tags: formData.proposed_tags,
        status: 'pending',
      });

      if (error) throw error;

      setIsSubmitted(true);
      toast.success('Application submitted successfully!');
    } catch (error: any) {
      console.error('Error submitting application:', error);
      toast.error(error.message || 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="bg-white rounded-[22px] shadow-[0_14px_32px_rgba(0,0,0,0.06)] border border-[#E8E9F1] p-10 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-[hsl(240,92%,11%)] mb-3">
          Application Submitted!
        </h2>
        <p className="text-lg text-[hsl(237,17%,37%)] max-w-lg mx-auto mb-6">
          Thank you for applying to become a Circle Guide. Our team will review your application 
          and get back to you within <strong>48 hours</strong>.
        </p>

        <div className="p-5 rounded-2xl bg-[#FFF9EC] border border-[hsl(41,82%,52%)]/20 text-left max-w-md mx-auto mb-8">
          <h4 className="font-semibold text-[hsl(240,92%,11%)] mb-2">What happens next?</h4>
          <ul className="space-y-2 text-sm text-[hsl(237,17%,37%)]">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>We'll review your profile and Circle proposal</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>You'll receive an email notification about your application status</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Once approved, your Circle will be created and you can start inviting members</span>
            </li>
          </ul>
        </div>

        <Button
          onClick={onSubmit}
          className="px-8 rounded-full bg-[hsl(240,92%,11%)] hover:bg-[hsl(240,92%,15%)] text-white"
        >
          Back to Circles
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[22px] shadow-[0_14px_32px_rgba(0,0,0,0.06)] border border-[#E8E9F1] p-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-full flex items-center justify-center bg-green-100">
          <Send className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[hsl(240,92%,11%)]">Review Your Application</h2>
          <p className="text-[hsl(237,17%,37%)]">Make sure everything looks correct before submitting</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Your Profile Summary */}
        <div className="p-5 rounded-2xl bg-[#F8F8FC] border border-[#E8E9F1]">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-[hsl(240,92%,11%)]" />
            <h3 className="font-semibold text-[hsl(240,92%,11%)]">Your Profile</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-[hsl(237,17%,37%)]">Name</p>
              <p className="font-medium text-[hsl(240,92%,11%)]">{formData.full_name}</p>
            </div>
            <div>
              <p className="text-[hsl(237,17%,37%)]">Email</p>
              <p className="font-medium text-[hsl(240,92%,11%)]">{formData.email}</p>
            </div>
            <div>
              <p className="text-[hsl(237,17%,37%)]">Experience</p>
              <p className="font-medium text-[hsl(240,92%,11%)]">{formData.years_of_experience} years</p>
            </div>
            <div>
              <p className="text-[hsl(237,17%,37%)]">Expertise</p>
              <p className="font-medium text-[hsl(240,92%,11%)]">{formData.expertise_areas.join(', ')}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[hsl(237,17%,37%)]">Bio</p>
            <p className="text-sm text-[hsl(240,92%,11%)] mt-1">{formData.bio}</p>
          </div>
        </div>

        {/* Circle Proposal Summary */}
        <div className="p-5 rounded-2xl bg-[#FFF9EC] border border-[hsl(41,82%,52%)]/20">
          <div className="flex items-center gap-2 mb-4">
            <Circle className="w-5 h-5 text-[hsl(41,82%,52%)]" />
            <h3 className="font-semibold text-[hsl(240,92%,11%)]">Your Circle</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-[hsl(237,17%,37%)]">Circle Name</p>
              <p className="font-medium text-[hsl(240,92%,11%)]">{formData.proposed_circle_name}</p>
            </div>
            <div>
              <p className="text-[hsl(237,17%,37%)]">Topic</p>
              <p className="font-medium text-[hsl(240,92%,11%)]">{formData.proposed_topic}</p>
            </div>
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4 text-[hsl(41,82%,52%)]" />
              <p className="text-[hsl(237,17%,37%)]">Price</p>
              <p className="font-medium text-[hsl(240,92%,11%)]">${formData.proposed_price_cents / 100}/month</p>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4 text-[hsl(41,82%,52%)]" />
              <p className="text-[hsl(237,17%,37%)]">Max Members</p>
              <p className="font-medium text-[hsl(240,92%,11%)]">{formData.proposed_max_members}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[hsl(237,17%,37%)]">Description</p>
            <p className="text-sm text-[hsl(240,92%,11%)] mt-1">{formData.proposed_description}</p>
          </div>
          {formData.proposed_tags.length > 0 && (
            <div className="mt-4">
              <p className="text-[hsl(237,17%,37%)] mb-2">SmartTags</p>
              <div className="flex flex-wrap gap-2">
                {formData.proposed_tags.map((tag) => (
                  <span 
                    key={tag}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-[hsl(41,82%,52%)]/10 text-[hsl(38,65%,33%)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Agreement Notice */}
        <div className="p-4 rounded-xl bg-[#F3F4FB] text-sm text-[hsl(237,17%,37%)]">
          By submitting this application, you agree to our Guide Terms of Service and 
          commit to maintaining a supportive, professional community environment.
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between mt-8 pt-6 border-t border-[#E8E9F1]">
        <Button
          variant="ghost"
          onClick={onBack}
          disabled={isSubmitting}
          className="text-[hsl(237,17%,37%)]"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="px-8 rounded-full bg-[hsl(41,82%,52%)] hover:bg-[hsl(41,82%,45%)] text-white shadow-[0_8px_24px_rgba(234,170,33,0.3)]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              Submit Application
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
