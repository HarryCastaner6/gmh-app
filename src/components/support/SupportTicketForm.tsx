import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useSupportTickets, TicketType, TicketPriority } from "@/hooks/useSupportTickets";
import { Bug, Frown, Lightbulb, HelpCircle, MessageSquarePlus } from "lucide-react";

const ticketSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Please provide more detail (at least 20 characters)"),
  ticket_type: z.enum(["Bug", "Frustration", "Feature_Request", "Other"]),
  priority: z.enum(["Low", "Medium", "High", "Urgent"]).optional(),
});

type TicketFormData = z.infer<typeof ticketSchema>;

const TICKET_TYPES: { value: TicketType; label: string; icon: React.ReactNode; description: string }[] = [
  { value: "Bug", label: "Bug Report", icon: <Bug className="h-4 w-4" />, description: "Something isn't working correctly" },
  { value: "Frustration", label: "UX Frustration", icon: <Frown className="h-4 w-4" />, description: "Something is confusing or hard to use" },
  { value: "Feature_Request", label: "Feature Request", icon: <Lightbulb className="h-4 w-4" />, description: "Suggest a new feature or improvement" },
  { value: "Other", label: "Other", icon: <HelpCircle className="h-4 w-4" />, description: "General question or feedback" },
];

interface SupportTicketFormProps {
  inline?: boolean;
  onSuccess?: () => void;
}

function TicketForm({ 
  onSubmit, 
  isPending,
  showCancel = false,
  onCancel
}: { 
  onSubmit: (data: TicketFormData) => Promise<void>;
  isPending: boolean;
  showCancel?: boolean;
  onCancel?: () => void;
}) {
  const form = useForm<TicketFormData>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      title: "",
      description: "",
      ticket_type: "Other",
      priority: "Medium",
    },
  });

  const handleSubmit = async (data: TicketFormData) => {
    await onSubmit(data);
    form.reset();
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Type of Feedback</Label>
        <div className="grid grid-cols-2 gap-2">
          {TICKET_TYPES.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => form.setValue("ticket_type", type.value)}
              className={`p-3 rounded-lg border text-left transition-colors ${
                form.watch("ticket_type") === type.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <div className="flex items-center gap-2 font-medium">
                {type.icon}
                {type.label}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{type.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          placeholder="Brief summary of your feedback"
          {...form.register("title")}
        />
        {form.formState.errors.title && (
          <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Please describe in detail. For bugs, include steps to reproduce."
          rows={5}
          {...form.register("description")}
        />
        {form.formState.errors.description && (
          <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="priority">Priority</Label>
        <Select
          value={form.watch("priority")}
          onValueChange={(value) => form.setValue("priority", value as TicketPriority)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Low">Low - Minor issue</SelectItem>
            <SelectItem value="Medium">Medium - Affects workflow</SelectItem>
            <SelectItem value="High">High - Significant impact</SelectItem>
            <SelectItem value="Urgent">Urgent - Blocking work</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        {showCancel && onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isPending}>
          {isPending ? "Submitting..." : "Submit Feedback"}
        </Button>
      </div>
    </form>
  );
}

export function SupportTicketForm({ inline = false, onSuccess }: SupportTicketFormProps) {
  const [open, setOpen] = useState(false);
  const { createTicket } = useSupportTickets();

  const handleSubmit = async (data: TicketFormData) => {
    await createTicket.mutateAsync({
      title: data.title,
      description: data.description,
      ticket_type: data.ticket_type,
      priority: data.priority as TicketPriority,
    });
    if (inline) {
      onSuccess?.();
    } else {
      setOpen(false);
    }
  };

  if (inline) {
    return <TicketForm onSubmit={handleSubmit} isPending={createTicket.isPending} />;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <MessageSquarePlus className="h-4 w-4" />
          Help & Feedback
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Submit Feedback</DialogTitle>
          <DialogDescription>
            Report a bug, share frustrations, or request features. We read every submission.
          </DialogDescription>
        </DialogHeader>
        <TicketForm 
          onSubmit={handleSubmit} 
          isPending={createTicket.isPending}
          showCancel
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}