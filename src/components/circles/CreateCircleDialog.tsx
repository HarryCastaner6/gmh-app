import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { SmartTagInput } from "@/components/smarttags/SmartTagInput";
import { SmartTag } from "@/hooks/useSmartTags";

const circleSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  topic: z.string().min(3, "Topic must be at least 3 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  price_cents: z.number().min(0, "Price must be positive"),
  max_members: z.number().min(0),
  visibility: z.enum(["public", "private", "unlisted"]),
  requires_approval: z.boolean(),
});

type CircleFormData = z.infer<typeof circleSchema>;

interface CreateCircleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateCircleDialog({ open, onOpenChange }: CreateCircleDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [smartTags, setSmartTags] = useState<SmartTag[]>([]);
  const { toast } = useToast();

  const form = useForm<CircleFormData>({
    resolver: zodResolver(circleSchema),
    defaultValues: {
      name: "",
      topic: "",
      description: "",
      price_cents: 9900,
      max_members: 0, // unlimited by default
      visibility: "public",
      requires_approval: true,
    },
  });

  const description = form.watch("description");

  const onSubmit = async (data: CircleFormData) => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Create the circle
      const { data: circle, error } = await supabase.from("circles").insert([{
        name: data.name,
        topic: data.topic,
        description: data.description,
        price_cents: data.price_cents,
        max_members: data.max_members,
        visibility: data.visibility,
        requires_approval: data.requires_approval,
        guide_id: user.id,
        status: "coming_soon",
        current_members: 0,
        is_active: true,
        tags: smartTags.map(t => t.name), // Store tag names in the tags array column
      }]).select().single();

      if (error) throw error;

      // Add creator as member with guide role (critical for membership access)
      if (circle) {
        await supabase.from("circle_members").insert({
          circle_id: circle.id,
          user_id: user.id,
          role: "guide",
          payment_status: "active",
        });
      }

      // Auto-generate and save SmartTags if we have them
      if (circle && smartTags.length > 0) {
        // Tags are already generated, just need to associate with circle
        await supabase.functions.invoke('generate-smart-tags', {
          body: {
            text: `${data.name} - ${data.topic}. ${data.description}`,
            entityType: 'circle',
            entityId: circle.id,
            existingTags: smartTags.map(t => t.name),
          },
        });
      }

      // Mark onboarding as complete (in case this is mentor's first circle)
      await supabase
        .from("profiles")
        .update({ has_completed_onboarding: true })
        .eq("id", user.id);

      toast({
        title: "Circle Created",
        description: "Your Circle has been created with SmartTags",
      });

      form.reset();
      setSmartTags([]);
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Circle</DialogTitle>
          <DialogDescription>
            Set up your Circle with all the essential details.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Circle Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Digital Marketing Mastery" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="topic"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Topic</FormLabel>
                  <FormControl>
                    <Input placeholder="Marketing & Growth" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe what members will learn and experience in your Circle..."
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Write a detailed description - this helps Scout generate better SmartTags
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* SmartTags Section */}
            <div className="space-y-2 p-4 rounded-lg border bg-muted/30">
              <FormLabel>SmartTags</FormLabel>
              <SmartTagInput
                entityType="circle"
                description={description}
                onTagsChange={setSmartTags}
                maxTags={8}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="price_cents"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly Price ($)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) * 100)}
                        value={field.value / 100}
                      />
                    </FormControl>
                    <FormDescription>Price in USD</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="max_members"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Members (optional)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        placeholder="Leave empty for unlimited"
                        {...field}
                        value={field.value === 0 ? '' : field.value}
                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : 0)}
                      />
                    </FormControl>
                    <p className="text-xs text-muted-foreground">Set to 0 or leave empty for unlimited members</p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="visibility"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Visibility</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="public">Public - Anyone can see and apply</SelectItem>
                      <SelectItem value="unlisted">Unlisted - Only with link</SelectItem>
                      <SelectItem value="private">Private - Invite only</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="requires_approval"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel>Require Approval</FormLabel>
                    <FormDescription>
                      Review and approve applications before members can join
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Creating..." : "Create Circle"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
