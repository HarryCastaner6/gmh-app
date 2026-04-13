import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowLeft, Brain, CheckCircle } from 'lucide-react';
import { AssessmentFlow } from '@/components/assessment/AssessmentFlow';

interface AssessmentStepProps {
  onComplete: (data: any) => void;
  onBack?: () => void;
  onSkip?: () => void;
  setIsValid: (valid: boolean) => void;
  stepData?: any;
}

export const AssessmentStep = ({ onComplete, onBack, onSkip, setIsValid }: AssessmentStepProps) => {
  const [showAssessment, setShowAssessment] = useState(false);
  const [assessmentCompleted, setAssessmentCompleted] = useState(false);

  const handleStartAssessment = () => {
    setShowAssessment(true);
  };

  const handleAssessmentComplete = () => {
    setAssessmentCompleted(true);
    setIsValid(true);
    onComplete({
      assessment_completed: true,
      timestamp: new Date().toISOString()
    });
  };

  const handleSkipAssessment = () => {
    onComplete({
      assessment_completed: false,
      skipped: true,
      timestamp: new Date().toISOString()
    });
  };

  if (showAssessment) {
    return (
      <AssessmentFlow 
        onComplete={handleAssessmentComplete}
        onSkip={handleSkipAssessment}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="shadow-elegant">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-hero rounded-full flex items-center justify-center mx-auto mb-4">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl text-gmh-slate mb-2">Enhanced Matching Assessments</CardTitle>
          <p className="text-muted-foreground">
            Complete our personality, communication, and learning style assessments to get 85% more accurate mentor matches.
          </p>
        </CardHeader>

        <CardContent className="p-8">
          <div className="bg-muted-light p-6 rounded-lg mb-8">
            <h3 className="font-semibold text-gmh-slate mb-4">What You'll Complete:</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gmh-amber rounded-full flex items-center justify-center text-white text-sm font-medium">1</div>
                <div>
                  <h4 className="font-medium text-gmh-slate">Personality Assessment</h4>
                  <p className="text-sm text-muted-foreground">Big Five personality traits (5-7 minutes)</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gmh-amber rounded-full flex items-center justify-center text-white text-sm font-medium">2</div>
                <div>
                  <h4 className="font-medium text-gmh-slate">Communication Style</h4>
                  <p className="text-sm text-muted-foreground">How you prefer to communicate (2-3 minutes)</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gmh-amber rounded-full flex items-center justify-center text-white text-sm font-medium">3</div>
                <div>
                  <h4 className="font-medium text-gmh-slate">Learning Preferences</h4>
                  <p className="text-sm text-muted-foreground">Your preferred learning modalities (3-4 minutes)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-subtle p-6 rounded-lg mb-8">
            <h3 className="font-semibold text-gmh-slate mb-3">Why Take These Assessments?</h3>
            <div className="grid gap-3 md:grid-cols-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Get mentors who match your personality</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>See transparent compatibility scores</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Find mentors who teach in your style</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Improve communication effectiveness</span>
              </div>
            </div>
          </div>

          <div className="text-center mb-8">
            <p className="text-muted-foreground mb-4">
              These assessments are optional but highly recommended. You can always complete them later from your profile settings.
            </p>
            <p className="text-sm text-muted-foreground">
              <strong>Total time:</strong> 10-15 minutes • <strong>Can be completed later:</strong> Yes
            </p>
          </div>

          <div className="flex justify-between items-center">
            {onBack && (
              <Button variant="outline" onClick={onBack} className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            )}
            
            <div className="flex items-center gap-4">
              {onSkip && (
                <Button variant="ghost" onClick={handleSkipAssessment}>
                  Skip for Now
                </Button>
              )}
              <Button
                onClick={handleStartAssessment}
                variant="hero"
                className="flex items-center gap-2"
              >
                Start Assessments
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};