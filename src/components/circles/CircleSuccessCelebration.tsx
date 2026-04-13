import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  CheckCircle2, 
  Copy, 
  ExternalLink, 
  Users, 
  Sparkles, 
  BookOpen, 
  Video,
  ArrowRight
} from "lucide-react";
import { toast } from "sonner";

interface CircleSuccessCelebrationProps {
  circle: {
    id: string;
    name: string;
    invite_code: string;
    max_members?: number;
    price_cents?: number;
    pricing_model?: string;
    features_enabled?: Record<string, boolean>;
  };
  onViewCircle: () => void;
  onBrowseCircles: () => void;
}

export function CircleSuccessCelebration({ 
  circle, 
  onViewCircle, 
  onBrowseCircles 
}: CircleSuccessCelebrationProps) {
  const hasConfettiRun = useRef(false);

  useEffect(() => {
    if (hasConfettiRun.current) return;
    hasConfettiRun.current = true;

    // Fire confetti from left side
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { x: 0.1, y: 0.6 },
      colors: ['#EAAA21', '#050C58', '#22c55e', '#3b82f6'],
    });

    // Fire confetti from right side
    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { x: 0.9, y: 0.6 },
        colors: ['#EAAA21', '#050C58', '#22c55e', '#3b82f6'],
      });
    }, 200);

    // Center burst
    setTimeout(() => {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { x: 0.5, y: 0.5 },
        colors: ['#EAAA21', '#050C58', '#22c55e', '#3b82f6'],
      });
    }, 400);
  }, []);

  const inviteLink = `${window.location.origin}/circles/join/${circle.invite_code}`;

  const copyInviteLink = () => {
    navigator.clipboard.writeText(inviteLink);
    toast.success("Invite link copied to clipboard!");
  };

  const featuresCount = circle.features_enabled 
    ? Object.values(circle.features_enabled).filter(Boolean).length 
    : 9;

  const formatPrice = () => {
    if (!circle.price_cents || circle.pricing_model === "free") return "Free";
    return `$${(circle.price_cents / 100).toFixed(0)}/month`;
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* Main Success Card */}
      <Card className="border-green-500/30 bg-gradient-to-b from-green-500/5 to-background overflow-hidden">
        <CardHeader className="text-center pb-4 pt-8">
          {/* Animated Checkmark */}
          <div className="mx-auto w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mb-6 animate-scale-in">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
          </div>
          
          <h1 className="text-3xl font-bold mb-2">
            🎉 Your Circle is Live!
          </h1>
          <p className="text-lg text-muted-foreground">
            <span className="font-semibold text-foreground">{circle.name}</span> has been created successfully
          </p>
        </CardHeader>

        <CardContent className="space-y-6 pb-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
            <div className="text-center">
              <Users className="h-5 w-5 mx-auto mb-1 text-foreground" />
              <p className="text-lg font-semibold">Unlimited</p>
              <p className="text-xs text-muted-foreground">Members</p>
            </div>
            <div className="text-center">
              <Sparkles className="h-5 w-5 mx-auto mb-1 text-foreground" />
              <p className="text-lg font-semibold">{featuresCount}</p>
              <p className="text-xs text-muted-foreground">Features</p>
            </div>
            <div className="text-center">
              <span className="text-xl">💰</span>
              <p className="text-lg font-semibold">{formatPrice()}</p>
              <p className="text-xs text-muted-foreground">Pricing</p>
            </div>
          </div>

          {/* Invite Link */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <span>🔗</span> Share Your Invite Link
            </label>
            <div className="flex gap-2">
              <Input 
                readOnly 
                value={inviteLink}
                className="font-mono text-sm bg-muted/50"
              />
              <Button onClick={copyInviteLink} variant="secondary" className="shrink-0">
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex gap-3">
            <Button 
              className="flex-1 h-12" 
              onClick={onViewCircle}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Go to Circle Dashboard
            </Button>
            <Button 
              variant="outline" 
              className="h-12"
              onClick={onBrowseCircles}
            >
              Browse Categories
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6 border-border">
        <CardHeader className="pb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ArrowRight className="h-5 w-5 text-foreground" />
            Next Steps to Success
          </h2>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <NextStepItem 
              icon={<Video className="h-4 w-4" />}
              title="Host a live session"
              description="Schedule an event in Events"
              onClick={onViewCircle}
            />
            <NextStepItem 
              icon={<Users className="h-4 w-4" />}
              title="Invite your first members"
              description="Share your invite link"
              onClick={copyInviteLink}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function NextStepItem({ 
  icon, 
  title, 
  description, 
  onClick 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string; 
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors text-left group"
    >
      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
        {icon}
      </div>
      <div className="flex-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
    </button>
  );
}
