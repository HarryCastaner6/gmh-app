import React from 'react';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { Button } from '@/components/ui/button';
import { Play, HelpCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export const OnboardingTrigger = () => {
  const { user } = useAuth();
  const { startOnboarding, isCompleted } = useOnboarding();

  // Only show after onboarding is completed (for re-triggering tutorial)
  if (!user || !isCompleted) return null;

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={startOnboarding}
      className="fixed bottom-4 right-4 z-50 shadow-lg flex items-center gap-2"
    >
      <HelpCircle className="h-4 w-4" />
      Tutorial
    </Button>
  );
};