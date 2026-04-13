import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Sparkles, Target, Users, Brain, Clock } from 'lucide-react';

interface WelcomeStepProps {
  onComplete: (data: any) => void;
  setIsValid: (valid: boolean) => void;
}

export const WelcomeStep = ({ onComplete, setIsValid }: WelcomeStepProps) => {
  useEffect(() => {
    setIsValid(true);
  }, [setIsValid]);

  const features = [
    {
      icon: Target,
      title: 'Personalized Matching',
      description: 'AI-powered algorithm finds mentors that fit your personality and goals'
    },
    {
      icon: Users,
      title: 'Global Community',
      description: 'Connect with mentors and peers from around the world'
    },
    {
      icon: Brain,
      title: 'Smart Assessments',
      description: 'Complete personality and learning style assessments for better matches'
    },
    {
      icon: Clock,
      title: 'Flexible Sessions',
      description: 'Schedule mentoring sessions that work with your availability'
    }
  ];

  const handleGetStarted = () => {
    onComplete({ timestamp: new Date().toISOString() });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="shadow-elegant border-border">
        <CardHeader className="text-center bg-gradient-hero text-white rounded-t-lg">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-10 h-10 text-gmh-amber" />
          </div>
          <CardTitle className="text-3xl mb-2">Welcome to Get Myself Help!</CardTitle>
          <p className="text-white/90 text-lg">
            Your journey to meaningful mentorship connections starts here. Let's create a profile 
            that helps you find the perfect mentor match.
          </p>
        </CardHeader>

        <CardContent className="p-8">
          <div className="grid gap-6 md:grid-cols-2 mb-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-border bg-muted-light/50">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gmh-amber rounded-full flex items-center justify-center flex-shrink-0">
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gmh-slate mb-2">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="bg-muted-light p-6 rounded-lg mb-8">
            <h3 className="font-semibold text-gmh-slate mb-3">What to Expect</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="w-8 h-6 flex items-center justify-center text-xs">1</Badge>
                <span>Choose your account type (Mentor or Mentee)</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="w-8 h-6 flex items-center justify-center text-xs">2</Badge>
                <span>Record a brief video introduction (optional)</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="w-8 h-6 flex items-center justify-center text-xs">3</Badge>
                <span>Define your mentorship goals and intentions</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="w-8 h-6 flex items-center justify-center text-xs">4</Badge>
                <span>Build your comprehensive profile</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="w-8 h-6 flex items-center justify-center text-xs">5</Badge>
                <span>Complete compatibility assessments (optional)</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="w-8 h-6 flex items-center justify-center text-xs">6</Badge>
                <span>Start connecting with your ideal matches!</span>
              </div>
            </div>
          </div>

          <div className="text-center">
            <p className="text-muted-foreground mb-6">
              The entire process takes about 15-20 minutes, but you can complete it at your own pace 
              and save progress along the way.
            </p>
            
            <Button 
              onClick={handleGetStarted}
              variant="hero" 
              size="lg" 
              className="flex items-center gap-2 mx-auto"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Button>

            <p className="text-xs text-muted-foreground mt-4">
              By continuing, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};