import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowLeft, Users, GraduationCap, Heart, TrendingUp, BookOpen, Lightbulb } from 'lucide-react';
import { useProfile } from '@/contexts/ProfileContext';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

interface AccountTypeStepProps {
  onComplete: (data: any) => void;
  onBack?: () => void;
  setIsValid: (valid: boolean) => void;
}

export const AccountTypeStep = ({ onComplete, onBack, setIsValid }: AccountTypeStepProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setProfileType } = useProfile();
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    setIsValid(true); // Always valid since there's no selection needed
  }, [setIsValid]);

  const handleContinue = async () => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      // Everyone starts as finder
      setProfileType('finder');

      // Update the user's profile in the database
      const { error } = await supabase
        .from('profiles')
        .update({ 
          account_type: 'finder',
          is_mentor: false,
          is_pap_affiliate: true,
          pap_affiliate_id: user.email,
          pap_refid: user.email,
        })
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: "Welcome to Get Myself Help!",
        description: "You're all set up as a Finder. You can enable mentor features later in your profile.",
      });

      onComplete({ 
        account_type: 'finder', 
        is_mentor: false 
      });
    } catch (error) {
      console.error('Error updating account type:', error);
      toast({
        title: "Error",
        description: "Failed to complete setup. Please try again.",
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
          <CardTitle className="text-2xl text-gmh-slate mb-2">Welcome to Get Myself Help</CardTitle>
          <p className="text-muted-foreground mb-4">
            Everyone begins their journey as a Finder. Once your profile is created, you will have the option to also become a Mentor and set up your public profile.
          </p>
          <div className="bg-muted-light p-4 rounded-lg border border-gmh-amber/20">
            <p className="text-gmh-slate text-center font-medium text-sm">
              You're being set up as a Finder (Mentee) to start exploring mentorship opportunities. You can enable your Mentor profile later in settings.
            </p>
          </div>
        </CardHeader>

        <CardContent className="p-8">
          <div className="text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
              <GraduationCap className="w-10 h-10 text-blue-600" />
            </div>
            
            <div>
              <h3 className="text-xl font-bold text-gmh-slate mb-2">You're Starting as a Finder</h3>
              <p className="text-muted-foreground mb-6">
                This means you'll be able to connect with experienced mentors who can guide your growth and development.
              </p>
            </div>

            <div className="bg-muted-light p-4 rounded-lg">
              <h4 className="font-semibold text-gmh-slate mb-3">What you'll be able to do:</h4>
              <div className="grid gap-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-3 h-3" />
                  <span>Browse and connect with mentors</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-3 h-3" />
                  <span>Track your development progress</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-3 h-3" />
                  <span>Access learning resources</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3 h-3" />
                  <span>Join mentee communities</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
              <p className="text-blue-800 text-sm">
                <strong>How it works:</strong> First, you'll complete your Finder profile. After that, you can add a Mentor profile to share your expertise and guide others. You can switch between both modes anytime.
              </p>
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
              disabled={isSubmitting}
              variant="hero"
              className="flex items-center gap-2"
            >
              {isSubmitting ? 'Setting up...' : 'Continue as Finder'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};