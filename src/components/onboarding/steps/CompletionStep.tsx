import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Sparkles, Target, Users, Brain, ArrowRight } from 'lucide-react';

interface CompletionStepProps {
  onComplete: (data: any) => void;
  allStepData?: any;
}

export const CompletionStep = ({ onComplete, allStepData }: CompletionStepProps) => {
  const accountType = allStepData?.['account-type']?.account_type || 'finder';
  const hasVideoIntro = allStepData?.['video-intro']?.hasVideo;
  const hasAssessment = allStepData?.['assessment']?.assessment_completed;

  const completedFeatures = [
    {
      icon: CheckCircle,
      title: 'Account Setup',
      description: `You're set up as a ${accountType === 'finder' ? 'mentee' : 'mentor'}`,
      completed: true
    },
    {
      icon: Target,
      title: 'Goals & Intentions',
      description: 'Your mentorship objectives are defined',
      completed: !!allStepData?.['intent-statement']
    },
    {
      icon: Users,
      title: 'Complete Profile',
      description: 'Your professional profile is ready',
      completed: !!allStepData?.['profile-builder']
    },
    {
      icon: Brain,
      title: 'Matching Assessments',
      description: hasAssessment ? 'Completed for enhanced matching' : 'Can be completed later',
      completed: hasAssessment,
      optional: true
    }
  ];

  const nextSteps = accountType === 'finder' ? [
    'Browse mentors with enhanced matching',
    'Use AI-powered mentor discovery',
    'Connect with compatible mentors',
    'Schedule your first mentoring session'
  ] : [
    'Complete mentor verification process',
    'Set up your mentoring availability',
    'Connect with potential mentees',
    'Start making an impact through mentoring'
  ];

  const handleGetStarted = () => {
    onComplete({
      onboarding_completed: true,
      completion_timestamp: new Date().toISOString(),
      features_completed: completedFeatures.filter(f => f.completed).length,
      total_features: completedFeatures.length
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="shadow-elegant">
        <CardHeader className="text-center bg-gradient-hero text-white rounded-t-lg">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-10 h-10 text-gmh-amber" />
          </div>
          <CardTitle className="text-3xl mb-2">Welcome to the Community!</CardTitle>
          <p className="text-white/90 text-lg">
            Your profile is complete and you're ready to start your mentorship journey.
          </p>
        </CardHeader>

        <CardContent className="p-8">
          {/* Completion Summary */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gmh-slate mb-4">What You've Completed</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {completedFeatures.map((feature, index) => (
                <Card key={index} className={`border-2 ${
                  feature.completed 
                    ? 'border-green-200 bg-green-50' 
                    : 'border-gray-200 bg-gray-50'
                }`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        feature.completed 
                          ? 'bg-green-100 text-green-600' 
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        <feature.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-gmh-slate">{feature.title}</h4>
                          {feature.optional && (
                            <Badge variant="outline" className="text-xs">Optional</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{feature.description}</p>
                        {feature.completed && (
                          <Badge variant="default" className="bg-green-100 text-green-700 mt-2">
                            ✓ Complete
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Profile Highlights */}
          <div className="bg-muted-light p-6 rounded-lg mb-8">
            <h3 className="font-semibold text-gmh-slate mb-3">Your Profile Highlights</h3>
            <div className="grid gap-4 md:grid-cols-2 text-sm">
              <div>
                <span className="font-medium text-gmh-slate">Account Type:</span>
                <span className="ml-2 capitalize">{accountType === 'finder' ? 'Mentee' : 'Mentor'}</span>
              </div>
              <div>
                <span className="font-medium text-gmh-slate">Profile Status:</span>
                <span className="ml-2 text-green-600">Complete</span>
              </div>
              {hasVideoIntro && (
                <div>
                  <span className="font-medium text-gmh-slate">Video Intro:</span>
                  <span className="ml-2 text-green-600">Added</span>
                </div>
              )}
              <div>
                <span className="font-medium text-gmh-slate">Enhanced Matching:</span>
                <span className="ml-2">{hasAssessment ? 'Enabled' : 'Available to complete'}</span>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gmh-slate mb-4">What's Next?</h3>
            <div className="space-y-3">
              {nextSteps.map((step, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-gmh-amber rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {index + 1}
                  </div>
                  <span className="text-muted-foreground">{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center">
            <p className="text-muted-foreground mb-6">
              You're all set! Start exploring the platform and connecting with 
              {accountType === 'finder' ? ' amazing mentors' : ' passionate mentees'} who can help you grow.
            </p>
            
            <Button 
              onClick={handleGetStarted}
              variant="hero" 
              size="lg" 
              className="flex items-center gap-2 mx-auto"
            >
              {accountType === 'finder' ? 'Start Finding Mentors' : 'Start Mentoring'}
              <ArrowRight className="w-4 h-4" />
            </Button>

            <p className="text-xs text-muted-foreground mt-4">
              You can always update your profile and complete additional assessments from your dashboard.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};