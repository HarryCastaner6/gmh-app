import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Header } from "@/components/navigation/Header";
import { Check, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const TOPICS = [
  "Career Growth",
  "Entrepreneurship",
  "Leadership",
  "Health & Performance",
  "Technology",
  "Finance",
  "Relationships",
  "Personal Growth",
  "Other",
];

const MAX_TOPICS = 3;

export default function OnboardingInterests() {
  const [selected, setSelected] = useState<string[]>([]);
  const [customTopic, setCustomTopic] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const toggleTopic = (topic: string) => {
    setSelected((prev) =>
      prev.includes(topic)
        ? prev.filter((t) => t !== topic)
        : prev.length < MAX_TOPICS
          ? [...prev, topic]
          : prev
    );
  };

  const handleContinue = async () => {
    setIsLoading(true);
    try {
      const interests = [...selected];
      if (customTopic.trim() && !interests.includes(customTopic.trim())) {
        interests.push(customTopic.trim());
      }

      if (user) {
        await supabase
          .from("user_interests")
          .upsert({
            user_id: user.id,
            interests,
          }, { onConflict: 'user_id' });
      }

      navigate("/onboarding/almost-ready");
    } catch (err) {
      console.error("Error saving interests:", err);
      navigate("/profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    navigate("/onboarding/almost-ready");
  };

  const progress = 66; // Step 2 of 3

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <Header />

      <main className="min-h-screen flex items-center justify-center px-3 py-4 pt-32 md:pt-36">
        <div className="w-full max-w-md bg-white rounded-2xl border border-border shadow-lg p-5 md:p-8">
          {/* Step indicator */}
          <p className="text-center text-xs text-muted-foreground mb-2">
            Step 2 of 3 — Customer Profile
          </p>
          <div className="w-full h-1.5 bg-muted rounded-full mb-5 overflow-hidden">
            <div
              className="h-full bg-gmh-slate rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Heading */}
          <div className="text-center mb-4">
            <h1 className="text-xl md:text-2xl font-bold text-gmh-slate font-nunito mb-1">
              Great! What do you want to learn or improve?
            </h1>
            <p className="text-muted-foreground text-xs">
              Choose up to {MAX_TOPICS} topics that align with your interests and goals.
            </p>
          </div>

          {/* Topic chips */}
          <div className="flex flex-wrap gap-2 justify-center mb-4">
            {TOPICS.map((topic) => {
              const isSelected = selected.includes(topic);
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => toggleTopic(topic)}
                  className={cn(
                    "px-3 py-2 rounded-full border text-sm font-medium transition-all duration-200",
                    isSelected
                      ? "bg-gmh-slate text-white border-gmh-slate"
                      : "bg-white text-foreground border-border hover:border-gmh-slate/40"
                  )}
                >
                  {isSelected && <Check className="inline-block h-3 w-3 mr-1 -mt-0.5" />}
                  {topic}
                </button>
              );
            })}
          </div>

          {/* Custom topic input */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Or enter your own..."
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              className="pl-10 h-10 rounded-xl border-border"
            />
          </div>

          {/* Actions */}
          <Button
            onClick={handleContinue}
            disabled={isLoading}
            className="w-full h-11 rounded-xl bg-gmh-slate hover:bg-gmh-slate/90 text-white font-bold text-sm mb-2"
          >
            {isLoading ? "Saving..." : "Continue"}
          </Button>

          <button
            onClick={handleSkip}
            className="w-full text-center text-sm font-semibold text-gmh-slate hover:underline py-1.5"
          >
            Skip
          </button>

          <div className="mt-4 pt-3 border-t border-border/50 text-center">
            <p className="text-xs text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="text-gmh-slate font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
