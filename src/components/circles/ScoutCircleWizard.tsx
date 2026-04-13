import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSubscription } from "@/hooks/useSubscription";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { MembershipPricingSelector } from "./MembershipPricingSelector";
import { 
  Loader2, 
  Sparkles, 
  Send, 
  Check, 
  Edit2, 
  ArrowRight,
  MessageCircle,
  Wand2,
  CheckCircle2,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";

interface ExtractedCircleData {
  name?: string;
  topic?: string;
  shortDescription?: string;
  description?: string;
  targetAudience?: string;
  pricingModel?: "free" | "one_time" | "subscription";
  priceCents?: number;
  billingPeriod?: "monthly" | "yearly" | "weekly";
  welcomeMessage?: string;
  maxMembers?: number;
  recommendedTier?: "community" | "starter" | "pro";
  tierReasoning?: string;
}

const TIER_INFO: Record<string, { name: string; price: number; capacity: string; ai: string; color: string }> = {
  community: { name: "Community Circle", price: 0, capacity: "Unlimited members", ai: "Basic Scout", color: "bg-blue-500/10 border-blue-500/30 text-blue-700" },
  starter: { name: "Starter Circle", price: 7, capacity: "Unlimited members", ai: "Enhanced Scout", color: "bg-green-500/10 border-green-500/30 text-green-700" },
  pro: { name: "Pro Circle", price: 97, capacity: "Unlimited members", ai: "Full SmartMatch", color: "bg-amber-500/10 border-amber-500/30 text-amber-700" },
};

interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface ScoutConversationState {
  messages: Message[];
  step: number;
  extractedData: ExtractedCircleData | null;
  currentOptions: string[] | null;
  showPreview: boolean;
}

interface ScoutCircleWizardProps {
  onComplete: (data: ExtractedCircleData) => void;
  onSwitchToManual: () => void;
  initialState?: ScoutConversationState;
  onStateChange?: (state: ScoutConversationState) => void;
}

export function ScoutCircleWizard({ onComplete, onSwitchToManual, initialState, onStateChange }: ScoutCircleWizardProps) {
  const { plan, isFoundingMember, canMonetize } = useSubscription();
  const [messages, setMessages] = useState<Message[]>(initialState?.messages || []);
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(!initialState?.messages?.length);
  const [isSending, setIsSending] = useState(false);
  const [step, setStep] = useState(initialState?.step || 0);
  const [extractedData, setExtractedData] = useState<ExtractedCircleData | null>(initialState?.extractedData || null);
  const [showPreview, setShowPreview] = useState(initialState?.showPreview || false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [currentOptions, setCurrentOptions] = useState<string[] | null>(initialState?.currentOptions || null);
  // Show plan/tier cards when Scout asks about packages/tiers.
  // (Membership price uses the quick option buttons from `options`.)
  const [showPlanCards, setShowPlanCards] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sanitizeAssistantDisplay = (content: string) => {
    if (!content) return "";

    const withoutClosedFences = content.replace(/```[a-z]*\s*\n?[\s\S]*?```/gi, "");
    const openFenceIndex = withoutClosedFences.search(/```[a-z]*/i);
    const withoutOpenFence = openFenceIndex >= 0
      ? withoutClosedFences.slice(0, openFenceIndex)
      : withoutClosedFences;

    const artifactIndex = withoutOpenFence.search(/["']?(extracted|extractedData|complete|options)["']?\s*:/i);
    const withoutArtifacts = artifactIndex >= 0
      ? withoutOpenFence.slice(0, artifactIndex)
      : withoutOpenFence;

    return withoutArtifacts.replace(/\n{3,}/g, "\n\n").trim();
  };
  
  // Check if user has an active circle plan subscription
  const hasActivePlan = plan !== 'free' || isFoundingMember;

  // Debug logging for state changes
  console.log("[LuminaCircleWizard] Render state:", { 
    isLoading, 
    showPreview, 
    hasExtractedData: !!extractedData, 
    step,
    messagesCount: messages.length,
    hasInitialState: !!initialState
  });

  // Notify parent of state changes for draft persistence
  useEffect(() => {
    if (onStateChange && messages.length > 0) {
      onStateChange({
        messages,
        step,
        extractedData,
        currentOptions,
        showPreview
      });
    }
  }, [messages, step, extractedData, currentOptions, showPreview, onStateChange]);

  useEffect(() => {
    // Only initialize if we don't have existing messages
    if (!initialState?.messages?.length) {
      initializeConversation();
    }
  }, []);

  useEffect(() => {
    // Auto-scroll to bottom when messages change with slight delay for rendering
    const scrollToBottom = () => {
      if (scrollRef.current) {
        const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (scrollElement) {
          scrollElement.scrollTop = scrollElement.scrollHeight;
        } else {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      }
    };
    // Use requestAnimationFrame to ensure DOM has updated
    requestAnimationFrame(() => {
      setTimeout(scrollToBottom, 50);
    });
  }, [messages]);

  const initializeConversation = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("lumina-circle-wizard", {
        body: { 
          step: 0,
          userPlan: plan,
          isFoundingMember,
        },
      });

      if (error) throw error;

      setMessages([{ role: "assistant", content: data.message }]);
    } catch (error) {
      console.error("Init error:", error);
      toast.error("Failed to start Scout wizard");
      onSwitchToManual();
    } finally {
      setIsLoading(false);
    }
  };

  const parseMaybeNumber = (value: unknown): number | undefined => {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
      const n = Number(value);
      return Number.isFinite(n) ? n : undefined;
    }
    return undefined;
  };

  const normalizeExtractedData = (incoming: any): ExtractedCircleData => {
    const next: ExtractedCircleData = { ...(incoming || {}) };
    // Coerce commonly-mis-typed numeric fields from the model.
    const price = parseMaybeNumber(next.priceCents);
    if (price !== undefined) next.priceCents = Math.max(0, Math.round(price));
    const maxMembers = parseMaybeNumber(next.maxMembers);
    if (maxMembers !== undefined) next.maxMembers = Math.max(0, Math.round(maxMembers));
    return next;
  };

  const membershipPromptKeywords = [
    "membership price",
    "charge members",
    "members will pay",
    "what would you like to charge",
    "set for your circle",
    "custom price",
    "$/month",
    "$29",
    "$49",
    "$99",
    "$199",
    "💰",
  ];

  const inferMembershipPricingFromConversation = (history: Message[]) => {
    // Only infer from the user's answer that comes *after* the membership pricing prompt.
    let promptIndex = -1;
    for (let i = history.length - 1; i >= 0; i--) {
      const m = history[i];
      if (m.role !== "assistant") continue;
      const text = m.content.toLowerCase();
      if (membershipPromptKeywords.some((k) => text.includes(k))) {
        promptIndex = i;
        break;
      }
    }
    if (promptIndex === -1) return null;

    const userAnswer = history.slice(promptIndex + 1).find((m) => m.role === "user")?.content;
    if (!userAnswer) return null;

    const raw = userAnswer.toLowerCase().trim();
    if (!raw) return null;

    // Free
    if (raw.includes("free") || raw === "$0" || raw.includes("$0")) {
      return {
        pricingModel: "free" as ExtractedCircleData["pricingModel"],
        priceCents: 0,
        billingPeriod: "monthly" as ExtractedCircleData["billingPeriod"],
      };
    }

    // One-time vs subscription
    const isOneTime = raw.includes("one-time") || raw.includes("one time") || raw.includes("lifetime");
    const billingPeriod = raw.includes("year") || raw.includes("annual") || raw.includes("/yr")
      ? ("yearly" as const)
      : raw.includes("week") || raw.includes("/wk")
        ? ("weekly" as const)
        : ("monthly" as const);

    const match = raw.match(/\$\s*(\d+(?:\.\d{1,2})?)/);
    const amount = match ? Number(match[1]) : undefined;
    if (!amount || !Number.isFinite(amount) || amount <= 0) return null;

    return {
      pricingModel: (isOneTime ? "one_time" : "subscription") as ExtractedCircleData["pricingModel"],
      priceCents: Math.round(amount * 100),
      billingPeriod: isOneTime ? undefined : billingPeriod,
    };
  };

  const handleSendMessage = async (messageOverride?: string) => {
    const messageToSend = messageOverride || userInput;
    if (!messageToSend.trim() || isSending) return;

    const newMessage: Message = { role: "user", content: messageToSend };
    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    setUserInput("");
    setCurrentOptions(null); // Clear options when sending
    setIsSending(true);

    try {
      const { data, error } = await supabase.functions.invoke("lumina-circle-wizard", {
        body: {
          step: step + 1,
          userMessage: messageToSend,
          conversationHistory: messages,
          currentData: extractedData,
          userPlan: plan,
          isFoundingMember,
        },
      });

      // Check for rate limit/payment errors in the response data
      if (data?.error) {
        if (data.error.includes("Rate limit") || data.error.includes("429")) {
          toast.error("Rate limit reached. Please wait a moment and try again.");
          return;
        }
        if (data.error.includes("credits") || data.error.includes("402")) {
          toast.error("AI credits depleted. Please add credits to continue.");
          return;
        }
        throw new Error(data.error);
      }

      if (error) throw error;

      setMessages([...updatedMessages, { role: "assistant", content: data.message }]);
      setStep((prev) => prev + 1);

      // Set options if provided
      if (data.options && Array.isArray(data.options)) {
        setCurrentOptions(data.options);
      } else {
        setCurrentOptions(null);
      }

      // Show membership pricing selector when Scout asks about pricing/price.
      const pricingKeywords = [
        "price", "pricing", "charge", "membership fee", "cost", "how much",
        "free or paid", "monetize", "subscription", "payment",
      ];
      const messageText = String(data.message || "").toLowerCase();
      const optionsText = Array.isArray(data.options) ? data.options.join(" ").toLowerCase() : "";
      const isPricingQuestion = pricingKeywords.some((k) => messageText.includes(k) || optionsText.includes(k));
      setShowPlanCards(isPricingQuestion && !data.complete);

      if (data.extractedData) {
        console.log("[LuminaCircleWizard] Received extractedData:", data.extractedData);
        const normalized = normalizeExtractedData(data.extractedData);

        // If the model didn't set membership price correctly, infer it from the conversation.
        const historyWithAssistant: Message[] = [...updatedMessages, { role: "assistant", content: data.message }];
        const inferredPricing = inferMembershipPricingFromConversation(historyWithAssistant);

        setExtractedData((prev) => {
          const base = prev ? { ...prev, ...normalized } : normalized;
          if (!inferredPricing) return base;
          // Only fill missing/blank pricing fields.
          const hasModelPrice = typeof base.priceCents === "number" && base.priceCents > 0;
          const hasModelPricing = base.pricingModel && base.pricingModel !== "free";
          if (hasModelPrice || hasModelPricing) return base;
          return { ...base, ...inferredPricing };
        });
        toast.success("Circle details updated!");
      }

      if (data.complete && data.extractedData) {
        console.log("[LuminaCircleWizard] Wizard complete! Showing preview...");
        setShowPreview(true);
        setShowPlanCards(false);
      }
    } catch (error: any) {
      console.error("Send error:", error);
      const errorMsg = error?.message || "";
      if (errorMsg.includes("429") || errorMsg.includes("Rate limit") || errorMsg.includes("rate limit")) {
        toast.error("Rate limit reached. Please wait a moment and try again.");
      } else if (errorMsg.includes("402") || errorMsg.includes("credits")) {
        toast.error("AI credits depleted. Please add credits to continue.");
      } else {
        toast.error("Failed to send message. Please try again.");
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleOptionClick = (option: string) => {
    handleSendMessage(option);
  };

  const handlePricingSelect = (message: string) => {
    setShowPlanCards(false);
    handleSendMessage(message);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFieldEdit = (field: string, value: any) => {
    if (extractedData) {
      setExtractedData({ ...extractedData, [field]: value });
    }
  };

  const handleConfirm = () => {
    if (!extractedData) return;
    // Final pass: ensure membership pricing is present if the user answered it.
    const inferredPricing = inferMembershipPricingFromConversation(messages);
    const normalized = normalizeExtractedData(extractedData);
    onComplete({ ...normalized, ...(inferredPricing || {}) });
  };

  const handleRestart = () => {
    setMessages([]);
    setStep(0);
    setExtractedData(null);
    setShowPreview(false);
    setCurrentOptions(null);
    setUserInput("");
    setIsLoading(true);
    initializeConversation();
    toast.info("Conversation restarted");
  };

  const formatPrice = (cents?: number, model?: string, period?: string) => {
    if (model === "free" || !cents) return "Free";
    const price = (cents / 100).toFixed(2);
    if (model === "subscription") {
      return `$${price}/${period === "yearly" ? "year" : period === "weekly" ? "week" : "month"}`;
    }
    return `$${price} one-time`;
  };

  // Debug banner removed for production

  if (isLoading) {
    return (
      <Card className="max-w-2xl mx-auto mt-8">
        <CardContent className="flex justify-center items-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Starting Scout wizard...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Preview/Confirmation View
  if (showPreview && extractedData) {
    console.log("[LuminaCircleWizard] Rendering preview mode with data:", extractedData);
    return (
      <Card className="max-w-2xl mx-auto mt-8">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Wand2 className="h-5 w-5 text-primary" />
            <CardTitle>Review Your Circle</CardTitle>
          </div>
          <CardDescription>
            Here's what Scout created based on our conversation. Click any field to edit.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Name */}
          <div className="group">
            <label className="text-sm font-medium text-muted-foreground">Circle Name</label>
            {editingField === "name" ? (
              <Input
                value={extractedData.name || ""}
                onChange={(e) => handleFieldEdit("name", e.target.value)}
                onBlur={() => setEditingField(null)}
                autoFocus
              />
            ) : (
              <div 
                className="p-2 rounded-md border border-transparent hover:border-border hover:bg-muted/50 cursor-pointer flex items-center justify-between"
                onClick={() => setEditingField("name")}
              >
                <span className="font-medium">{extractedData.name || "Untitled Circle"}</span>
                <Edit2 className="h-4 w-4 opacity-0 group-hover:opacity-50" />
              </div>
            )}
          </div>

          {/* Topic */}
          <div className="group">
            <label className="text-sm font-medium text-muted-foreground">Topic</label>
            {editingField === "topic" ? (
              <Input
                value={extractedData.topic || ""}
                onChange={(e) => handleFieldEdit("topic", e.target.value)}
                onBlur={() => setEditingField(null)}
                autoFocus
              />
            ) : (
              <div 
                className="p-2 rounded-md border border-transparent hover:border-border hover:bg-muted/50 cursor-pointer flex items-center justify-between"
                onClick={() => setEditingField("topic")}
              >
                <Badge variant="secondary">{extractedData.topic || "General"}</Badge>
                <Edit2 className="h-4 w-4 opacity-0 group-hover:opacity-50" />
              </div>
            )}
          </div>

          {/* Short Description */}
          <div className="group">
            <label className="text-sm font-medium text-muted-foreground">Short Description</label>
            {editingField === "shortDescription" ? (
              <Input
                value={extractedData.shortDescription || ""}
                onChange={(e) => handleFieldEdit("shortDescription", e.target.value)}
                onBlur={() => setEditingField(null)}
                autoFocus
              />
            ) : (
              <div 
                className="p-2 rounded-md border border-transparent hover:border-border hover:bg-muted/50 cursor-pointer flex items-center justify-between"
                onClick={() => setEditingField("shortDescription")}
              >
                <span>{extractedData.shortDescription || "No description"}</span>
                <Edit2 className="h-4 w-4 opacity-0 group-hover:opacity-50" />
              </div>
            )}
          </div>

          {/* Full Description */}
          <div className="group">
            <label className="text-sm font-medium text-muted-foreground">Full Description</label>
            {editingField === "description" ? (
              <Textarea
                value={extractedData.description || ""}
                onChange={(e) => handleFieldEdit("description", e.target.value)}
                onBlur={() => setEditingField(null)}
                rows={4}
                autoFocus
              />
            ) : (
              <div 
                className="p-2 rounded-md border border-transparent hover:border-border hover:bg-muted/50 cursor-pointer"
                onClick={() => setEditingField("description")}
              >
                <p className="text-sm whitespace-pre-wrap">{extractedData.description || "No description"}</p>
                <Edit2 className="h-4 w-4 opacity-0 group-hover:opacity-50 mt-2" />
              </div>
            )}
          </div>

          {/* Target Audience */}
          <div className="group">
            <label className="text-sm font-medium text-muted-foreground">Target Audience</label>
            {editingField === "targetAudience" ? (
              <Input
                value={extractedData.targetAudience || ""}
                onChange={(e) => handleFieldEdit("targetAudience", e.target.value)}
                onBlur={() => setEditingField(null)}
                autoFocus
              />
            ) : (
              <div 
                className="p-2 rounded-md border border-transparent hover:border-border hover:bg-muted/50 cursor-pointer flex items-center justify-between"
                onClick={() => setEditingField("targetAudience")}
              >
                <span>{extractedData.targetAudience || "Everyone"}</span>
                <Edit2 className="h-4 w-4 opacity-0 group-hover:opacity-50" />
              </div>
            )}
          </div>

          {/* Active Plan Status */}
          {hasActivePlan && (
            <div className="p-4 rounded-lg border-2 border-green-500/30 bg-green-500/5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-700">
                    {isFoundingMember ? 'Partner' : `${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan`} Active
                  </p>
                  <p className="text-xs text-green-600">
                    {isFoundingMember 
                      ? 'You have lifetime access to all Circle features' 
                      : 'Your subscription is active and ready to use'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Recommended Tier */}
          {extractedData.recommendedTier && TIER_INFO[extractedData.recommendedTier] && (
            <div className="p-4 rounded-lg border-2 border-primary/30 bg-primary/5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <label className="text-sm font-medium text-primary">Recommended Package</label>
                </div>
                {hasActivePlan && (
                  <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                    <Check className="h-3 w-3 mr-1" /> Purchased
                  </Badge>
                )}
              </div>
              <div className={`p-3 rounded-md border ${TIER_INFO[extractedData.recommendedTier].color}`}>
                <div className="flex justify-between items-center">
                  <span className="font-semibold">{TIER_INFO[extractedData.recommendedTier].name}</span>
                  <Badge variant="outline">
                    {hasActivePlan && TIER_INFO[extractedData.recommendedTier].price === 0 
                      ? 'Free' 
                      : `$${TIER_INFO[extractedData.recommendedTier].price}/month`}
                  </Badge>
                </div>
                <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                    <span>{TIER_INFO[extractedData.recommendedTier].capacity}</span>
                  <span>{TIER_INFO[extractedData.recommendedTier].ai}</span>
                </div>
              </div>
              {extractedData.tierReasoning && (
                <p className="text-xs text-muted-foreground mt-2 italic">"{extractedData.tierReasoning}"</p>
              )}
            </div>
          )}

          <Separator />

          {/* Membership Pricing - What members pay to join */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Membership Price</label>
              <p className="font-medium">
                {formatPrice(extractedData.priceCents, extractedData.pricingModel, extractedData.billingPeriod)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">What members pay to join</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Circle Capacity</label>
              <p className="font-medium">Unlimited members</p>
              <p className="text-xs text-muted-foreground mt-1">Built for growth</p>
            </div>
          </div>

          {/* Revenue Share Info */}
          {extractedData.priceCents && extractedData.priceCents > 0 && (
            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
              <p className="text-sm text-green-700">
                <strong>Your Revenue:</strong> You'll earn {isFoundingMember ? '100%' : plan === 'pro' ? '97.3%' : '93%'} of each membership payment
                {!isFoundingMember && <span className="text-muted-foreground"> ({plan === 'pro' ? '2.7%' : '7%'} platform fee)</span>}
              </p>
            </div>
          )}

          {/* Welcome Message */}
          {extractedData.welcomeMessage && (
            <div className="group">
              <label className="text-sm font-medium text-muted-foreground">Welcome Message</label>
              {editingField === "welcomeMessage" ? (
                <Textarea
                  value={extractedData.welcomeMessage || ""}
                  onChange={(e) => handleFieldEdit("welcomeMessage", e.target.value)}
                  onBlur={() => setEditingField(null)}
                  rows={3}
                  autoFocus
                />
              ) : (
                <div 
                  className="p-3 rounded-md bg-primary/5 border border-primary/20 cursor-pointer"
                  onClick={() => setEditingField("welcomeMessage")}
                >
                  <p className="text-sm italic">"{extractedData.welcomeMessage}"</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={() => setShowPreview(false)}>
            <MessageCircle className="mr-2 h-4 w-4" />
            Continue Conversation
          </Button>
          <Button onClick={handleConfirm}>
            <Check className="mr-2 h-4 w-4" />
            Create Circle
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // Conversation View
  return (
    <Card className="max-w-2xl mx-auto mt-8">
      <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <CardTitle>Create Circle</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleRestart}
                title="Restart conversation"
              >
                <RefreshCw className="h-4 w-4 mr-1" />
                Restart
              </Button>
              <Button variant="ghost" size="sm" onClick={onSwitchToManual}>
                Switch to Manual
              </Button>
            </div>
          </div>
          <CardDescription>
            Answer a few questions and we'll help set up your circle
          </CardDescription>
        </CardHeader>
        <CardContent>
        <ScrollArea className="h-[350px] pr-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-lg ${
                    message.role === "assistant"
                      ? "bg-primary/10 border border-primary/20"
                      : "bg-muted"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="flex items-center gap-1 mb-1">
                      <Sparkles className="h-3 w-3 text-primary" />
                      <span className="text-xs font-medium text-primary">Scout</span>
                    </div>
                  )}
                  <p className="text-sm whitespace-pre-wrap">
                    {message.role === "assistant" ? sanitizeAssistantDisplay(message.content) : message.content}
                  </p>
                </div>
              </div>
            ))}
            {isSending && (
              <div className="flex justify-start">
                <div className="bg-primary/10 border border-primary/20 p-3 rounded-lg">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Membership Pricing Selector - Show when AI asks about pricing */}
        {showPlanCards && !isSending && (
          <MembershipPricingSelector
            onSelectPricing={handlePricingSelect}
            disabled={isSending}
          />
        )}

        {/* Quick Option Buttons - Hide when showing pricing cards */}
        {currentOptions && currentOptions.length > 0 && !isSending && !showPlanCards && (
          <div className="mt-3 flex flex-wrap gap-2">
            {currentOptions.map((option, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                onClick={() => handleOptionClick(option)}
                className="text-sm hover:bg-primary/10 hover:border-primary/50 transition-colors"
              >
                {option}
              </Button>
            ))}
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <Input
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={currentOptions ? "Or type your own answer..." : "Type your answer..."}
            disabled={isSending}
            className="flex-1"
          />
          <Button 
            onClick={() => handleSendMessage()} 
            disabled={!userInput.trim() || isSending}
            size="icon"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>

        {extractedData && !showPreview && (
          <div className="mt-4 p-3 rounded-lg bg-muted/50 border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">Circle details captured</span>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowPreview(true)}>
                Preview & Edit
                <ArrowRight className="ml-2 h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
