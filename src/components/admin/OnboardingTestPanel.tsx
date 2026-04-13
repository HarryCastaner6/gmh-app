import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { GraduationCap, Users, Play, TestTube, AlertCircle, X, Sparkles } from 'lucide-react';
import { EnhancedOnboardingFlow } from '@/components/onboarding/EnhancedOnboardingFlow';
import { toast } from 'sonner';

type TestMode = 'finder' | 'mentor' | null;

export const OnboardingTestPanel = () => {
  const [isTestActive, setIsTestActive] = useState(false);
  const [testMode, setTestMode] = useState<TestMode>(null);

  const handleStartTest = (mode: TestMode) => {
    setTestMode(mode);
    setIsTestActive(true);
    toast.info(`Starting ${mode === 'finder' ? 'Finder' : 'Mentor'} onboarding test mode`, {
      description: 'This is a test walkthrough - no changes will be saved to your profile.'
    });
  };

  const handleTestComplete = () => {
    setIsTestActive(false);
    setTestMode(null);
    toast.success('Onboarding test completed!', {
      description: 'You have successfully walked through the onboarding flow.'
    });
  };

  const handleCloseTest = () => {
    setIsTestActive(false);
    setTestMode(null);
    toast.info('Test mode closed');
  };

  return (
    <>
      <Card className="border-amber-200/50 bg-gradient-to-br from-amber-50/80 to-orange-50/50 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
              <TestTube className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-xl flex items-center gap-2">
                Onboarding Test Mode
                <Badge className="bg-amber-100 text-amber-700 border-amber-200 font-medium">
                  Admin Only
                </Badge>
              </CardTitle>
              <CardDescription className="mt-1">
                Test the user onboarding experience without affecting your profile
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-start gap-3 p-4 bg-amber-100/60 rounded-xl border border-amber-200/50">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-amber-800 leading-relaxed">
              These tests allow you to experience the full onboarding flow as a new user would. 
              Changes made during testing will <strong>not</strong> be saved to your actual profile.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Finder Test */}
            <Card className="border-blue-200/60 bg-gradient-to-br from-white to-blue-50/50 hover:shadow-md transition-all duration-200 hover:border-blue-300">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg">
                    <GraduationCap className="w-8 h-8 text-white" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg text-foreground">Finder Onboarding</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Test the experience for someone looking for a mentor
                    </p>
                  </div>
                  <Button 
                    onClick={() => handleStartTest('finder')}
                    className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-md hover:shadow-lg transition-all duration-200"
                    size="lg"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Start Finder Test
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Mentor Test */}
            <Card className="border-purple-200/60 bg-gradient-to-br from-white to-purple-50/50 hover:shadow-md transition-all duration-200 hover:border-purple-300">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center shadow-lg">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg text-foreground">Mentor Onboarding</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Test the experience for someone becoming a mentor
                    </p>
                  </div>
                  <Button 
                    onClick={() => handleStartTest('mentor')}
                    className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all duration-200"
                    size="lg"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Start Mentor Test
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-2">
            <Sparkles className="w-3 h-3" />
            <span>Full onboarding flow takes approximately 15-20 minutes to complete</span>
          </div>
        </CardContent>
      </Card>

      {/* Full-screen Onboarding Test Modal */}
      <Dialog open={isTestActive} onOpenChange={(open) => !open && handleCloseTest()}>
        <DialogContent className="max-w-full h-full w-full m-0 p-0 rounded-none">
          <div className="relative h-full overflow-auto">
            {/* Test Mode Banner */}
            <div className="sticky top-0 z-50 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-3 flex items-center justify-between shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                  <TestTube className="w-4 h-4" />
                </div>
                <span className="font-semibold">
                  TEST MODE: {testMode === 'finder' ? 'Finder' : 'Mentor'} Onboarding
                </span>
                <Badge className="bg-white/20 text-white border-0 font-medium">
                  No changes will be saved
                </Badge>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleCloseTest}
                className="text-white hover:bg-white/20 font-medium"
              >
                <X className="w-4 h-4 mr-2" />
                Exit Test
              </Button>
            </div>

            {/* Onboarding Flow */}
            <div className="min-h-[calc(100vh-56px)]">
              <EnhancedOnboardingFlow 
                onComplete={handleTestComplete}
                initialStep="welcome"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
