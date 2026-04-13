import { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";

interface CircleDeleteButtonProps {
  circleId: string;
  circleName: string;
}

export function CircleDeleteButton({ circleId, circleName }: CircleDeleteButtonProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [open, setOpen] = useState(false);

  const handleDelete = async () => {
    if (confirmText !== circleName) return;

    setDeleting(true);
    try {
      const { error } = await supabase
        .from("circles")
        .update({
          deleted_at: new Date().toISOString(),
          is_active: false,
        })
        .eq("id", circleId);

      if (error) throw error;

      toast.success("Circle scheduled for deletion. You have 48 hours to recover it.", {
        duration: 6000,
      });
      navigate("/circles");
    } catch (error) {
      console.error("Error deleting circle:", error);
      toast.error("Failed to delete circle. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setStep(1);
      setConfirmText("");
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm" className="gap-2">
          <Trash2 className="h-4 w-4" />
          Delete Circle
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent className="max-w-md">
        {step === 1 ? (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                Delete "{circleName}"?
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-3">
                <p>
                  This will immediately deactivate your circle. All members will lose access.
                </p>
                <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 p-3 text-sm text-amber-800 dark:text-amber-200">
                  <strong>48-hour recovery window:</strong> You can contact support within 48 hours to restore your circle. After that, it will be permanently deleted along with all messages, members, and content.
                </div>
                <p className="font-medium text-foreground">
                  This action affects:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm">
                  <li>All circle members and their access</li>
                  <li>All messages and conversations</li>
                  <li>All events and meetings</li>
                  <li>All learning materials and content</li>
                  <li>Circle Brain configuration</li>
                </ul>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <Button
                variant="destructive"
                onClick={() => setStep(2)}
              >
                I understand, continue
              </Button>
            </AlertDialogFooter>
          </>
        ) : (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle className="text-destructive">
                Confirm deletion
              </AlertDialogTitle>
              <AlertDialogDescription>
                <p className="mb-4">
                  Type <strong className="text-foreground">"{circleName}"</strong> to confirm deletion.
                </p>
                <div className="space-y-2">
                  <Label htmlFor="confirm-name" className="text-foreground">Circle name</Label>
                  <Input
                    id="confirm-name"
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    placeholder={circleName}
                    autoFocus
                  />
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={confirmText !== circleName || deleting}
              >
                {deleting ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Deleting...</>
                ) : (
                  "Permanently delete"
                )}
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
