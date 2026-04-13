import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Calendar, Clock, X, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface RSVPReminderProps {
  className?: string;
}

export const RSVPReminder = ({ className }: RSVPReminderProps) => {
  const [showReminder, setShowReminder] = useState(false);
  const [hasRSVPed, setHasRSVPed] = useState(false);
  const [daysUntilEvent, setDaysUntilEvent] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    // Check if user has already RSVP'd
    const rsvpStatus = localStorage.getItem('fym-rsvp-status');
    const reminderDismissed = localStorage.getItem('fym-reminder-dismissed');
    
    setHasRSVPed(rsvpStatus === 'completed');
    
    // Calculate days until November 9th, 2024
    const eventDate = new Date('2024-11-09');
    const today = new Date();
    const timeDiff = eventDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    setDaysUntilEvent(daysDiff);
    
    // Show reminder if not RSVP'd, not dismissed, and event is within 30 days
    if (!rsvpStatus && !reminderDismissed && daysDiff > 0 && daysDiff <= 30) {
      // Show after 3 seconds of page load
      const timer = setTimeout(() => {
        setShowReminder(true);
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, []);

  const handleRSVP = () => {
    // Redirect to RSVP page
    window.location.href = '/alpha-launch';
  };

  const handleDismiss = () => {
    setShowReminder(false);
    localStorage.setItem('fym-reminder-dismissed', 'true');
  };

  const scheduleReminder = () => {
    toast({
      title: "Reminder Set!",
      description: "We'll remind you about the launch event closer to the date.",
    });
    
    // Store reminder preference
    localStorage.setItem('fym-reminder-scheduled', 'true');
    setShowReminder(false);
  };

  if (!showReminder || hasRSVPed || daysUntilEvent <= 0) {
    return null;
  }

  return (
    <div className={cn("fixed top-20 right-6 z-40 max-w-sm", className)}>
      <Card className="shadow-elegant border-2 border-accent bg-gradient-subtle animate-slide-in-right">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
                <Bell className="w-4 h-4 text-white" />
              </div>
              <CardTitle className="text-lg font-semibold text-foreground">
                Platform Launch Soon!
              </CardTitle>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDismiss}
              className="h-6 w-6"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                <Calendar className="w-3 h-3 mr-1" />
                November 9th, 2024
              </Badge>
            </div>
            
            <p className="text-sm text-muted-foreground">
              Get early access to our AI-powered mentorship platform. RSVP now to secure your spot!
            </p>
            
            <div className="bg-accent/10 rounded-lg p-3">
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-accent" />
                <span className="font-medium text-foreground">
                  {daysUntilEvent} days remaining
                </span>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={handleRSVP}
                className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                size="sm"
              >
                <Mail className="w-3 h-3 mr-2" />
                RSVP Now
              </Button>
              <Button
                variant="outline"
                onClick={scheduleReminder}
                size="sm"
              >
                <Bell className="w-3 h-3 mr-2" />
                Remind Me
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};