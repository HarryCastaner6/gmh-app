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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Loader2, Mail, LogIn } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ContactMentorModalProps {
  mentorId: string;
  mentorName: string;
  children: React.ReactNode;
}

export const ContactMentorModal = ({
  mentorId,
  mentorName,
  children,
}: ContactMentorModalProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!user) {
      toast.error("Please log in to contact this mentor.");
      return;
    }
    if (!subject.trim() || !message.trim()) {
      toast.error("Please fill in both subject and message.");
      return;
    }

    setSending(true);
    try {
      console.log("Attempting to contact mentor:", { mentorId, mentorName, senderId: user.id });
      // Verify the mentor exists before sending
      const { data: mentorExists } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", mentorId)
        .maybeSingle();

      if (!mentorExists) {
        toast.error("Could not find this mentor's profile. Please try again later.");
        setSending(false);
        return;
      }

      const { error } = await supabase
        .from("mentor_contact_messages")
        .insert({
          sender_id: user.id,
          mentor_id: mentorId,
          subject: subject.trim(),
          message: message.trim(),
        });

      if (error) throw error;

      toast.success("Message sent!", {
        description: `Your message has been sent to ${mentorName}.`,
      });
      setSubject("");
      setMessage("");
      setOpen(false);
    } catch (err: any) {
      console.error("Error sending message:", err);
      if (err?.code === '23503') {
        toast.error("Unable to send message — profile reference issue. Please contact support.");
      } else {
        toast.error("Failed to send message. Please try again.");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Contact {mentorName}
          </DialogTitle>
          <DialogDescription>
            Send a direct message to {mentorName}. They'll see it in their inbox.
          </DialogDescription>
        </DialogHeader>

        {!user ? (
          <div className="space-y-4 pt-2 text-center">
            <div className="py-6">
              <LogIn className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground mb-4">
                Please sign in or create an account to send a message to {mentorName}.
              </p>
              <div className="flex gap-3 justify-center">
                <Button onClick={() => navigate('/login')} variant="outline">
                  Sign In
                </Button>
                <Button onClick={() => navigate('/get-started')} className="bg-primary hover:bg-primary/90">
                  Sign Up
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="What's this about?"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={200}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder={`Write your message to ${mentorName}...`}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                maxLength={2000}
              />
            </div>
            <Button
              onClick={handleSend}
              disabled={sending || !subject.trim() || !message.trim()}
              className="w-full bg-primary hover:bg-primary/90"
            >
              {sending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  Send Message
                </>
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
