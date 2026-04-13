import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Brain, MessageCircle, Eye, ArrowRight, CheckCircle } from 'lucide-react';
import { PersonalityAssessment } from './PersonalityAssessment';
import { CommunicationStyleAssessment } from './CommunicationStyleAssessment';
import { LearningModalityAssessment } from './LearningModalityAssessment';

interface AssessmentFlowProps {
  onComplete: () => void;
  onSkip?: () => void;
}

type AssessmentStep = 'intro' | 'personality' | 'communication' | 'learning' | 'complete';

export const AssessmentFlow = ({ onComplete, onSkip }: AssessmentFlowProps) => {
  const [currentStep, setCurrentStep] = useState<AssessmentStep>('intro');
  const [completedAssessments, setCompletedAssessments] = useState<Set<string>>(new Set());

  const assessments = [
    {
      id: 'personality',
      title: 'Personality Assessment',
      description: 'Understand your personality traits for better mentor matching',
      icon: Brain,
      estimatedTime: '5-7 minutes'
    },
    {
      id: 'communication',
      title: 'Communication Style',
      description: 'Identify how you prefer to communicate and learn',
      icon: MessageCircle,
      estimatedTime: '2-3 minutes'
    },
    {
      id: 'learning',
      title: 'Learning Preferences',
      description: 'Discover your preferred learning modalities',
      icon: Eye,
      estimatedTime: '3-4 minutes'
    }
  ];

  const getStepProgress = () => {
    const steps = ['intro', 'personality', 'communication', 'learning', 'complete'];
    return ((steps.indexOf(currentStep) + 1) / steps.length) * 100;
  };

  const handleAssessmentComplete = (assessmentId: string) => {
    setCompletedAssessments(prev => new Set([...prev, assessmentId]));
    
    if (assessmentId === 'personality') {
      setCurrentStep('communication');
    } else if (assessmentId === 'communication') {
      setCurrentStep('learning');
    } else if (assessmentId === 'learning') {
      setCurrentStep('complete');
    }
  };

  const handleStartAssessments = () => {
    setCurrentStep('personality');
  };

  const handleSkipAssessment = () => {
    if (currentStep === 'personality') {
      setCurrentStep('communication');
    } else if (currentStep === 'communication') {
      setCurrentStep('learning');
    } else if (currentStep === 'learning') {
      setCurrentStep('complete');
    }
  };

  const handleCompleteFlow = () => {
    onComplete();
  };

  if (currentStep === 'intro') {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="shadow-elegant">
          <CardHeader className="text-center bg-gradient-hero text-white rounded-t-lg">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-10 h-10 text-gmh-amber" />
            </div>
            <CardTitle className="text-3xl">Enhanced Matching Assessment</CardTitle>
            <p className="text-white/90 text-lg">
              Take our comprehensive assessment to get better mentor matches based on your personality, communication style, and learning preferences.
            </p>
            <Progress value={getStepProgress()} className="mt-4" />
          </CardHeader>

          <CardContent className="p-8">
            <div className="grid gap-6 md:grid-cols-3 mb-8">
              {assessments.map((assessment) => (
                <Card key={assessment.id} className="relative overflow-hidden border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                        <assessment.icon className="w-6 h-6 text-gmh-amber" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gmh-slate">{assessment.title}</h3>
                        <p className="text-xs text-muted-foreground">{assessment.estimatedTime}</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {assessment.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center space-y-4">
              <div className="bg-muted-light p-4 rounded-lg">
                <h4 className="font-semibold text-gmh-slate mb-2">Why take this assessment?</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Get 85% more accurate mentor matches</li>
                  <li>• See transparent match strength scores</li>
                  <li>• Connect with mentors who match your communication style</li>
                  <li>• Find mentors who teach in ways you learn best</li>
                </ul>
              </div>

              <div className="flex gap-4 justify-center">
                {onSkip && (
                  <Button variant="outline" onClick={onSkip} size="lg">
                    Skip Assessments
                  </Button>
                )}
                <Button onClick={handleStartAssessments} variant="hero" size="lg" className="flex items-center gap-2">
                  Start Assessment
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (currentStep === 'personality') {
    return (
      <div>
        <div className="max-w-4xl mx-auto mb-6">
          <Progress value={getStepProgress()} className="mb-2" />
          <p className="text-sm text-muted-foreground text-center">
            Step 1 of 3: Personality Assessment
          </p>
        </div>
        <PersonalityAssessment
          onComplete={() => handleAssessmentComplete('personality')}
          onSkip={handleSkipAssessment}
        />
      </div>
    );
  }

  if (currentStep === 'communication') {
    return (
      <div>
        <div className="max-w-4xl mx-auto mb-6">
          <Progress value={getStepProgress()} className="mb-2" />
          <p className="text-sm text-muted-foreground text-center">
            Step 2 of 3: Communication Style
          </p>
        </div>
        <CommunicationStyleAssessment
          onComplete={() => handleAssessmentComplete('communication')}
          onSkip={handleSkipAssessment}
        />
      </div>
    );
  }

  if (currentStep === 'learning') {
    return (
      <div>
        <div className="max-w-4xl mx-auto mb-6">
          <Progress value={getStepProgress()} className="mb-2" />
          <p className="text-sm text-muted-foreground text-center">
            Step 3 of 3: Learning Preferences
          </p>
        </div>
        <LearningModalityAssessment
          onComplete={() => handleAssessmentComplete('learning')}
          onSkip={handleSkipAssessment}
        />
      </div>
    );
  }

  if (currentStep === 'complete') {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-elegant text-center">
          <CardContent className="p-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            
            <h2 className="text-3xl font-bold text-gmh-slate mb-4">
              Assessment Complete!
            </h2>
            
            <p className="text-muted-foreground mb-6 leading-relaxed">
              Great job! Your assessment data has been saved and will now be used to provide you with 
              enhanced mentor matches. You'll see match strength scores and detailed compatibility 
              breakdowns for each mentor.
            </p>

            <div className="bg-muted-light p-4 rounded-lg mb-6">
              <h4 className="font-semibold text-gmh-slate mb-2">What's Next?</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Browse mentors with enhanced match scores</li>
                <li>• See personality and communication compatibility</li>
                <li>• Get personalized mentor recommendations</li>
                <li>• Start meaningful mentorship relationships</li>
              </ul>
            </div>

            <div className="flex items-center justify-center gap-2 mb-6 text-sm text-muted-foreground">
              <span>Completed assessments:</span>
              {assessments.map((assessment) => (
                <div key={assessment.id} className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>{assessment.title}</span>
                </div>
              ))}
            </div>

            <Button onClick={handleCompleteFlow} variant="hero" size="lg" className="flex items-center gap-2">
              Start Matching
              <ArrowRight className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
};