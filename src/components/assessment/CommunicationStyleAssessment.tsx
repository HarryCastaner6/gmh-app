import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Users, Target, BarChart3, Sparkles } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface CommunicationStyle {
  id: 'direct' | 'collaborative' | 'supportive' | 'analytical' | 'expressive';
  name: string;
  description: string;
  icon: React.ReactNode;
  characteristics: string[];
}

const communicationStyles: CommunicationStyle[] = [
  {
    id: 'direct',
    name: 'Direct',
    description: 'Clear, concise, and straightforward communication',
    icon: <Target className="w-6 h-6" />,
    characteristics: ['Gets to the point quickly', 'Values efficiency', 'Prefers clear instructions', 'Task-focused']
  },
  {
    id: 'collaborative',
    name: 'Collaborative',
    description: 'Seeks input and builds consensus through discussion',
    icon: <Users className="w-6 h-6" />,
    characteristics: ['Includes others in decisions', 'Builds on ideas together', 'Values team input', 'Process-oriented']
  },
  {
    id: 'supportive',
    name: 'Supportive',
    description: 'Empathetic and encouraging approach to communication',
    icon: <MessageCircle className="w-6 h-6" />,
    characteristics: ['Shows empathy', 'Encourages others', 'Listens actively', 'Relationship-focused']
  },
  {
    id: 'analytical',
    name: 'Analytical',
    description: 'Data-driven and logical communication style',
    icon: <BarChart3 className="w-6 h-6" />,
    characteristics: ['Uses data and facts', 'Systematic approach', 'Detail-oriented', 'Evidence-based']
  },
  {
    id: 'expressive',
    name: 'Expressive',
    description: 'Enthusiastic and animated communication',
    icon: <Sparkles className="w-6 h-6" />,
    characteristics: ['Energetic delivery', 'Uses stories', 'Emotionally engaging', 'Creative approach']
  }
];

interface CommunicationStyleAssessmentProps {
  onComplete: (primaryStyle: string, secondaryStyle?: string) => void;
  onSkip?: () => void;
}

export const CommunicationStyleAssessment = ({ onComplete, onSkip }: CommunicationStyleAssessmentProps) => {
  const [selectedPrimary, setSelectedPrimary] = useState<string>('');
  const [selectedSecondary, setSelectedSecondary] = useState<string>('');
  const [step, setStep] = useState<'primary' | 'secondary'>('primary');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handlePrimarySelection = (styleId: string) => {
    setSelectedPrimary(styleId);
  };

  const handleSecondarySelection = (styleId: string) => {
    setSelectedSecondary(styleId);
  };

  const handleNext = () => {
    if (!selectedPrimary) return;
    setStep('secondary');
  };

  const handleSubmit = async () => {
    if (!user || !selectedPrimary) return;

    setIsSubmitting(true);
    try {
      // Clear existing communication style
      await supabase
        .from('user_communication_styles')
        .delete()
        .eq('user_id', user.id);

      // Insert new communication style
      const { error } = await supabase
        .from('user_communication_styles')
        .insert({
          user_id: user.id,
          primary_style: selectedPrimary as 'direct' | 'collaborative' | 'supportive' | 'analytical' | 'expressive',
          secondary_style: (selectedSecondary as 'direct' | 'collaborative' | 'supportive' | 'analytical' | 'expressive') || null
        });

      if (error) throw error;

      toast({
        title: "Communication Style Saved!",
        description: "Your communication preferences will help us match you with compatible mentors.",
      });

      onComplete(selectedPrimary, selectedSecondary);
    } catch (error) {
      console.error('Error saving communication style:', error);
      toast({
        title: "Error",
        description: "Failed to save your communication style. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableSecondaryStyles = communicationStyles.filter(style => style.id !== selectedPrimary);

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <div className="w-16 h-16 bg-gradient-hero rounded-full flex items-center justify-center mx-auto mb-4">
          <MessageCircle className="w-8 h-8 text-white" />
        </div>
        <CardTitle className="text-2xl text-gmh-slate">
          {step === 'primary' ? 'Primary Communication Style' : 'Secondary Communication Style'}
        </CardTitle>
        <p className="text-muted-foreground">
          {step === 'primary' 
            ? 'Select your primary communication style that best describes how you prefer to interact'
            : 'Optionally select a secondary style that also describes you (or skip this step)'
          }
        </p>
      </CardHeader>

      <CardContent>
        {step === 'primary' && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {communicationStyles.map((style) => (
              <Card
                key={style.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedPrimary === style.id
                    ? 'ring-2 ring-gmh-amber bg-muted'
                    : 'hover:bg-gray-50'
                }`}
                onClick={() => handlePrimarySelection(style.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="text-gmh-amber">
                      {style.icon}
                    </div>
                    <h3 className="font-semibold text-gmh-slate">{style.name}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {style.description}
                  </p>
                  <div className="space-y-1">
                    {style.characteristics.map((char, index) => (
                      <Badge key={index} variant="secondary" className="text-xs mr-1 mb-1">
                        {char}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {step === 'secondary' && (
          <div>
            <div className="mb-6 p-4 bg-muted rounded-lg">
              <h3 className="font-semibold text-gmh-slate mb-2">Your Primary Style:</h3>
              <div className="flex items-center gap-2">
                {communicationStyles.find(s => s.id === selectedPrimary)?.icon}
                <span className="font-medium">
                  {communicationStyles.find(s => s.id === selectedPrimary)?.name}
                </span>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
              {availableSecondaryStyles.map((style) => (
                <Card
                  key={style.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedSecondary === style.id
                      ? 'ring-2 ring-gmh-amber bg-muted'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleSecondarySelection(style.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="text-gmh-amber">
                        {style.icon}
                      </div>
                      <h3 className="font-semibold text-gmh-slate">{style.name}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {style.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between pt-6">
          <div>
            {step === 'secondary' && (
              <Button
                variant="outline"
                onClick={() => setStep('primary')}
              >
                Back
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            {onSkip && (
              <Button variant="ghost" onClick={onSkip}>
                Skip Assessment
              </Button>
            )}
            
            {step === 'primary' && (
              <Button
                onClick={handleNext}
                disabled={!selectedPrimary}
                variant="hero"
              >
                Next
              </Button>
            )}

            {step === 'secondary' && (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                variant="hero"
              >
                {isSubmitting ? 'Saving...' : 'Complete'}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};