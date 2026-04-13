import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, ArrowLeft, CheckCircle, User, Video, Target, Brain, Sparkles, Shield } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';
import { WelcomeStep } from './steps/WelcomeStep';
import { AccountTypeStep } from './steps/AccountTypeStep';
import { VideoIntroStep } from './steps/VideoIntroStep';
import { IntentStatementStep } from './steps/IntentStatementStep';
import { ProfileBuilderStep } from './steps/ProfileBuilderStep';
import { AssessmentStep } from './steps/AssessmentStep';
import { CompletionStep } from './steps/CompletionStep';
import { IdentityVerificationStep } from './steps/IdentityVerificationStep';
import { ProfileCompletionTracker } from './ProfileCompletionTracker';

export type OnboardingStepType = 
  | 'welcome' 
  | 'account-type' 
  | 'profile-builder'
  | 'identity-verification'
  | 'video-intro' 
  | 'intent-statement' 
  | 'assessment' 
  | 'completion';

interface OnboardingStep {
  id: OnboardingStepType;
  title: string;
  description: string;
  icon: React.ReactNode;
  required: boolean;
  estimatedTime: string;
}

const onboardingSteps: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    description: 'Get started with Get Myself Help',
    icon: <Sparkles className="w-5 h-5" />,
    required: true,
    estimatedTime: '1 min'
  },
  {
    id: 'account-type',
    title: 'Account Type',
    description: 'Choose your role in our community',
    icon: <User className="w-5 h-5" />,
    required: true,
    estimatedTime: '1 min'
  },
  {
    id: 'profile-builder',
    title: 'Build Profile',
    description: 'Create your comprehensive profile',
    icon: <User className="w-5 h-5" />,
    required: true,
    estimatedTime: '5-7 min'
  },
  {
    id: 'identity-verification',
    title: 'Verify Identity',
    description: 'Verify your identity for trust',
    icon: <Shield className="w-5 h-5" />,
    required: false,
    estimatedTime: '2-3 min'
  },
  {
    id: 'video-intro',
    title: 'Video Introduction',
    description: 'Record a brief video introduction',
    icon: <Video className="w-5 h-5" />,
    required: false,
    estimatedTime: '3-5 min'
  },
  {
    id: 'intent-statement',
    title: 'Intent & Goals',
    description: 'Define your mentorship intentions',
    icon: <Target className="w-5 h-5" />,
    required: true,
    estimatedTime: '3-4 min'
  },
  {
    id: 'assessment',
    title: 'Matching Assessment',
    description: 'Complete compatibility assessments',
    icon: <Brain className="w-5 h-5" />,
    required: false,
    estimatedTime: '10-15 min'
  },
  {
    id: 'completion',
    title: 'All Set!',
    description: 'Your profile is ready',
    icon: <CheckCircle className="w-5 h-5" />,
    required: true,
    estimatedTime: '1 min'
  }
];

interface EnhancedOnboardingFlowProps {
  onComplete: () => void;
  initialStep?: OnboardingStepType;
}

export const EnhancedOnboardingFlow = ({ 
  onComplete, 
  initialStep = 'welcome' 
}: EnhancedOnboardingFlowProps) => {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const [currentStepIndex, setCurrentStepIndex] = useState(
    onboardingSteps.findIndex(step => step.id === initialStep)
  );
  const [completedSteps, setCompletedSteps] = useState<Set<OnboardingStepType>>(new Set());
  const [stepData, setStepData] = useState<Record<string, any>>({});
  const [isStepValid, setIsStepValid] = useState(false);

  const currentStep = onboardingSteps[currentStepIndex];
  const progress = ((currentStepIndex + 1) / onboardingSteps.length) * 100;

  useEffect(() => {
    // Check if user has already completed some steps based on their profile
    if (profile) {
      const completed = new Set<OnboardingStepType>();
      
      if (profile.account_type) completed.add('account-type');
      // Add more completion checks based on profile data
      
      setCompletedSteps(completed);
    }
  }, [profile]);

  const handleStepComplete = (stepData: any) => {
    setCompletedSteps(prev => new Set([...prev, currentStep.id]));
    setStepData(prev => ({ ...prev, [currentStep.id]: stepData }));
    
    if (currentStepIndex < onboardingSteps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      handleFlowComplete();
    }
  };

  const handleStepBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleStepSkip = () => {
    if (!currentStep.required) {
      if (currentStepIndex < onboardingSteps.length - 1) {
        setCurrentStepIndex(prev => prev + 1);
      } else {
        handleFlowComplete();
      }
    }
  };

  const handleFlowComplete = () => {
    // Mark onboarding as complete in localStorage or database
    if (user) {
      localStorage.setItem(`onboarding_completed_${user.id}`, 'true');
    }
    onComplete();
  };

  const renderCurrentStep = () => {
    const stepProps = {
      onComplete: handleStepComplete,
      onBack: currentStepIndex > 0 ? handleStepBack : undefined,
      onSkip: !currentStep.required ? handleStepSkip : undefined,
      stepData: stepData[currentStep.id],
      setIsValid: setIsStepValid,
      allStepData: stepData
    };

    switch (currentStep.id) {
      case 'welcome':
        return <WelcomeStep {...stepProps} />;
      case 'account-type':
        return <AccountTypeStep {...stepProps} />;
      case 'profile-builder':
        return <ProfileBuilderStep {...stepProps} />;
      case 'identity-verification':
        return <IdentityVerificationStep {...stepProps} />;
      case 'video-intro':
        return <VideoIntroStep {...stepProps} />;
      case 'intent-statement':
        return <IntentStatementStep {...stepProps} />;
      case 'assessment':
        return <AssessmentStep {...stepProps} />;
      case 'completion':
        return <CompletionStep {...stepProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="container mx-auto px-4 py-8">
        {/* Header with Progress */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gmh-slate">Welcome to Get Myself Help</h1>
              <p className="text-muted-foreground">Let's set up your profile in a few simple steps</p>
            </div>
            <ProfileCompletionTracker 
              completedSteps={completedSteps}
              totalSteps={onboardingSteps.filter(s => s.required).length}
            />
          </div>

          <Progress value={progress} className="mb-4" />
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Step {currentStepIndex + 1} of {onboardingSteps.length}:</span>
            <span className="font-medium">{currentStep.title}</span>
            <Badge variant="outline" className="ml-2">
              {currentStep.estimatedTime}
            </Badge>
            {!currentStep.required && (
              <Badge variant="secondary" className="ml-1">
                Optional
              </Badge>
            )}
          </div>
        </div>

        {/* Step Navigation */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="flex items-center justify-between bg-white rounded-lg p-4 shadow-sm border border-border">
            <div className="flex items-center gap-6 flex-1 overflow-x-auto">
              {onboardingSteps.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex items-center gap-2 whitespace-nowrap ${
                    index === currentStepIndex
                      ? 'text-gmh-amber'
                      : completedSteps.has(step.id)
                      ? 'text-green-600'
                      : 'text-muted-foreground'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index === currentStepIndex
                      ? 'bg-gmh-amber text-white'
                      : completedSteps.has(step.id)
                      ? 'bg-green-100 text-green-600'
                      : 'bg-gray-100'
                  }`}>
                    {completedSteps.has(step.id) ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      step.icon
                    )}
                  </div>
                  <span className="text-sm font-medium hidden sm:inline">
                    {step.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Current Step Content */}
        <div className="max-w-4xl mx-auto">
          {renderCurrentStep()}
        </div>
      </div>
    </div>
  );
};