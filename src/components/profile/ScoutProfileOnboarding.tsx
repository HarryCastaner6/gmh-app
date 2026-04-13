import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ScoutIcon } from "@/components/ui/scout-icon";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Send, Check, Loader2, Phone, MapPin, Briefcase, Target } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ProfileData {
  bio: string;
  phone: string | null;
  city: string | null;
  country: string | null;
  expertise_areas: string[];
  goals: string[];
  experience_level: string;
  looking_for: string;
  preferred_topics: string[];
}

interface GeneratedTag {
  id: string;
  name: string;
  category: string;
  confidence: number;
}

interface ScoutProfileOnboardingProps {
  userName: string;
  userId: string;
  onProfileGenerated: (data: { bio: string; suggestedTags: string[]; phone?: string; city?: string; country?: string; generatedTags?: GeneratedTag[] }) => void;
  onSkip: () => void;
}

// Fixed onboarding steps for instant responses
type OnboardingStep = "phone" | "location" | "interests" | "goals" | "generating";

const STEP_CONFIG: Record<OnboardingStep, { question: string; subtext?: string; icon: React.ReactNode; placeholder: string }> = {
  phone: {
    question: "What's your phone number? (for account recovery)",
    icon: <Phone className="h-4 w-4" />,
    placeholder: "e.g., +1 555-123-4567",
  },
  location: {
    question: "Where are you based?",
    subtext: "We ask this so people searching for experts in their area can find you.",
    icon: <MapPin className="h-4 w-4" />,
    placeholder: "e.g., New York, USA",
  },
  interests: {
    question: "What are you interested in learning?",
    icon: <Briefcase className="h-4 w-4" />,
    placeholder: "e.g., Leadership, Marketing, Career Growth",
  },
  goals: {
    question: "What new skills or services are you looking to find here?",
    icon: <Target className="h-4 w-4" />,
    placeholder: "e.g., Looking for a mentor in leadership",
  },
  generating: {
    question: "",
    icon: null,
    placeholder: "",
  },
};

const STEP_ORDER: OnboardingStep[] = ["phone", "location", "interests", "goals"];

// Quick responses Scout gives after each step
const POLARIS_RESPONSES = [
  "Got it! 📱",
  "Perfect location! 📍",
  "Great interests! ✨",
  "Awesome! I have everything I need. Let me create your profile... ✨",
];

export function ScoutProfileOnboarding({
  userName,
  userId,
  onProfileGenerated,
  onSkip,
}: ScoutProfileOnboardingProps) {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `Hi ${userName}! 👋 Let's set up your profile in under 30 seconds!\n\nJust answer a few quick questions and I'll create your personalized bio and smart tags.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const [collectedData, setCollectedData] = useState({
    phone: "",
    location: "",
    interests: "",
    goals: "",
  });

  const [draftProfile, setDraftProfile] = useState<{
    bio: string;
    phone: string;
    city: string;
    country: string;
    suggestedTags: string[];
    generatedTags?: GeneratedTag[];
  } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  const hasUnsavedChanges = messages.length > 1 || input.trim().length > 0;
  const isComplete = currentStep >= STEP_ORDER.length;

  const handleSkipWithConfirmation = useCallback(() => {
    if (hasUnsavedChanges) {
      setShowDiscardDialog(true);
    } else {
      onSkip();
    }
  }, [hasUnsavedChanges, onSkip]);

  useEffect(() => {
    setTimeout(() => {
      if (scrollRef.current) {
        const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (scrollElement) {
          scrollElement.scrollTop = scrollElement.scrollHeight;
        }
      }
    }, 100);
  }, [messages]);

  // Show first question after initial message
  useEffect(() => {
    if (messages.length === 1 && currentStep === 0) {
      setTimeout(() => {
        const stepKey = STEP_ORDER[0];
        const config = STEP_CONFIG[stepKey];
        const questionText = config.subtext 
          ? `${config.question}\n\n_${config.subtext}_`
          : config.question;
        setMessages(prev => [...prev, {
          role: "assistant",
          content: questionText,
        }]);
      }, 500);
    }
  }, []);

  const submitAnswer = async () => {
    if (!input.trim()) return;

    const userAnswer = input.trim();
    setInput("");

    // Add user's answer to chat
    setMessages(prev => [...prev, { role: "user", content: userAnswer }]);

    // Store the answer
    const stepKey = STEP_ORDER[currentStep];
    setCollectedData(prev => ({ ...prev, [stepKey]: userAnswer }));

    // Immediate Scout response
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: POLARIS_RESPONSES[currentStep] 
      }]);

      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);

      // If there's a next question, show it immediately
      if (nextStep < STEP_ORDER.length) {
        setTimeout(() => {
          const nextStepKey = STEP_ORDER[nextStep];
          const config = STEP_CONFIG[nextStepKey];
          const questionText = config.subtext 
            ? `${config.question}\n\n_${config.subtext}_`
            : config.question;
          setMessages(prev => [...prev, {
            role: "assistant",
            content: questionText,
          }]);
        }, 300);
      } else {
        // All questions answered, auto-generate
        generateProfile({
          ...collectedData,
          [stepKey]: userAnswer,
        });
      }
    }, 200);
  };

  const generateProfile = async (data: typeof collectedData) => {
    setIsGenerating(true);

    // Parse location - handle various formats: "City, State, Country", "City, Country", "City Country"
    const locationRaw = data.location.trim();
    let city: string | null = null;
    let country: string | null = null;

    // Try splitting by comma first
    const commaparts = locationRaw.split(",").map(s => s.trim()).filter(Boolean);
    if (commaparts.length >= 3) {
      // "City, State, Country" -> city = "City, State", country = "Country"
      city = commaparts.slice(0, -1).join(", ");
      country = commaparts[commaparts.length - 1];
    } else if (commaparts.length === 2) {
      // "City, Country" or "City, State"
      city = commaparts[0];
      country = commaparts[1];
    } else if (commaparts.length === 1) {
      // No commas - try splitting by space and take last word as country
      const spaceParts = locationRaw.split(/\s+/).filter(Boolean);
      if (spaceParts.length >= 2) {
        country = spaceParts[spaceParts.length - 1];
        city = spaceParts.slice(0, -1).join(" ");
      } else {
        city = locationRaw;
        country = null;
      }
    }

    try {
      const { data: responseData, error } = await supabase.functions.invoke(
        "profile-onboarding-ai",
        {
          body: {
            userId,
            generateProfile: true,
            quickData: {
              phone: data.phone,
              city,
              country,
              interests: data.interests,
              goals: data.goals,
            },
          },
        }
      );

      if (error) throw error;

      if (responseData.success) {
        const tagCount = responseData.generatedTags?.length || 0;
        // Some AI responses may not echo phone/location back.
        // Use the collected values as a fallback so the review form fills reliably.
        const nextPhone = String(responseData.profileData?.phone ?? data.phone ?? "");
        const nextCity = String(responseData.profileData?.city ?? city ?? "");
        const nextCountry = String(responseData.profileData?.country ?? country ?? "");

        setDraftProfile({
          bio: responseData.profileData.bio,
          phone: nextPhone,
          city: nextCity,
          country: nextCountry,
          suggestedTags: responseData.generatedTags?.map((t: GeneratedTag) => t.name) || [],
          generatedTags: responseData.generatedTags,
        });

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Done! I drafted your bio and tags. Review/edit below, then click \"Save to Profile\".",
          },
        ]);

        toast.success(`Profile draft created with ${tagCount} smart tags!`);
        setIsGenerating(false);
        setCurrentStep(STEP_ORDER.length);
      } else {
        throw new Error(responseData.error || "Failed to generate profile");
      }
    } catch (error) {
      console.error("Error generating profile:", error);
      toast.error("Failed to generate profile. Please try again.");
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitAnswer();
    }
  };

  const saveDraftToProfile = () => {
    if (!draftProfile) return;

    onProfileGenerated({
      bio: draftProfile.bio,
      suggestedTags: draftProfile.suggestedTags,
      phone: draftProfile.phone || undefined,
      city: draftProfile.city || undefined,
      country: draftProfile.country || undefined,
      generatedTags: draftProfile.generatedTags,
    });
  };

  const currentStepKey = currentStep < STEP_ORDER.length ? STEP_ORDER[currentStep] : null;
  const currentConfig = currentStepKey ? STEP_CONFIG[currentStepKey] : null;

  return (
    <div className="flex flex-col h-full max-h-[80vh]">
      {/* Header with progress */}
      <div className="flex items-center gap-3 p-6 border-b bg-gradient-to-r from-muted to-muted-light">
        <ScoutIcon size="md" />
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gmh-slate">Profile Setup</h2>
          <p className="text-sm text-muted-foreground">
            {draftProfile
              ? "Review & save your profile"
              : isComplete
                ? "Creating your profile..."
                : `Step ${currentStep + 1} of ${STEP_ORDER.length}`}
          </p>
        </div>
        {/* Progress dots */}
        <div className="flex gap-1.5">
          {STEP_ORDER.map((_, idx) => (
            <div
              key={idx}
              className={cn(
                "w-2 h-2 rounded-full transition-colors",
                idx < currentStep ? "bg-green-500" :
                idx === currentStep ? "bg-gmh-amber" : "bg-muted-foreground/30"
              )}
            />
          ))}
        </div>
      </div>

      {/* Chat Messages */}
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn(
                "flex gap-3",
                msg.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {msg.role === "assistant" && (
                <ScoutIcon size="sm" className="flex-shrink-0 mt-1" />
              )}
              <div
                className={cn(
                  "rounded-lg px-4 py-3 max-w-[80%] break-words",
                  msg.role === "user"
                    ? "bg-gmh-slate text-white"
                    : "bg-muted border shadow-sm"
                )}
              >
                <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{msg.content}</p>
              </div>
            </div>
          ))}
          {isGenerating && (
            <div className="flex gap-3">
              <ScoutIcon size="sm" className="flex-shrink-0 mt-1" />
              <div className="rounded-lg px-4 py-3 bg-muted border shadow-sm">
                <div className="flex items-center gap-2 text-sm">
                  <Loader2 className="h-4 w-4 animate-spin text-gmh-amber" />
                  <span>Creating your profile & smart tags...</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 border-t bg-background space-y-3">
        {draftProfile && !isGenerating ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                value={draftProfile.phone}
                onChange={(e) => setDraftProfile((p) => (p ? { ...p, phone: e.target.value } : p))}
                placeholder="Phone"
                className="bg-muted border-border"
              />
              <Input
                value={draftProfile.city}
                onChange={(e) => setDraftProfile((p) => (p ? { ...p, city: e.target.value } : p))}
                placeholder="City"
                className="bg-muted border-border"
              />
              <Input
                value={draftProfile.country}
                onChange={(e) => setDraftProfile((p) => (p ? { ...p, country: e.target.value } : p))}
                placeholder="Country"
                className="bg-muted border-border sm:col-span-2"
              />
            </div>

            <Textarea
              value={draftProfile.bio}
              onChange={(e) => setDraftProfile((p) => (p ? { ...p, bio: e.target.value } : p))}
              placeholder="Your bio"
              className="bg-muted border-border min-h-[120px]"
            />

            <div className="flex items-center justify-between gap-2">
              <Button variant="ghost" size="sm" onClick={handleSkipWithConfirmation}>
                Cancel
              </Button>
              <Button onClick={saveDraftToProfile} className="bg-gmh-slate hover:bg-gmh-slate/90">
                Save to Profile
              </Button>
            </div>
          </div>
        ) : !isComplete && !isGenerating ? (
          <>
            <div className="flex gap-2">
              <div className="relative flex-1">
                {currentConfig?.icon && (
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {currentConfig.icon}
                  </div>
                )}
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={currentConfig?.placeholder || "Type your response..."}
                  className={cn("flex-1 bg-muted border-border", currentConfig?.icon && "pl-10")}
                />
              </div>
              <Button
                onClick={submitAnswer}
                disabled={!input.trim()}
                size="icon"
                className="bg-gmh-slate hover:bg-gmh-slate/90"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" onClick={handleSkipWithConfirmation}>
                Skip AI Setup
              </Button>
            </div>
          </>
        ) : isComplete && !isGenerating ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-green-600 text-sm">
              <Check className="h-4 w-4" />
              <span>Draft ready — review below and save when you’re happy.</span>
            </div>
          </div>
        ) : null}
      </div>

      {/* Discard Changes Confirmation Dialog */}
      <AlertDialog open={showDiscardDialog} onOpenChange={setShowDiscardDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard progress?</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved progress in your profile setup. Are you sure you want to skip? Your progress will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continue Setup</AlertDialogCancel>
            <AlertDialogAction onClick={onSkip} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Discard & Skip
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
