import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CreditCard, Lock } from "lucide-react";

interface CircleJoinFlowProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  circleId: string;
  circleName: string;
  priceCents: number;
  requiresApproval: boolean;
}

export function CircleJoinFlow({
  open,
  onOpenChange,
  circleId,
  circleName,
  priceCents,
  requiresApproval,
}: CircleJoinFlowProps) {
  const [applicationMessage, setApplicationMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to join this circle",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    setIsSubmitting(true);

    try {
      if (requiresApproval) {
        // Submit application for approval
        const { error } = await supabase
          .from("circle_applications")
          .insert({
            circle_id: circleId,
            user_id: user.id,
            application_message: applicationMessage,
            status: "pending",
          });

        if (error) throw error;

        toast({
          title: "Application submitted!",
          description: "The Circle guide will review your application soon.",
        });
        onOpenChange(false);
      } else {
        // Direct join - redirect to payment
        navigate(`/circles/${circleId}/payment`);
      }
    } catch (error: any) {
      console.error("Error submitting application:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to submit application",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {requiresApproval ? "Apply to Join" : "Join Circle"}
          </DialogTitle>
          <DialogDescription>
            {requiresApproval
              ? `Submit your application to join ${circleName}`
              : `Join ${circleName} for $${(priceCents / 100).toFixed(0)}/month`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {requiresApproval ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="message">
                  Why do you want to join this Circle? (Optional)
                </Label>
                <Textarea
                  id="message"
                  placeholder="Tell the guide about your goals and why you're interested..."
                  value={applicationMessage}
                  onChange={(e) => setApplicationMessage(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="text-sm text-muted-foreground">
                <Lock className="inline h-4 w-4 mr-1" />
                Your application will be reviewed by the Circle guide
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div>
                  <p className="font-medium">{circleName}</p>
                  <p className="text-sm text-muted-foreground">Monthly subscription</p>
                </div>
                <p className="text-2xl font-bold">${(priceCents / 100).toFixed(0)}</p>
              </div>

              <div className="text-sm text-muted-foreground space-y-1">
                <p>• Access to all Circle content</p>
                <p>• Participate in Q&A discussions</p>
                <p>• Join monthly live meetings</p>
                <p>• Cancel anytime</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {requiresApproval ? "Submitting..." : "Processing..."}
              </>
            ) : (
              <>
                {requiresApproval ? (
                  "Submit Application"
                ) : (
                  <>
                    <CreditCard className="mr-2 h-4 w-4" />
                    Proceed to Payment
                  </>
                )}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
