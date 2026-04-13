import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, Bug, Lightbulb, X, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FeedbackWidgetProps {
  className?: string;
}

export const FeedbackWidget = ({ className }: FeedbackWidgetProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState<string>("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const feedbackTypes = [
    { value: "bug", label: "Bug Report", icon: Bug, color: "text-red-500" },
    { value: "feature", label: "Feature Request", icon: Lightbulb, color: "text-blue-500" },
    { value: "improvement", label: "UI/UX Improvement", icon: Star, color: "text-purple-500" },
    { value: "general", label: "General Feedback", icon: MessageSquare, color: "text-gray-500" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackType || !message.trim()) return;

    setIsSubmitting(true);
    
    try {
      
      
      const { error } = await supabase
        .from('alpha_feedback_submissions')
        .insert({
          feedback_type: feedbackType,
          subject: subject.trim() || null,
          message: message.trim(),
          email: email.trim() || null,
          rating: feedbackType === 'general' ? rating : null,
          status: 'new'
        });

      if (error) throw error;
      
      toast({
        title: "Feedback Submitted!",
        description: "Thank you for helping us improve. We'll review your feedback shortly.",
      });

      // Reset form
      setFeedbackType("");
      setSubject("");
      setMessage("");
      setEmail("");
      setRating(0);
      setIsOpen(false);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedType = feedbackTypes.find(type => type.value === feedbackType);

  return (
    <div className={cn("fixed bottom-8 left-8 z-40", className)}>
      {!isOpen ? (
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-full h-12 w-12 bg-gradient-to-r from-primary to-primary-glow hover:shadow-glow transition-all duration-300 hover:scale-105"
          size="icon"
        >
          <MessageSquare className="h-5 w-5 text-primary-foreground" />
        </Button>
      ) : (
        <Card className="w-80 max-w-[calc(100vw-2rem)] shadow-elegant bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-card-foreground">
                  Alpha Feedback
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Help us improve the platform
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Feedback Type */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Feedback Type
                </label>
                <Select value={feedbackType} onValueChange={setFeedbackType}>
                  <SelectTrigger className="bg-background border-border">
                    <SelectValue placeholder="Select feedback type" />
                  </SelectTrigger>
                  <SelectContent className="bg-background border-border">
                    {feedbackTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <type.icon className={cn("h-4 w-4", type.color)} />
                          {type.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Rating for general feedback */}
              {feedbackType === "general" && (
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Overall Rating
                  </label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Button
                        key={star}
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setRating(star)}
                        className={cn(
                          "p-1 h-8 w-8",
                          rating >= star ? "text-yellow-500" : "text-gray-300"
                        )}
                      >
                        <Star
                          className={cn(
                            "h-4 w-4",
                            rating >= star && "fill-current"
                          )}
                        />
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Subject */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Subject
                </label>
                <Input
                  placeholder="Brief description..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="bg-background border-border"
                />
              </div>

              {/* Message */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Message *
                </label>
                <Textarea
                  placeholder="Describe your feedback in detail..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="bg-background border-border min-h-20"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Email (optional)
                </label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background border-border"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  We'll only use this to follow up on your feedback
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!feedbackType || !message.trim() || isSubmitting}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Submit
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
};