import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Circle } from 'lucide-react';
import { OnboardingStepType } from './EnhancedOnboardingFlow';

interface ProfileCompletionTrackerProps {
  completedSteps: Set<OnboardingStepType>;
  totalSteps: number;
  className?: string;
}

export const ProfileCompletionTracker = ({ 
  completedSteps, 
  totalSteps, 
  className = '' 
}: ProfileCompletionTrackerProps) => {
  const completionPercentage = (completedSteps.size / totalSteps) * 100;

  const getCompletionColor = () => {
    if (completionPercentage >= 80) return 'text-green-600';
    if (completionPercentage >= 50) return 'text-blue-600';
    if (completionPercentage >= 25) return 'text-yellow-600';
    return 'text-gray-600';
  };

  const getCompletionMessage = () => {
    if (completionPercentage === 100) return 'Profile Complete!';
    if (completionPercentage >= 80) return 'Almost Done!';
    if (completionPercentage >= 50) return 'Making Progress';
    if (completionPercentage >= 25) return 'Getting Started';
    return 'Just Started';
  };

  return (
    <Card className={`w-64 ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gmh-slate">Profile Progress</span>
          <Badge 
            variant={completionPercentage === 100 ? "default" : "secondary"}
            className={completionPercentage === 100 ? "bg-green-100 text-green-700" : ""}
          >
            {Math.round(completionPercentage)}%
          </Badge>
        </div>
        
        <Progress value={completionPercentage} className="mb-2" />
        
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className={getCompletionColor()}>
            {getCompletionMessage()}
          </span>
          <span>
            {completedSteps.size} of {totalSteps} steps
          </span>
        </div>

        {completionPercentage < 100 && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Complete your profile to get better mentor matches and build trust with the community.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};