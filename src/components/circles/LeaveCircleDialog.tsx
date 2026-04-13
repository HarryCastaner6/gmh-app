import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, LogOut, AlertTriangle, CreditCard } from "lucide-react";
import { toast } from "sonner";

interface LeaveCircleDialogProps {
  circleId: string;
  circleName: string;
  priceCents: number;
  subscriptionId?: string | null;
}

export function LeaveCircleDialog({
  circleId,
  circleName,
  priceCents,
  subscriptionId,
}: LeaveCircleDialogProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const [open, setOpen] = useState(false);

  const isPaidCircle = priceCents > 0;
  const formattedPrice = isPaidCircle
    ? `$${(priceCents / 100).toFixed(2)}`
    : null;

  const handleLeaveCircle = async () => {
    if (!user) return;
    setLeaving(true);

    try {
      // If there's a Stripe subscription, cancel it
      if (subscriptionId) {
        const { error: cancelError } = await supabase.functions.invoke(
          "leave-circle",
          {
            body: { circleId, subscriptionId },
          }
        );
        if (cancelError) throw cancelError;
      } else {
        // For free circles, just update membership directly
        const { error } = await supabase
          .from("circle_members")
          .update({
            payment_status: "left",
            left_at: new Date().toISOString(),
          })
          .eq("circle_id", circleId)
          .eq("user_id", user.id);

        if (error) throw error;

        // Decrement member count
        const { data: circleData } = await supabase
          .from("circles")
          .select("current_members")
          .eq("id", circleId)
          .single();

        if (circleData && circleData.current_members > 0) {
          await supabase
            .from("circles")
            .update({ current_members: circleData.current_members - 1 })
            .eq("id", circleId);
        }
      }

      toast.success(`You've left ${circleName}`);
      setOpen(false);
      navigate("/my-circles");
    } catch (error: any) {
      console.error("Error leaving circle:", error);
      toast.error(error.message || "Failed to leave circle. Please try again.");
    } finally {
      setLeaving(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant="outline"
          className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Leave Circle
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Leave {circleName}?
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                Are you sure you want to leave this circle? You will lose access
                to all conversations, resources, and events.
              </p>

              {isPaidCircle && (
                <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <CreditCard className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-amber-800">
                      Paid Membership
                    </p>
                    <p className="text-amber-700 text-xs mt-1">
                      You paid {formattedPrice}/mo to be part of this circle.
                      {subscriptionId
                        ? " Your subscription will be cancelled."
                        : ""}
                    </p>
                  </div>
                </div>
              )}

              <div className="p-3 bg-muted/50 rounded-lg border border-border">
                <p className="font-medium text-foreground text-xs mb-1">
                  If you rejoin later:
                </p>
                <ul className="text-xs space-y-1 list-disc list-inside text-muted-foreground">
                  <li>
                    If the price hasn't changed, you can rejoin at no extra cost
                  </li>
                  <li>
                    If the price increased, you'll only pay the difference
                  </li>
                </ul>
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={leaving}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleLeaveCircle}
            disabled={leaving}
          >
            {leaving ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <LogOut className="h-4 w-4 mr-2" />
            )}
            {leaving ? "Leaving..." : "Leave Circle"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
