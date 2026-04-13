import React, { useEffect, useState } from 'react';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { X, ChevronLeft, ChevronRight, Play, SkipForward } from 'lucide-react';
import { cn } from '@/lib/utils';

export const OnboardingTutorial = () => {
  const {
    isActive,
    currentStep,
    steps,
    nextStep,
    prevStep,
    skipOnboarding,
    completeOnboarding,
  } = useOnboarding();

  const [highlightedElement, setHighlightedElement] = useState<HTMLElement | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });

  const currentStepData = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  useEffect(() => {
    if (!isActive || !currentStepData?.target) {
      setHighlightedElement(null);
      return;
    }

    const element = document.querySelector(currentStepData.target) as HTMLElement;
    if (element) {
      setHighlightedElement(element);
      
      // Calculate tooltip position
      const rect = element.getBoundingClientRect();
      const scrollY = window.scrollY;
      const scrollX = window.scrollX;
      
      let top = rect.top + scrollY;
      let left = rect.left + scrollX;

      switch (currentStepData.position) {
        case 'bottom':
          top = rect.bottom + scrollY + 10;
          left = rect.left + scrollX + rect.width / 2 - 200;
          break;
        case 'top':
          top = rect.top + scrollY - 10;
          left = rect.left + scrollX + rect.width / 2 - 200;
          break;
        case 'left':
          top = rect.top + scrollY + rect.height / 2 - 100;
          left = rect.left + scrollX - 410;
          break;
        case 'right':
          top = rect.top + scrollY + rect.height / 2 - 100;
          left = rect.right + scrollX + 10;
          break;
        default:
          top = rect.bottom + scrollY + 10;
          left = rect.left + scrollX;
      }

      setTooltipPosition({ top, left });

      // Scroll element into view
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isActive, currentStep, currentStepData]);

  if (!isActive) return null;

  const isWelcomeStep = currentStepData?.id === 'welcome';

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/50 z-[9998]" />
      
      {/* Highlight element */}
      {highlightedElement && !isWelcomeStep && (
        <div
          className="fixed z-[9999] ring-4 ring-primary ring-opacity-75 rounded-lg pointer-events-none"
          style={{
            top: highlightedElement.getBoundingClientRect().top + window.scrollY - 4,
            left: highlightedElement.getBoundingClientRect().left + window.scrollX - 4,
            width: highlightedElement.offsetWidth + 8,
            height: highlightedElement.offsetHeight + 8,
          }}
        />
      )}

      {/* Tutorial card */}
      <Card
        className={cn(
          "fixed z-[10000] w-96 shadow-2xl",
          isWelcomeStep
            ? "top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            : "max-w-sm"
        )}
        style={
          !isWelcomeStep
            ? {
                top: tooltipPosition.top,
                left: Math.max(10, Math.min(tooltipPosition.left, window.innerWidth - 410)),
              }
            : undefined
        }
      >
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="text-xs">
              Step {currentStep + 1} of {steps.length}
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              onClick={skipOnboarding}
              className="h-6 w-6"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <CardTitle className="text-lg">{currentStepData.title}</CardTitle>
          <Progress value={progress} className="h-2" />
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm leading-relaxed">
            {currentStepData.description}
          </p>

          <div className="flex items-center justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={prevStep}
              disabled={currentStep === 0}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={skipOnboarding}
                className="flex items-center gap-2"
              >
                <SkipForward className="h-4 w-4" />
                Skip
              </Button>
              <Button
                size="sm"
                onClick={currentStep === steps.length - 1 ? completeOnboarding : nextStep}
                className="flex items-center gap-2"
              >
                {currentStep === steps.length - 1 ? (
                  <>
                    <Play className="h-4 w-4" />
                    Get Started
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
};