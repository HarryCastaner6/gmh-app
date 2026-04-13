import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Eye, Headphones, Hand, PenTool } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface LearningModality {
  id: 'visual' | 'auditory' | 'kinesthetic' | 'reading_writing';
  name: string;
  description: string;
  icon: React.ReactNode;
  examples: string[];
}

const learningModalities: LearningModality[] = [
  {
    id: 'visual',
    name: 'Visual',
    description: 'Learning through seeing and visualizing',
    icon: <Eye className="w-8 h-8" />,
    examples: [
      'Diagrams and charts help me understand',
      'I prefer visual presentations',
      'I like to see examples and demonstrations',
      'Mind maps and flowcharts are useful'
    ]
  },
  {
    id: 'auditory',
    name: 'Auditory',
    description: 'Learning through listening and discussion',
    icon: <Headphones className="w-8 h-8" />,
    examples: [
      'I learn well from lectures and discussions',
      'I like to talk through problems',
      'Audio explanations help me understand',
      'I benefit from verbal feedback'
    ]
  },
  {
    id: 'kinesthetic',
    name: 'Kinesthetic',
    description: 'Learning through hands-on experience',
    icon: <Hand className="w-8 h-8" />,
    examples: [
      'I learn best by doing',
      'Hands-on activities engage me',
      'I need to practice to understand',
      'Real-world applications help me learn'
    ]
  },
  {
    id: 'reading_writing',
    name: 'Reading/Writing',
    description: 'Learning through text and written materials',
    icon: <PenTool className="w-8 h-8" />,
    examples: [
      'I prefer written instructions',
      'Taking notes helps me learn',
      'I like to read about topics in detail',
      'Written summaries are valuable'
    ]
  }
];

interface LearningModalityAssessmentProps {
  onComplete: (preferences: Record<string, number>) => void;
  onSkip?: () => void;
}

export const LearningModalityAssessment = ({ onComplete, onSkip }: LearningModalityAssessmentProps) => {
  const [preferences, setPreferences] = useState<Record<string, number>>({
    visual: 3,
    auditory: 3,
    kinesthetic: 3,
    reading_writing: 3
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handlePreferenceChange = (modalityId: string, value: number[]) => {
    setPreferences(prev => ({
      ...prev,
      [modalityId]: value[0]
    }));
  };

  const handleSubmit = async () => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      // Clear existing learning modalities
      await supabase
        .from('user_learning_modalities')
        .delete()
        .eq('user_id', user.id);

      // Insert new learning modalities
      const modalityData = Object.entries(preferences).map(([modality, strength]) => ({
        user_id: user.id,
        modality: modality as 'visual' | 'auditory' | 'kinesthetic' | 'reading_writing',
        preference_strength: strength
      }));

      const { error } = await supabase
        .from('user_learning_modalities')
        .insert(modalityData);

      if (error) throw error;

      toast({
        title: "Learning Preferences Saved!",
        description: "Your learning style will help us match you with mentors who teach in compatible ways.",
      });

      onComplete(preferences);
    } catch (error) {
      console.error('Error saving learning modalities:', error);
      toast({
        title: "Error",
        description: "Failed to save your learning preferences. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPreferenceLabel = (value: number) => {
    const labels = {
      1: 'Not at all',
      2: 'Slightly',
      3: 'Moderately',
      4: 'Very much',
      5: 'Extremely'
    };
    return labels[value as keyof typeof labels] || 'Moderately';
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <div className="w-16 h-16 bg-gradient-hero rounded-full flex items-center justify-center mx-auto mb-4">
          <Eye className="w-8 h-8 text-white" />
        </div>
        <CardTitle className="text-2xl text-gmh-slate">Learning Style Assessment</CardTitle>
        <p className="text-muted-foreground">
          Help us understand how you prefer to learn so we can match you with mentors who teach in compatible ways
        </p>
      </CardHeader>

      <CardContent className="space-y-8">
        {learningModalities.map((modality) => (
          <Card key={modality.id} className="p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="text-gmh-amber">
                {modality.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gmh-slate mb-2">
                  {modality.name} Learning
                </h3>
                <p className="text-muted-foreground mb-4">
                  {modality.description}
                </p>
                
                <div className="mb-6">
                  <p className="text-sm font-medium text-gmh-slate mb-2">Examples:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {modality.examples.map((example, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-gmh-amber rounded-full"></div>
                        {example}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gmh-slate">
                      How much does this describe your learning style?
                    </label>
                    <span className="text-sm font-medium text-gmh-amber">
                      {getPreferenceLabel(preferences[modality.id])}
                    </span>
                  </div>
                  
                  <Slider
                    value={[preferences[modality.id]]}
                    onValueChange={(value) => handlePreferenceChange(modality.id, value)}
                    min={1}
                    max={5}
                    step={1}
                    className="flex-1"
                  />
                  
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Not at all</span>
                    <span>Slightly</span>
                    <span>Moderately</span>
                    <span>Very much</span>
                    <span>Extremely</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}

        <div className="flex justify-between pt-6">
          <div></div>
          
          <div className="flex gap-2">
            {onSkip && (
              <Button variant="ghost" onClick={onSkip}>
                Skip Assessment
              </Button>
            )}
            
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              variant="hero"
            >
              {isSubmitting ? 'Saving...' : 'Complete Assessment'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};