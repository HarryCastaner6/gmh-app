import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AiBioGeneratorProps {
  currentBio: string;
  userName: string;
  userId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBioGenerated: (bio: string) => void;
}

export function AiBioGenerator({
  currentBio,
  userName,
  userId,
  open,
  onOpenChange,
  onBioGenerated,
}: AiBioGeneratorProps) {
  const [context, setContext] = useState("");
  const [generatedBio, setGeneratedBio] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("profile-onboarding-ai", {
        body: {
          userId,
          generateProfile: true,
          quickData: {
            interests: context || "general professional development",
            goals: "create a compelling bio",
          },
        },
      });

      if (error) throw error;

      if (data?.success && data.profileData?.bio) {
        setGeneratedBio(data.profileData.bio);
      } else {
        throw new Error("No bio generated");
      }
    } catch (err) {
      console.error("AI bio generation error:", err);
      toast.error("Failed to generate bio. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    onBioGenerated(generatedBio);
    onOpenChange(false);
    setGeneratedBio("");
    setContext("");
    toast.success("Bio updated!");
  };

  const handleClose = () => {
    onOpenChange(false);
    setGeneratedBio("");
    setContext("");
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-gmh-amber" />
            AI Bio Generator
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {!generatedBio ? (
            <>
              <p className="text-sm text-muted-foreground">
                Tell us a bit about yourself — your interests, experience, or what you're looking for — and AI will craft a professional bio for you.
              </p>
              <Textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="e.g., I'm a marketing professional with 5 years of experience interested in leadership and personal branding..."
                className="min-h-[100px]"
              />
              <Button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full bg-gmh-slate hover:bg-gmh-slate/90"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Generate Bio
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Here's your generated bio. Edit it below, then save.
              </p>
              <Textarea
                value={generatedBio}
                onChange={(e) => setGeneratedBio(e.target.value)}
                className="min-h-[120px]"
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setGeneratedBio("")}
                  className="flex-1"
                >
                  Try Again
                </Button>
                <Button
                  onClick={handleSave}
                  className="flex-1 bg-gmh-slate hover:bg-gmh-slate/90"
                >
                  Save Bio
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
