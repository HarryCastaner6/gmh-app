import { useState, useEffect } from 'react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Sparkles, User, Circle, Send } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { WelcomeStep } from './steps/WelcomeStep';
import { GuideProfileStep } from './steps/GuideProfileStep';
import { CircleProposalStep } from './steps/CircleProposalStep';
import { ConfirmationStep } from './steps/ConfirmationStep';

export type RequestStepType = 
  | 'welcome' 
  | 'guide-profile' 
  | 'circle-proposal' 
  | 'confirmation';

interface RequestStep {
  id: RequestStepType;
  title: string;
  description: string;
  icon: React.ReactNode;
  estimatedTime: string;
}

const requestSteps: RequestStep[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    description: 'Learn about becoming a Circle Guide',
    icon: <Sparkles className="w-5 h-5" />,
    estimatedTime: '1 min'
  },
  {
    id: 'guide-profile',
    title: 'Your Profile',
    description: 'Tell us about your expertise',
    icon: <User className="w-5 h-5" />,
    estimatedTime: '3-5 min'
  },
  {
    id: 'circle-proposal',
    title: 'Your Circle',
    description: 'Propose your Circle concept',
    icon: <Circle className="w-5 h-5" />,
    estimatedTime: '3-5 min'
  },
  {
    id: 'confirmation',
    title: 'Submit',
    description: 'Review and submit your application',
    icon: <Send className="w-5 h-5" />,
    estimatedTime: '1 min'
  }
];

export interface CircleRequestData {
  // Guide Profile
  full_name: string;
  email: string;
  linkedin_url: string;
  bio: string;
  expertise_areas: string[];
  years_of_experience: string;
  why_become_guide: string;
  
  // Circle Proposal
  proposed_circle_name: string;
  proposed_topic: string;
  proposed_description: string;
  proposed_price_cents: number;
  proposed_max_members: number;
  target_audience: string;
  unique_value_proposition: string;
  proposed_tags: string[];
}

interface CircleRequestFlowProps {
  onComplete: () => void;
  onClose: () => void;
}

export const CircleRequestFlow = ({ onComplete, onClose }: CircleRequestFlowProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<RequestStepType>>(new Set());
  const [formData, setFormData] = useState<CircleRequestData>({
    full_name: '',
    email: user?.email || '',
    linkedin_url: '',
    bio: '',
    expertise_areas: [],
    years_of_experience: '',
    why_become_guide: '',
    proposed_circle_name: '',
    proposed_topic: '',
    proposed_description: '',
    proposed_price_cents: 9900,
    proposed_max_members: 9999,
    target_audience: '',
    unique_value_proposition: '',
    proposed_tags: [],
  });

  const currentStep = requestSteps[currentStepIndex];
  const progress = ((currentStepIndex + 1) / requestSteps.length) * 100;

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleStepComplete = (stepData: Partial<CircleRequestData>) => {
    setFormData(prev => ({ ...prev, ...stepData }));
    setCompletedSteps(prev => new Set([...prev, currentStep.id]));
    
    if (currentStepIndex < requestSteps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handleStepBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleFlowComplete = () => {
    onComplete();
  };

  const renderCurrentStep = () => {
    const stepProps = {
      formData,
      onComplete: handleStepComplete,
      onBack: currentStepIndex > 0 ? handleStepBack : undefined,
      onClose,
    };

    switch (currentStep.id) {
      case 'welcome':
        return <WelcomeStep {...stepProps} />;
      case 'guide-profile':
        return <GuideProfileStep {...stepProps} />;
      case 'circle-proposal':
        return <CircleProposalStep {...stepProps} />;
      case 'confirmation':
        return <ConfirmationStep {...stepProps} formData={formData} onSubmit={handleFlowComplete} />;
      default:
        return null;
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#FAFBFD]">
      <div className="container mx-auto px-4 py-8">
        {/* Header with Progress */}
        <div className="max-w-3xl mx-auto mb-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-[hsl(240,92%,11%)]">
              Request Your Circle
            </h1>
            <p className="text-[hsl(237,17%,37%)] mt-1">
              Share your expertise and build your own learning community
            </p>
          </div>

          <Progress value={progress} className="mb-4 h-2 bg-[#E8E9F1]" />
          
          <div className="flex items-center gap-2 text-sm text-[hsl(237,17%,37%)]">
            <span>Step {currentStepIndex + 1} of {requestSteps.length}:</span>
            <span className="font-medium text-[hsl(240,92%,11%)]">{currentStep.title}</span>
            <Badge variant="outline" className="ml-2 border-[hsl(41,82%,52%)]/30 text-[hsl(38,65%,33%)]">
              {currentStep.estimatedTime}
            </Badge>
          </div>
        </div>

        {/* Step Navigation */}
        <div className="max-w-3xl mx-auto mb-8">
          <div className="flex items-center justify-between bg-white rounded-2xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-[#E8E9F1]">
            <div className="flex items-center gap-6 flex-1 overflow-x-auto">
              {requestSteps.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex items-center gap-2 whitespace-nowrap transition-colors ${
                    index === currentStepIndex
                      ? 'text-[hsl(41,82%,52%)]'
                      : completedSteps.has(step.id)
                      ? 'text-green-600'
                      : 'text-[hsl(237,17%,37%)]/50'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                    index === currentStepIndex
                      ? 'bg-[hsl(41,82%,52%)] text-white shadow-[0_4px_12px_rgba(234,170,33,0.3)]'
                      : completedSteps.has(step.id)
                      ? 'bg-green-100 text-green-600'
                      : 'bg-[#F3F4FB]'
                  }`}>
                    {completedSteps.has(step.id) ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      step.icon
                    )}
                  </div>
                  <span className="text-sm font-medium hidden md:inline">
                    {step.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Current Step Content */}
        <div className="max-w-3xl mx-auto">
          {renderCurrentStep()}
        </div>
      </div>
    </div>
  );
};
