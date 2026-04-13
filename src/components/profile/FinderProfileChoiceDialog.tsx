import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles, Copy, UserPlus } from 'lucide-react';

interface FinderProfileChoiceDialogProps {
  open: boolean;
  onChoice: (choice: 'transfer' | 'new') => void;
  onClose: () => void;
  mentorName?: string;
}

export function FinderProfileChoiceDialog({
  open,
  onChoice,
  onClose,
  mentorName = 'your mentor profile',
}: FinderProfileChoiceDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleChoice = async (choice: 'transfer' | 'new') => {
    setIsLoading(true);
    onChoice(choice);
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <DialogTitle className="text-2xl text-center">
            Set Up Your Customer Profile
          </DialogTitle>
          <DialogDescription className="text-center text-base mt-2">
            As a mentor, you also have a Finder profile for when you want to learn from others.
            How would you like to set it up?
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-6">
          {/* Transfer Option */}
          <button
            onClick={() => handleChoice('transfer')}
            disabled={isLoading}
            className="group relative flex items-start gap-4 p-4 rounded-lg border-2 border-border hover:border-primary hover:bg-primary/5 transition-all text-left disabled:opacity-50"
          >
            <div className="p-3 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Copy className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-1">
                Transfer from Business Profile
              </h3>
              <p className="text-sm text-muted-foreground">
                Use your existing bio and information from {mentorName}. 
                You can customize it later.
              </p>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors self-center" />
          </button>

          {/* New Profile Option */}
          <button
            onClick={() => handleChoice('new')}
            disabled={isLoading}
            className="group relative flex items-start gap-4 p-4 rounded-lg border-2 border-border hover:border-primary hover:bg-primary/5 transition-all text-left disabled:opacity-50"
          >
            <div className="p-3 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <UserPlus className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-1">
                Create New Customer Profile
              </h3>
              <p className="text-sm text-muted-foreground">
                Start fresh with Scout AI to build a unique profile 
                for your learning journey.
              </p>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors self-center" />
          </button>
        </div>

        <p className="text-xs text-center text-muted-foreground">
          This choice helps personalize your experience. You can always update your Finder profile later.
        </p>
      </DialogContent>
    </Dialog>
  );
}
