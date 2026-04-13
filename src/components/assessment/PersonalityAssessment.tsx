import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';
import { Brain, ArrowRight, ArrowLeft } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface PersonalityQuestion {
  id: string;
  trait: 'extraversion' | 'agreeableness' | 'conscientiousness' | 'neuroticism' | 'openness';
  question: string;
  reverse?: boolean;
}

const personalityQuestions: PersonalityQuestion[] = [
  // Extraversion
  { id: 'e1', trait: 'extraversion', question: 'I am the life of the party' },
  { id: 'e2', trait: 'extraversion', question: 'I feel comfortable around people' },
  { id: 'e3', trait: 'extraversion', question: 'I start conversations' },
  { id: 'e4', trait: 'extraversion', question: 'I talk to a lot of different people at parties' },
  { id: 'e5', trait: 'extraversion', question: "I don't talk a lot", reverse: true },
  
  // Agreeableness
  { id: 'a1', trait: 'agreeableness', question: 'I feel empathy for those who are worse off than me' },
  { id: 'a2', trait: 'agreeableness', question: 'I make people feel at ease' },
  { id: 'a3', trait: 'agreeableness', question: 'I take time out for others' },
  { id: 'a4', trait: 'agreeableness', question: 'I feel others\' emotions' },
  { id: 'a5', trait: 'agreeableness', question: 'I am not really interested in others', reverse: true },
  
  // Conscientiousness
  { id: 'c1', trait: 'conscientiousness', question: 'I am always prepared' },
  { id: 'c2', trait: 'conscientiousness', question: 'I pay attention to details' },
  { id: 'c3', trait: 'conscientiousness', question: 'I get chores done right away' },
  { id: 'c4', trait: 'conscientiousness', question: 'I like order' },
  { id: 'c5', trait: 'conscientiousness', question: 'I make a mess of things', reverse: true },
  
  // Neuroticism (Emotional Stability)
  { id: 'n1', trait: 'neuroticism', question: 'I get stressed out easily' },
  { id: 'n2', trait: 'neuroticism', question: 'I worry about things' },
  { id: 'n3', trait: 'neuroticism', question: 'I am easily disturbed' },
  { id: 'n4', trait: 'neuroticism', question: 'I get upset easily' },
  { id: 'n5', trait: 'neuroticism', question: 'I am relaxed most of the time', reverse: true },
  
  // Openness
  { id: 'o1', trait: 'openness', question: 'I have a rich vocabulary' },
  { id: 'o2', trait: 'openness', question: 'I have a vivid imagination' },
  { id: 'o3', trait: 'openness', question: 'I have excellent ideas' },
  { id: 'o4', trait: 'openness', question: 'I am quick to understand things' },
  { id: 'o5', trait: 'openness', question: 'I have difficulty understanding abstract ideas', reverse: true },
];

interface PersonalityAssessmentProps {
  onComplete: (scores: Record<string, number>) => void;
  onSkip?: () => void;
}

export const PersonalityAssessment = ({ onComplete, onSkip }: PersonalityAssessmentProps) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const progress = ((currentQuestion + 1) / personalityQuestions.length) * 100;
  const question = personalityQuestions[currentQuestion];

  const handleAnswer = (value: string) => {
    const score = parseInt(value);
    setAnswers(prev => ({
      ...prev,
      [question.id]: question.reverse ? 6 - score : score
    }));
  };

  const handleNext = () => {
    if (currentQuestion < personalityQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const calculateTraitScores = () => {
    const traits = ['extraversion', 'agreeableness', 'conscientiousness', 'neuroticism', 'openness'];
    const scores: Record<string, number> = {};

    traits.forEach(trait => {
      const traitQuestions = personalityQuestions.filter(q => q.trait === trait);
      const traitAnswers = traitQuestions.map(q => answers[q.id] || 3);
      const average = traitAnswers.reduce((sum, score) => sum + score, 0) / traitAnswers.length;
      scores[trait] = Math.round(average);
    });

    return scores;
  };

  const handleSubmit = async () => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      const traitScores = calculateTraitScores();

      // Clear existing assessments
      await supabase
        .from('user_personality_assessments')
        .delete()
        .eq('user_id', user.id);

      // Insert new assessments
      const assessmentData = Object.entries(traitScores).map(([trait, score]) => ({
        user_id: user.id,
        personality_type: trait as 'extraversion' | 'agreeableness' | 'conscientiousness' | 'neuroticism' | 'openness',
        score: score
      }));

      const { error } = await supabase
        .from('user_personality_assessments')
        .insert(assessmentData);

      if (error) throw error;

      toast({
        title: "Assessment Complete!",
        description: "Your personality profile has been saved and will help us find better mentor matches.",
      });

      onComplete(traitScores);
    } catch (error) {
      console.error('Error saving personality assessment:', error);
      toast({
        title: "Error",
        description: "Failed to save your assessment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="w-16 h-16 bg-gradient-hero rounded-full flex items-center justify-center mx-auto mb-4">
          <Brain className="w-8 h-8 text-white" />
        </div>
        <CardTitle className="text-2xl text-gmh-slate">Personality Assessment</CardTitle>
        <Progress value={progress} className="mt-4" />
        <p className="text-sm text-muted-foreground mt-2">
          Question {currentQuestion + 1} of {personalityQuestions.length}
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gmh-slate mb-6">
            {question.question}
          </h3>

          <RadioGroup
            value={answers[question.id]?.toString() || ''}
            onValueChange={handleAnswer}
            className="grid grid-cols-5 gap-4"
          >
            {[
              { value: '1', label: 'Strongly Disagree' },
              { value: '2', label: 'Disagree' },
              { value: '3', label: 'Neutral' },
              { value: '4', label: 'Agree' },
              { value: '5', label: 'Strongly Agree' },
            ].map((option) => (
              <div key={option.value} className="flex flex-col items-center space-y-2">
                <RadioGroupItem value={option.value} id={option.value} />
                <Label 
                  htmlFor={option.value} 
                  className="text-xs text-center cursor-pointer leading-tight"
                >
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="flex justify-between pt-6">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </Button>

          <div className="flex gap-2">
            {onSkip && (
              <Button variant="ghost" onClick={onSkip}>
                Skip Assessment
              </Button>
            )}
            
            <Button
              onClick={handleNext}
              disabled={!answers[question.id] || isSubmitting}
              className="flex items-center gap-2"
              variant="hero"
            >
              {currentQuestion === personalityQuestions.length - 1 ? (
                isSubmitting ? 'Saving...' : 'Complete'
              ) : (
                <>
                  Next
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};