import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  target?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  action?: () => void;
}

interface OnboardingContextType {
  isActive: boolean;
  currentStep: number;
  steps: OnboardingStep[];
  startOnboarding: () => void;
  nextStep: () => void;
  prevStep: () => void;
  skipOnboarding: () => void;
  completeOnboarding: () => void;
  isCompleted: boolean;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
};

const onboardingSteps: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Get Myself Help!',
    description: 'Let\'s take a quick tour to help you get started on your mentorship journey.',
  },
  {
    id: 'navigation',
    title: 'Navigation Menu',
    description: 'Use the navigation menu to explore different sections of the platform.',
    target: '[data-onboarding="navigation"]',
    position: 'bottom',
  },
  {
    id: 'browse-mentors',
    title: 'Browse Pros',
    description: 'Discover experienced mentors in your field and connect with them.',
    target: '[data-onboarding="browse"]',
    position: 'bottom',
  },
  {
    id: 'profile',
    title: 'Your Profile',
    description: 'Complete your profile to get better mentor matches and build trust.',
    target: '[data-onboarding="profile"]',
    position: 'bottom',
  },
  {
    id: 'ai-matching',
    title: 'AI-Powered Matching',
    description: 'Let our AI help you find the perfect mentor based on your goals and preferences.',
    target: '[data-onboarding="ai-matching"]',
    position: 'bottom',
  },
  {
    id: 'scout-chat',
    title: 'Scout AI Assistant',
    description: 'Chat with Scout, your AI assistant, for guidance and support anytime.',
    target: '[data-onboarding="scout-chat"]',
    position: 'left',
  },
];

interface OnboardingProviderProps {
  children: ReactNode;
}

export const OnboardingProvider: React.FC<OnboardingProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (user) {
      // Check if user has completed onboarding
      const completed = localStorage.getItem(`onboarding_completed_${user.id}`);
      setIsCompleted(!!completed);
      
      // Auto-start onboarding for new users after a short delay
      if (!completed) {
        const timer = setTimeout(() => {
          setIsActive(true);
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [user]);

  const startOnboarding = () => {
    setIsActive(true);
    setCurrentStep(0);
  };

  const nextStep = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeOnboarding();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const skipOnboarding = () => {
    setIsActive(false);
    if (user) {
      localStorage.setItem(`onboarding_completed_${user.id}`, 'true');
      setIsCompleted(true);
    }
  };

  const completeOnboarding = () => {
    setIsActive(false);
    if (user) {
      localStorage.setItem(`onboarding_completed_${user.id}`, 'true');
      setIsCompleted(true);
    }
  };

  const value = {
    isActive,
    currentStep,
    steps: onboardingSteps,
    startOnboarding,
    nextStep,
    prevStep,
    skipOnboarding,
    completeOnboarding,
    isCompleted,
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
};