import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Flag, Loader2 } from "lucide-react";

interface ReportProfileButtonProps {
  profileId: string;
  profileName: string;
  variant?: "icon" | "menu" | "button";
  className?: string;
}

const REPORT_REASONS = [
  "Inappropriate profile image",
  "Fake or misleading profile",
  "Spam or scam",
  "Harassment or abusive content",
  "Impersonation",
  "Other",
];

export const ReportProfileButton = ({
  profileId,
  profileName,
  variant = "button",
  className,
}: ReportProfileButtonProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Please log in to report a profile.");
      return;
    }
    if (!reason) {
      toast.error("Please select a reason.");
      return;
    }

    setSending(true);
    try {
      const { error } = await supabase
        .from("profile_reports" as any)
        .insert({
          reporter_id: user.id,
          reported_profile_id: profileId,
          reason,
          details: details.trim() || null,
        } as any);

      if (error) throw error;

      toast.success("Report submitted", {
        description: "Thank you. Our team will review this report.",
      });
      setReason("");
      setDetails("");
      setOpen(false);
    } catch (err) {
      console.error("Error submitting report:", err);
      toast.error("Failed to submit report. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const trigger =
    variant === "icon" ? (
      <Button variant="ghost" size="icon" className={className} title="Report profile">
        <Flag className="h-4 w-4" />
      </Button>
    ) : variant === "menu" ? (
      <button className={className}>
        <Flag className="w-4 h-4 mr-2" />
        Report Profile
      </button>
    ) : (
      <Button variant="ghost" size="sm" className={className}>
        <Flag className="h-4 w-4 mr-1" />
        Report
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Report Profile</DialogTitle>
          <DialogDescription>
            Report {profileName}'s profile if you believe it violates our community guidelines.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label>Reason</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select a reason..." />
              </SelectTrigger>
              <SelectContent>
                {REPORT_REASONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Additional details (optional)</Label>
            <Textarea
              placeholder="Provide any additional context..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              maxLength={1000}
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={sending || !reason}
            className="w-full"
            variant="destructive"
          >
            {sending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Flag className="w-4 h-4 mr-2" />
            )}
            {sending ? "Submitting..." : "Submit Report"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
