import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar, CalendarIcon, Clock, User } from 'lucide-react';
import { SessionScheduler } from '@/components/sessions/SessionScheduler';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { type MentorshipSession } from '@/hooks/useSessionManagement';

interface MentorBookingModalProps {
  mentorId: string;
  mentorName: string;
  children: React.ReactNode;
}

export const MentorBookingModal = ({ mentorId, mentorName, children }: MentorBookingModalProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleSessionScheduled = (session: MentorshipSession) => {
    setIsOpen(false);
    toast({
      title: "Session Scheduled!",
      description: `Your mentorship session with ${mentorName} has been scheduled successfully. You'll receive a confirmation email shortly.`,
    });
  };

  if (!user) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          {children}
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sign In Required</DialogTitle>
          </DialogHeader>
          <div className="text-center py-6">
            <User className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-6">
              Please sign in to schedule a mentorship session with {mentorName}.
            </p>
            <Button onClick={() => window.location.href = '/login'}>
              Sign In
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Schedule Session with {mentorName}
          </DialogTitle>
        </DialogHeader>
        <SessionScheduler
          mentorId={mentorId}
          menteeId={user.id}
          onScheduled={handleSessionScheduled}
          onCancel={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
};