import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Users, Clock, Star, CheckCircle, AlertCircle } from "lucide-react";
import { useAnalytics } from "@/hooks/useAnalytics";

interface RSVPFormData {
  fullName: string;
  email: string;
  phone: string;
  interestLevel: 'high' | 'medium' | 'low';
  source: string;
  additionalInfo: string;
}

interface EnhancedRSVPFormProps {
  onSuccess?: (data: { positionInLine?: number }) => void;
}

export const EnhancedRSVPForm = ({ onSuccess }: EnhancedRSVPFormProps) => {
  const { trackEvent, trackUserAction } = useAnalytics();
  const [formData, setFormData] = useState<RSVPFormData>({
    fullName: "",
    email: "",
    phone: "",
    interestLevel: "high",
    source: "website",
    additionalInfo: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'form' | 'success' | 'error'>('form');
  const [positionInLine, setPositionInLine] = useState<number | null>(null);

  // Capture referral code from URL and track immediately
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    const referralCode = ref || localStorage.getItem('referralCode');
    
    if (ref) {
      localStorage.setItem('referralCode', ref);
      console.log('Captured referral code from URL:', ref);
      
      // Track the referral click immediately
      supabase.functions.invoke('track-referral-click', {
        body: {
          referralCode: ref,
          pageUrl: window.location.href
        }
      }).then(({ data, error }) => {
        if (error) {
          console.error('Error tracking referral click:', error);
        } else {
          console.log('Referral click tracked:', data);
        }
      });
    }

    // Track page view
    trackUserAction('pre_registration_form_viewed', {
      source: formData.source,
      referral_code: referralCode
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent multiple submissions
    if (isSubmitting || isLoading) {
      return;
    }
    
    if (!formData.fullName || !formData.email) {
      toast.error("Please fill in your name and email address.");
      return;
    }

    // Set both states immediately to prevent double clicks
    setIsSubmitting(true);
    setIsLoading(true);

    // Track submission attempt
    trackUserAction('pre_registration_submitted', {
      email: formData.email,
      interest_level: formData.interestLevel,
      source: formData.source
    });
    
    try {
      console.log('Submitting RSVP with data:', { email: formData.email, fullName: formData.fullName });

      // Get referral code if exists
      const referralCode = localStorage.getItem('referralCode');
      
      // First, add to waitlist
      const { data: waitlistResult, error: waitlistError } = await supabase.functions.invoke('manage-alpha-access', {
        body: {
          action: 'add-to-waitlist',
          email: formData.email,
          fullName: formData.fullName,
          interestLevel: formData.interestLevel,
          source: formData.source,
          referralCode: referralCode,
          utmData: {
            phone: formData.phone,
            additionalInfo: formData.additionalInfo
          }
        }
      });

      console.log('Waitlist response:', { waitlistResult, waitlistError });

      // When edge function returns 400, Supabase puts the body in waitlistResult AND creates an error
      // We need to check waitlistResult first for the actual error message
      if (waitlistError) {
        console.error('Waitlist error:', waitlistError);
        console.log('Result with error:', waitlistResult);
        
        // The actual error message is in waitlistResult even when there's an HTTP error
        if (waitlistResult?.message) {
          throw new Error(waitlistResult.message);
        }
        if (waitlistResult?.error) {
          throw new Error(waitlistResult.error);
        }
        
        // Fallback to generic error
        throw new Error('Failed to join waitlist');
      }

      // Check if the response indicates an error
      if (waitlistResult?.success === false) {
        throw new Error(waitlistResult?.message || waitlistResult?.error || 'Failed to join waitlist');
      }

      if (waitlistResult?.success) {
        // Track successful pre-registration
        trackUserAction('pre_registration_success', {
          email: formData.email,
          position_in_line: waitlistResult.positionInLine,
          referral_code: referralCode
        });

        // Also add to event RSVP
        const { error: rsvpError } = await supabase.from('event_rsvps').insert([{
          event_id: "alpha-launch-2025-09-24",
          email: formData.email,
          full_name: formData.fullName,
          phone: formData.phone,
          additional_info: formData.additionalInfo,
          status: 'confirmed'
        }]);

        if (rsvpError && !rsvpError.message.includes('duplicate')) {
          console.error('RSVP error:', rsvpError);
        }

        // Send RSVP data to GoHighLevel via Edge Function
        try {
          await supabase.functions.invoke('forward-webhook', {
            body: {
              url: 'https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/6bb8cfec-4daf-4fab-949b-c0a7fc68f660',
              payload: {
                type: 'rsvp_signup',
                timestamp: new Date().toISOString(),
                name: formData.fullName,
                email: formData.email,
                phone: formData.phone || null,
                event_id: "alpha-launch-2025-09-24",
                source: 'Get Myself Help Platform',
                interest_level: formData.interestLevel,
                referral_source: formData.source,
                additional_info: formData.additionalInfo,
                referral_code: referralCode
              }
            }
          });
        } catch (webhookError) {
          console.error('GoHighLevel webhook failed:', webhookError);
          // Don't fail the RSVP if webhook fails
        }

        // Referral tracking is now handled by manage-alpha-access function
        if (referralCode) {
          console.log('Pre-registration linked to referral:', referralCode);
        }

        setPositionInLine(waitlistResult.positionInLine);
        setStatus('success');
        toast.success("Pre-registered for launch! Check your email for confirmation.");
        
        onSuccess?.({ positionInLine: waitlistResult.positionInLine });
      } else {
        const errorMessage = waitlistResult?.message || waitlistResult?.error || 'Failed to join waitlist';
        console.error('Waitlist result error:', waitlistResult);
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      console.error('Error submitting RSVP:', error);

      // Track failed submission
      trackUserAction('pre_registration_failed', {
        email: formData.email,
        error_message: error.message
      });
      
      // Parse the specific error message
      let errorMessage = "Failed to process your request. Please try again.";
      let showAsSuccess = false;
      
      if (error.message) {
        if (error.message.includes('already on waitlist') || error.message.includes('already')) {
          errorMessage = "You're already on our waitlist! Check your email for updates.";
          showAsSuccess = true;
        } else if (error.message.includes('duplicate key') || error.message.includes('unique constraint')) {
          errorMessage = "This email is already registered. Check your inbox for confirmation.";
          showAsSuccess = true;
        } else if (error.message.includes('Email')) {
          errorMessage = error.message;
        }
      }
      
      // Show success state for duplicate registrations instead of error
      if (showAsSuccess) {
        setStatus('success');
        setPositionInLine(null);
        toast.success(errorMessage);
      } else {
        setStatus('error');
        toast.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof RSVPFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (status === 'success') {
    return (
      <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 shadow-elegant">
        <CardContent className="p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-green-800 mb-4">You're In! 🎉</h3>
          <p className="text-green-700 mb-4">
            Welcome to ALPHA Phase - Pre-Register for Launch
          </p>
          
          {positionInLine && (
            <div className="bg-green-100 border border-green-300 rounded-lg p-4 mb-4">
              <p className="text-green-800 font-semibold">
                You're #{positionInLine} in line for early access
              </p>
            </div>
          )}

          <div className="text-left bg-white/50 rounded-lg p-4 mb-4">
            <h4 className="font-semibold text-green-800 mb-2">What's Next:</h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>✅ Confirmation email sent to {formData.email}</li>
              <li>📅 Event details shared 24 hours before launch</li>
              <li>🎁 Priority access to partner benefits</li>
              <li>⚡ First to know when full registration opens</li>
            </ul>
          </div>

          <Button 
            onClick={() => window.location.href = '/'}
            className="bg-green-500 hover:bg-green-600 text-white"
          >
            Return to Home
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (status === 'error') {
    return (
      <Card className="border-2 border-red-200 bg-gradient-to-br from-red-50 to-pink-50 shadow-elegant">
        <CardContent className="p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-red-800 mb-4">Oops! Something went wrong</h3>
          <p className="text-red-700 mb-4">
            We couldn't process your request right now. Please try again or contact support.
          </p>
          <Button 
            onClick={() => {
              setStatus('form');
              setIsSubmitting(false);
              setIsLoading(false);
            }}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-gmh-amber/30 bg-gradient-to-br from-gmh-amber/5 to-gmh-slate/5 shadow-elegant">
      <CardHeader className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Users className="w-6 h-6 text-gmh-amber" />
          <Badge className="bg-gmh-amber text-white">ALPHA Phase</Badge>
        </div>
        <CardTitle className="text-2xl font-bold text-gmh-slate">
          Pre-Register for Launch Access
        </CardTitle>
        <CardDescription className="text-gmh-slate/80">
          Secure your spot for exclusive early access to Get Myself Help
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fullName" className="text-gmh-slate font-semibold">
                Full Name *
              </Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                placeholder="Enter your full name"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="email" className="text-gmh-slate font-semibold">
                Email Address *
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter your email"
                required
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone" className="text-gmh-slate font-semibold">
                Phone Number
              </Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Enter your phone number"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="interestLevel" className="text-gmh-slate font-semibold">
                Interest Level *
              </Label>
              <Select onValueChange={(value: 'high' | 'medium' | 'low') => handleInputChange('interestLevel', value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="How interested are you?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">🔥 Very Interested</SelectItem>
                  <SelectItem value="medium">👍 Moderately Interested</SelectItem>
                  <SelectItem value="low">🤔 Just Curious</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="source" className="text-gmh-slate font-semibold">
              How did you hear about us?
            </Label>
            <Select onValueChange={(value) => handleInputChange('source', value)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="website">Website</SelectItem>
                <SelectItem value="social_media">Social Media</SelectItem>
                <SelectItem value="referral">Friend/Colleague Referral</SelectItem>
                <SelectItem value="search">Search Engine</SelectItem>
                <SelectItem value="event">Event/Conference</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="additionalInfo" className="text-gmh-slate font-semibold">
              Questions or Comments
            </Label>
            <Textarea
              id="additionalInfo"
              value={formData.additionalInfo}
              onChange={(e) => handleInputChange('additionalInfo', e.target.value)}
              placeholder="Tell us what you're most excited about or any questions you have..."
              rows={3}
              className="mt-1"
            />
          </div>

          <div className="bg-gmh-amber/10 rounded-lg p-4 border border-gmh-amber/30">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-gmh-amber mt-0.5" />
              <div>
                <h4 className="font-semibold text-gmh-slate mb-1">What happens after you join:</h4>
                <ul className="text-sm text-gmh-slate/80 space-y-1">
                  <li>• Instant confirmation email with your waitlist position</li>
                  <li>• Priority notification when spots become available</li>
                  <li>• Exclusive partner benefits when you join</li>
                  <li>• Priority access when full registration opens Nov 9th</li>
                </ul>
              </div>
            </div>
          </div>

          <Button 
            type="submit"
            disabled={isLoading || isSubmitting}
            className="w-full bg-gmh-amber hover:bg-gmh-amber/90 text-white font-semibold py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {(isLoading || isSubmitting) ? "Pre-Registering..." : "🎯 Pre-Register for Launch"}
          </Button>
        </form>

        <div className="mt-6 p-4 bg-gmh-slate/5 rounded-lg border border-gmh-slate/20">
          <p className="text-sm text-gmh-slate/70 text-center">
            By joining the waitlist, you'll be among the first to know when Get Myself Help 
            launches and get priority access to partner benefits.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};