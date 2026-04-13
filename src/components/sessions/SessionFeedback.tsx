import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Star, MessageSquare, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useSessionManagement, type MentorshipSession, type SessionFeedback } from '@/hooks/useSessionManagement';
import { format } from 'date-fns';

interface SessionFeedbackProps {
  session: MentorshipSession;
  onFeedbackSubmitted?: (feedback: SessionFeedback) => void;
}

export const SessionFeedbackForm = ({ session, onFeedbackSubmitted }: SessionFeedbackProps) => {
  const { submitFeedback, loading } = useSessionManagement();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [wouldRecommend, setWouldRecommend] = useState<boolean | undefined>(undefined);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [improvements, setImprovements] = useState<string[]>([]);
  const [categories, setCategories] = useState({
    communication: 0,
    expertise: 0,
    preparation: 0,
    helpfulness: 0,
    punctuality: 0,
  });

  const highlightOptions = [
    'Clear communication',
    'Great expertise',
    'Well prepared',
    'Actionable advice',
    'Encouraging approach',
    'Good listening skills',
    'Relevant examples',
    'Structured session',
  ];

  const improvementOptions = [
    'More preparation needed',
    'Better time management',
    'More interactive approach',
    'Clearer explanations',
    'More specific examples',
    'Better follow-up questions',
    'More encouraging tone',
    'Better organization',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (rating === 0) return;

    const feedbackData = {
      session_id: session.id,
      rating,
      feedback_text: feedbackText.trim() || undefined,
      feedback_categories: categories,
      would_recommend: wouldRecommend,
      highlights: highlights.length > 0 ? highlights : undefined,
      areas_of_improvement: improvements.length > 0 ? improvements : undefined,
    };

    const feedback = await submitFeedback(feedbackData);
    if (feedback && onFeedbackSubmitted) {
      onFeedbackSubmitted(feedback as SessionFeedback);
    }
  };

  const handleHighlightToggle = (highlight: string) => {
    setHighlights(prev => 
      prev.includes(highlight) 
        ? prev.filter(h => h !== highlight)
        : [...prev, highlight]
    );
  };

  const handleImprovementToggle = (improvement: string) => {
    setImprovements(prev => 
      prev.includes(improvement) 
        ? prev.filter(i => i !== improvement)
        : [...prev, improvement]
    );
  };

  const handleCategoryRating = (category: string, value: number) => {
    setCategories(prev => ({ ...prev, [category]: value }));
  };

  const renderStarRating = (value: number, onChange: (value: number) => void, size = 'lg') => {
    const starSize = size === 'sm' ? 'h-4 w-4' : 'h-6 w-6';
    
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => size === 'lg' && setHoveredRating(star)}
            onMouseLeave={() => size === 'lg' && setHoveredRating(0)}
            className="text-yellow-400 hover:text-yellow-500 transition-colors"
          >
            <Star 
              className={`${starSize} ${
                star <= (size === 'lg' ? (hoveredRating || rating) : value) 
                  ? 'fill-current' 
                  : 'fill-none'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Session Feedback
        </CardTitle>
        <div className="text-sm text-muted-foreground">
          Session on {format(new Date(session.scheduled_at), 'PPP')}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Overall Rating */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Overall Rating *</Label>
            <div className="flex items-center gap-4">
              {renderStarRating(rating, setRating)}
              <span className="text-sm text-muted-foreground">
                {rating > 0 && `${rating}/5 stars`}
              </span>
            </div>
          </div>

          {/* Category Ratings */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Rate Specific Areas</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(categories).map(([category, value]) => (
                <div key={category} className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="capitalize font-medium">
                    {category.replace('_', ' ')}
                  </span>
                  {renderStarRating(value, (val) => handleCategoryRating(category, val), 'sm')}
                </div>
              ))}
            </div>
          </div>

          {/* Would Recommend */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Would you recommend this mentor?</Label>
            <div className="flex gap-4">
              <Button
                type="button"
                variant={wouldRecommend === true ? "default" : "outline"}
                onClick={() => setWouldRecommend(true)}
                className="flex items-center gap-2"
              >
                <ThumbsUp className="h-4 w-4" />
                Yes
              </Button>
              <Button
                type="button"
                variant={wouldRecommend === false ? "default" : "outline"}
                onClick={() => setWouldRecommend(false)}
                className="flex items-center gap-2"
              >
                <ThumbsDown className="h-4 w-4" />
                No
              </Button>
            </div>
          </div>

          {/* Highlights */}
          <div className="space-y-3">
            <Label className="text-base font-medium">What went well?</Label>
            <div className="flex flex-wrap gap-2">
              {highlightOptions.map((highlight) => (
                <Button
                  key={highlight}
                  type="button"
                  variant={highlights.includes(highlight) ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleHighlightToggle(highlight)}
                  className="text-sm"
                >
                  {highlight}
                </Button>
              ))}
            </div>
          </div>

          {/* Areas for Improvement */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Areas for improvement</Label>
            <div className="flex flex-wrap gap-2">
              {improvementOptions.map((improvement) => (
                <Button
                  key={improvement}
                  type="button"
                  variant={improvements.includes(improvement) ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleImprovementToggle(improvement)}
                  className="text-sm"
                >
                  {improvement}
                </Button>
              ))}
            </div>
          </div>

          {/* Written Feedback */}
          <div className="space-y-2">
            <Label htmlFor="feedback">Additional Comments</Label>
            <Textarea
              id="feedback"
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Share any additional thoughts about the session..."
              rows={4}
            />
          </div>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full" 
            disabled={loading || rating === 0}
          >
            {loading ? 'Submitting...' : 'Submit Feedback'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

interface SessionFeedbackDisplayProps {
  feedback: SessionFeedback[];
}

export const SessionFeedbackDisplay = ({ feedback }: SessionFeedbackDisplayProps) => {
  if (feedback.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-8 text-center">
          <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No feedback yet</h3>
          <p className="text-muted-foreground">
            Feedback from completed sessions will appear here
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {feedback.map((item) => (
        <Card key={item.id}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-5 w-5 ${
                        star <= item.rating
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <Badge variant={item.would_recommend ? "default" : "secondary"}>
                  {item.would_recommend ? 'Recommended' : 'Not Recommended'}
                </Badge>
              </div>
              <span className="text-sm text-muted-foreground">
                {format(new Date(item.created_at), 'PPP')}
              </span>
            </div>

            {item.feedback_text && (
              <p className="text-gray-700 mb-4">{item.feedback_text}</p>
            )}

            {item.highlights && item.highlights.length > 0 && (
              <div className="mb-3">
                <h4 className="font-medium text-sm mb-2 text-green-700">Highlights:</h4>
                <div className="flex flex-wrap gap-1">
                  {item.highlights.map((highlight, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {highlight}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {item.areas_of_improvement && item.areas_of_improvement.length > 0 && (
              <div>
                <h4 className="font-medium text-sm mb-2 text-orange-700">Areas for improvement:</h4>
                <div className="flex flex-wrap gap-1">
                  {item.areas_of_improvement.map((improvement, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {improvement}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};