import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Star, X, Send, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface FeedbackPrompt {
  id: string;
  trigger: string;
  title: string;
  description: string;
  type: 'rating' | 'text' | 'quick';
  delay?: number;
}

const feedbackPrompts: FeedbackPrompt[] = [
  {
    id: 'page_exit',
    trigger: 'page_exit',
    title: 'Quick Feedback',
    description: 'How was your experience on this page?',
    type: 'quick',
  },
  {
    id: 'browse_mentors',
    trigger: 'browse_interaction',
    title: 'Mentor Browse Experience',
    description: 'How easy was it to find relevant mentors?',
    type: 'rating',
    delay: 30000, // 30 seconds
  },
  {
    id: 'ai_interaction',
    trigger: 'ai_chat',
    title: 'Scout AI Feedback',
    description: 'How helpful was Scout in assisting you?',
    type: 'rating',
    delay: 60000, // 1 minute
  },
  {
    id: 'onboarding_complete',
    trigger: 'onboarding_done',
    title: 'Onboarding Experience',
    description: 'Tell us about your onboarding experience',
    type: 'text',
  },
];

export const AutoFeedbackCollector = () => {
  const [activeFeedback, setActiveFeedback] = useState<FeedbackPrompt | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [rating, setRating] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const { user } = useAuth();

  const trackPageTime = () => {
    const startTime = Date.now();
    
    return () => {
      const timeSpent = Date.now() - startTime;
      
      // Show feedback prompt if user spent more than 2 minutes on page
      if (timeSpent > 120000 && !localStorage.getItem(`feedback_shown_${window.location.pathname}`)) {
        const prompt = feedbackPrompts.find(p => p.trigger === 'page_exit');
        if (prompt) {
          setActiveFeedback(prompt);
          setIsVisible(true);
          localStorage.setItem(`feedback_shown_${window.location.pathname}`, 'true');
        }
      }
    };
  };

  useEffect(() => {
    if (!user) return;

    const cleanup = trackPageTime();
    
    // Set up other feedback triggers
    const timers: NodeJS.Timeout[] = [];
    
    feedbackPrompts.forEach(prompt => {
      if (prompt.delay) {
        const timer = setTimeout(() => {
          if (!localStorage.getItem(`feedback_${prompt.id}_${user.id}`)) {
            setActiveFeedback(prompt);
            setIsVisible(true);
          }
        }, prompt.delay);
        
        timers.push(timer);
      }
    });

    return () => {
      cleanup();
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [user]);

  const handleSubmitFeedback = async () => {
    if (!user || !activeFeedback) return;

    const feedbackData = {
      user_id: user.id,
      feedback_type: activeFeedback.id,
      rating: activeFeedback.type === 'rating' ? rating : null,
      feedback_text: feedbackText || null,
      page_url: window.location.pathname,
      timestamp: new Date().toISOString(),
    };

    try {
      // Mock submission - will be replaced with real API call
      console.log('Feedback submitted:', feedbackData);
      
      // Store that user has provided this feedback
      localStorage.setItem(`feedback_${activeFeedback.id}_${user.id}`, 'true');
      
      toast.success('Thank you for your feedback!');
      handleCloseFeedback();
    } catch (error) {
      toast.error('Failed to submit feedback. Please try again.');
    }
  };

  const handleQuickFeedback = (sentiment: 'positive' | 'negative') => {
    if (!user || !activeFeedback) return;

    const feedbackData = {
      user_id: user.id,
      feedback_type: activeFeedback.id,
      sentiment,
      page_url: window.location.pathname,
      timestamp: new Date().toISOString(),
    };

    // Mock submission
    console.log('Quick feedback submitted:', feedbackData);
    localStorage.setItem(`feedback_${activeFeedback.id}_${user.id}`, 'true');
    
    toast.success('Thanks for the quick feedback!');
    handleCloseFeedback();
  };

  const handleCloseFeedback = () => {
    setIsVisible(false);
    setActiveFeedback(null);
    setFeedbackText('');
    setRating(0);
  };

  if (!isVisible || !activeFeedback || !user) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm">
      <Card className="p-4 shadow-xl border-gmh-amber/30 bg-white">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-semibold text-gmh-slate">{activeFeedback.title}</h3>
            <p className="text-sm text-muted-foreground">{activeFeedback.description}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleCloseFeedback}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          {activeFeedback.type === 'quick' && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickFeedback('positive')}
                className="flex-1 border-green-200 hover:bg-green-50"
              >
                <ThumbsUp className="w-4 h-4 mr-1 text-green-600" />
                Good
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickFeedback('negative')}
                className="flex-1 border-red-200 hover:bg-red-50"
              >
                <ThumbsDown className="w-4 h-4 mr-1 text-red-600" />
                Poor
              </Button>
            </div>
          )}

          {activeFeedback.type === 'rating' && (
            <div>
              <div className="flex gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Button
                    key={star}
                    variant="ghost"
                    size="sm"
                    onClick={() => setRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= rating 
                          ? 'text-gmh-amber fill-current' 
                          : 'text-gray-300'
                      }`}
                    />
                  </Button>
                ))}
              </div>
              <Textarea
                placeholder="Tell us more (optional)"
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                className="min-h-16"
              />
              <Button
                onClick={handleSubmitFeedback}
                className="w-full mt-2 bg-gmh-amber hover:bg-gmh-amber-light text-white"
                disabled={rating === 0}
              >
                <Send className="w-4 h-4 mr-1" />
                Submit Feedback
              </Button>
            </div>
          )}

          {activeFeedback.type === 'text' && (
            <div>
              <Textarea
                placeholder="Share your thoughts..."
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                className="min-h-20"
              />
              <Button
                onClick={handleSubmitFeedback}
                className="w-full mt-2 bg-gmh-amber hover:bg-gmh-amber-light text-white"
                disabled={!feedbackText.trim()}
              >
                <Send className="w-4 h-4 mr-1" />
                Submit Feedback
              </Button>
            </div>
          )}
        </div>

        <Badge variant="secondary" className="mt-3 w-full justify-center text-xs">
          Help us improve your experience
        </Badge>
      </Card>
    </div>
  );
};

// Hook to trigger specific feedback prompts
export const useFeedbackTrigger = () => {
  const triggerFeedback = (promptId: string) => {
    const event = new CustomEvent('trigger-feedback', { detail: { promptId } });
    window.dispatchEvent(event);
  };

  return { triggerFeedback };
};