import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle2, ArrowRight } from "lucide-react";

interface PendingMentorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PendingMentorDialog({ open, onOpenChange }: PendingMentorDialogProps) {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
            <Clock className="h-8 w-8 text-amber-600 dark:text-amber-400" />
          </div>
          <DialogTitle className="text-center text-xl">Application Under Review</DialogTitle>
          <DialogDescription className="text-center space-y-3 pt-2">
            <p>
              Your mentor application is currently being reviewed by our team. This typically takes 24-48 hours.
            </p>
            <div className="bg-muted/50 rounded-lg p-4 text-left">
              <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                What happens next?
              </h4>
              <ul className="text-sm space-y-1.5 text-muted-foreground">
                <li>• You'll receive an email once approved</li>
                <li>• Circle creation will be unlocked automatically</li>
                <li>• You can start setting up your community right away</li>
              </ul>
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col sm:flex-row gap-2 mt-4">
          <Button 
            variant="outline" 
            onClick={() => navigate("/dashboard")}
            className="w-full sm:w-auto"
          >
            Go to Dashboard
          </Button>
          <Button 
            onClick={() => navigate("/directory")}
            className="w-full sm:w-auto"
          >
            Explore Campus
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
