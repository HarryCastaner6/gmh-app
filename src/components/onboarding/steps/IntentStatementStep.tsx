import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowRight, ArrowLeft, Target, Clock, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

interface IntentStatementStepProps {
  onComplete: (data: any) => void;
  onBack?: () => void;
  setIsValid: (valid: boolean) => void;
  stepData?: any;
  allStepData?: any;
}

export const IntentStatementStep = ({ 
  onComplete, 
  onBack, 
  setIsValid, 
  stepData,
  allStepData 
}: IntentStatementStepProps) => {
  const [goals, setGoals] = useState(stepData?.goals || '');
  const [timeline, setTimeline] = useState(stepData?.timeline || '');
  const [commitment, setCommitment] = useState(stepData?.commitment || '');
  const [expectations, setExpectations] = useState<string[]>(stepData?.expectations || []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const accountType = allStepData?.['account-type']?.account_type || 'finder';

  useEffect(() => {
    const isValid = goals.trim().length >= 50 && timeline && commitment;
    setIsValid(isValid);
  }, [goals, timeline, commitment, setIsValid]);

  const timelineOptions = [
    { value: '1-3-months', label: '1-3 months' },
    { value: '3-6-months', label: '3-6 months' },
    { value: '6-12-months', label: '6-12 months' },
    { value: '1-2-years', label: '1-2 years' },
    { value: 'ongoing', label: 'Ongoing relationship' }
  ];

  const commitmentOptions = [
    { value: 'weekly', label: 'Weekly sessions' },
    { value: 'bi-weekly', label: 'Bi-weekly sessions' },
    { value: 'monthly', label: 'Monthly sessions' },
    { value: 'as-needed', label: 'As needed basis' },
    { value: 'project-based', label: 'Project-based' }
  ];

  const expectationOptions = accountType === 'finder' ? [
    'Career guidance and advice',
    'Skill development support',
    'Industry insights and networking',
    'Resume and interview preparation',
    'Leadership development',
    'Entrepreneurship guidance',
    'Work-life balance strategies',
    'Personal growth and confidence building'
  ] : [
    'Share industry knowledge',
    'Provide career guidance',
    'Help with skill development',
    'Offer networking opportunities',
    'Support goal achievement',
    'Share real-world experience',
    'Provide accountability',
    'Foster professional growth'
  ];

  const handleExpectationChange = (expectation: string, checked: boolean) => {
    if (checked) {
      setExpectations(prev => [...prev, expectation]);
    } else {
      setExpectations(prev => prev.filter(e => e !== expectation));
    }
  };

  const handleContinue = async () => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      // Save intent data to user_interests table
      const { error } = await supabase
        .from('user_interests')
        .upsert({
          user_id: user.id,
          goals: goals.trim(),
          preferences: {
            timeline,
            commitment,
            expectations,
            account_type: accountType
          }
        }, {
          onConflict: 'user_id'
        });

      if (error) throw error;

      toast({
        title: "Goals saved!",
        description: "Your mentorship intentions have been recorded.",
      });

      onComplete({
        goals: goals.trim(),
        timeline,
        commitment,
        expectations,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error saving intent statement:', error);
      toast({
        title: "Error",
        description: "Failed to save your goals. Please try again.",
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
            <Target className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl text-gmh-slate mb-2">
            {accountType === 'finder' ? 'Your Mentorship Goals' : 'Your Mentoring Intentions'}
          </CardTitle>
          <p className="text-muted-foreground">
            {accountType === 'finder' 
              ? 'Help us understand what you hope to achieve through mentorship'
              : 'Share how you want to contribute as a mentor'
            }
          </p>
        </CardHeader>

        <CardContent className="p-8 space-y-8">
          {/* Goals/Intentions */}
          <div className="space-y-4">
            <Label className="text-base font-semibold text-gmh-slate">
              {accountType === 'finder' 
                ? 'What are your main goals for mentorship?' 
                : 'What do you hope to achieve as a mentor?'
              }
            </Label>
            <Textarea
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              placeholder={accountType === 'finder' 
                ? "Describe what you want to accomplish, challenges you're facing, skills you want to develop, or career goals you're pursuing. Be specific about areas where you need guidance..."
                : "Share what drives you to mentor others, what expertise you want to share, and what impact you hope to make. Describe how you plan to help mentees grow..."
              }
              className="min-h-32"
              maxLength={1000}
            />
            <div className="flex justify-between items-center text-sm text-muted-foreground">
              <span>Minimum 50 characters</span>
              <span>{goals.length}/1000</span>
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-4">
            <Label className="text-base font-semibold text-gmh-slate flex items-center gap-2">
              <Clock className="w-4 h-4" />
              What's your ideal timeline?
            </Label>
            <RadioGroup value={timeline} onValueChange={setTimeline}>
              <div className="grid gap-3 md:grid-cols-2">
                {timelineOptions.map((option) => (
                  <div key={option.value} className="flex items-center space-x-2">
                    <RadioGroupItem value={option.value} id={option.value} />
                    <Label htmlFor={option.value} className="cursor-pointer">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>

          {/* Commitment Level */}
          <div className="space-y-4">
            <Label className="text-base font-semibold text-gmh-slate flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              How often would you like to connect?
            </Label>
            <RadioGroup value={commitment} onValueChange={setCommitment}>
              <div className="grid gap-3 md:grid-cols-2">
                {commitmentOptions.map((option) => (
                  <div key={option.value} className="flex items-center space-x-2">
                    <RadioGroupItem value={option.value} id={option.value} />
                    <Label htmlFor={option.value} className="cursor-pointer">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>

          {/* Expectations */}
          <div className="space-y-4">
            <Label className="text-base font-semibold text-gmh-slate">
              {accountType === 'finder' 
                ? 'What do you hope to get from mentorship?' 
                : 'How do you plan to support your mentees?'
              }
            </Label>
            <div className="grid gap-3 md:grid-cols-2">
              {expectationOptions.map((expectation) => (
                <div key={expectation} className="flex items-center space-x-2">
                  <Checkbox
                    id={expectation}
                    checked={expectations.includes(expectation)}
                    onCheckedChange={(checked) => 
                      handleExpectationChange(expectation, checked as boolean)
                    }
                  />
                  <Label htmlFor={expectation} className="cursor-pointer text-sm">
                    {expectation}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Preview */}
          {goals.length >= 50 && timeline && commitment && (
            <div className="bg-muted-light p-6 rounded-lg">
              <h4 className="font-semibold text-gmh-slate mb-3">Your Intent Summary</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p><strong>Goals:</strong> {goals.substring(0, 100)}...</p>
                <p><strong>Timeline:</strong> {timelineOptions.find(o => o.value === timeline)?.label}</p>
                <p><strong>Commitment:</strong> {commitmentOptions.find(o => o.value === commitment)?.label}</p>
                {expectations.length > 0 && (
                  <p><strong>Focus Areas:</strong> {expectations.slice(0, 3).join(', ')}{expectations.length > 3 ? '...' : ''}</p>
                )}
              </div>
            </div>
          )}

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
              disabled={goals.trim().length < 50 || !timeline || !commitment || isSubmitting}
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