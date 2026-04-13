import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface ScoutOnboardingProps {
  circleId: string;
  circleName: string;
  onComplete: () => void;
}

interface Message {
  type: "lumina" | "user";
  content: string;
}

export function ScoutOnboarding({
  circleId,
  circleName,
  onComplete,
}: ScoutOnboardingProps) {
  const { user } = useAuth();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [conversation, setConversation] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    initializeOnboarding();
  }, []);

  const initializeOnboarding = async () => {
    if (!user) return;

    try {
      // Create onboarding session
      const { data: session, error: sessionError } = await supabase
        .from("lumina_onboarding_sessions")
        .insert({
          user_id: user.id,
          circle_id: circleId,
          session_type: "circle_onboarding",
        })
        .select()
        .single();

      if (sessionError) throw sessionError;
      setSessionId(session.id);

      // Get initial greeting from Lumina
      const { data, error } = await supabase.functions.invoke("lumina-onboarding", {
        body: {
          circleId,
          circleName,
          step: 0,
          sessionId: session.id,
        },
      });

      if (error) throw error;

      setConversation([
        {
          type: "lumina",
          content: data.message,
        },
      ]);
    } catch (error) {
      console.error("Onboarding init error:", error);
      toast.error("Failed to start onboarding");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || !sessionId) return;

    const newUserMessage: Message = {
      type: "user",
      content: userInput,
    };

    setConversation((prev) => [...prev, newUserMessage]);
    setUserInput("");
    setIsSending(true);

    try {
      const { data, error } = await supabase.functions.invoke("lumina-onboarding", {
        body: {
          circleId,
          circleName,
          step: step + 1,
          sessionId,
          userMessage: userInput,
          conversation,
        },
      });

      if (error) throw error;

      const luminaMessage: Message = {
        type: "lumina",
        content: data.message,
      };

      setConversation((prev) => [...prev, luminaMessage]);
      setStep((prev) => prev + 1);

      // Check if onboarding is complete
      if (data.complete) {
        setTimeout(() => {
          completeOnboarding();
        }, 2000);
      }
    } catch (error) {
      console.error("Send message error:", error);
      toast.error("Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const completeOnboarding = async (skipped: boolean = false) => {
    if (!sessionId) {
      // If no session was created, just complete
      onComplete();
      return;
    }

    try {
      await supabase
        .from("lumina_onboarding_sessions")
        .update({
          completed: true,
          completed_at: new Date().toISOString(),
        })
        .eq("id", sessionId);

      if (!skipped) {
        toast.success("Welcome to the Circle!");
      }
      onComplete();
    } catch (error) {
      console.error("Complete onboarding error:", error);
      // Still call onComplete even if DB update fails
      onComplete();
    }
  };

  const handleSkipOnboarding = async () => {
    await completeOnboarding(true);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto bg-white">
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-5 w-5 text-gmh-amber" />
          <CardTitle className="text-gmh-slate">Welcome to {circleName}!</CardTitle>
        </div>
        <CardDescription className="text-gmh-slate/70">
          Scout AI will guide you through getting started in this Circle
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 mb-4 max-h-[400px] overflow-y-auto">
          {conversation.map((message, index) => (
            <div
              key={index}
              className={`p-4 rounded-xl ${
                message.type === "lumina"
                  ? "bg-gradient-to-br from-[#E6E6FF] to-[#F0EDFF] border border-[#D8B4FE]/30 shadow-sm"
                  : "bg-[#F5F3EE] border border-[#E8E6E1]"
              }`}
            >
              <div className="flex items-start gap-2 mb-2">
                {message.type === "lumina" && (
                  <Sparkles className="h-4 w-4 text-gmh-amber shrink-0 mt-0.5" />
                )}
                <span className="font-semibold text-sm text-gmh-slate">
                  {message.type === "lumina" ? "Scout AI" : "You"}
                </span>
              </div>
              <p className="text-sm whitespace-pre-wrap text-gmh-slate/90">{message.content}</p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <Textarea
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Type your response..."
            className="min-h-[100px]"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
          />
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button
          variant="outline"
          onClick={handleSkipOnboarding}
          disabled={isSending}
        >
          Skip Onboarding
        </Button>
        <Button
          onClick={handleSendMessage}
          disabled={!userInput.trim() || isSending}
        >
          {isSending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <CheckCircle className="mr-2 h-4 w-4" />
              Send Response
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
