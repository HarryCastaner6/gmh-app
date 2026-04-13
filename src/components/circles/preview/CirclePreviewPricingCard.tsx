import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Play } from "lucide-react";

interface CirclePreviewPricingCardProps {
  name: string;
  priceCents: number;
  billingPeriod?: string;
  videoUrl?: string | null;
  onJoin: () => void;
  onWatchVideo?: () => void;
}

export function CirclePreviewPricingCard({
  name,
  priceCents,
  billingPeriod = "month",
  videoUrl,
  onJoin,
  onWatchVideo,
}: CirclePreviewPricingCardProps) {
  const isFree = priceCents === 0;
  const priceDisplay = isFree 
    ? "Free" 
    : `$${(priceCents / 100).toFixed(0)}`;

  const includedItems = [
    "Guided discussion threads and reflection prompts",
    "Occasional live sessions announced in advance",
    "Early previews and feedback invitations",
  ];

  return (
    <Card className="sticky top-24 rounded-2xl shadow-xl border-0 overflow-hidden">
      {/* Decorative gradient header */}
      <div className="h-28 bg-gradient-to-br from-[hsl(var(--gmh-slate))] via-[hsl(237,89%,31%)] to-[hsl(234,84%,52%)] relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        </div>
        <div className="relative p-5">
          <span className="text-xs text-white/70 uppercase tracking-wider font-medium">Get Myself Help Circle</span>
          <h3 className="text-lg font-semibold text-white mt-1">A calm space for real questions</h3>
        </div>
      </div>

      <CardContent className="p-6">
        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-5">
          <span className="px-3 py-1 text-xs font-medium rounded-full bg-[hsl(var(--cozy-accent-soft))] text-[hsl(var(--gmh-slate))]">
            Guided
          </span>
          <span className="px-3 py-1 text-xs font-medium rounded-full bg-[hsl(var(--cozy-accent-soft))] text-[hsl(var(--gmh-slate))]">
            Ethical container
          </span>
          <span className="px-3 py-1 text-xs font-medium rounded-full bg-[hsl(var(--cozy-accent-soft))] text-[hsl(var(--gmh-slate))]">
            Finder first
          </span>
        </div>

        {/* Tier Name */}
        <div className="mb-4">
          <p className="text-xs uppercase tracking-wider text-[hsl(var(--cozy-text-soft))] font-medium">
            {isFree ? "Founding Access" : "Membership"}
          </p>
          <p className="text-sm text-[hsl(var(--cozy-text-soft))] mt-0.5">
            {isFree ? "Start here. No pressure. No performance." : "Join a guided space for real growth."}
          </p>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-1 mb-6">
          <span className="text-4xl font-bold text-[hsl(var(--gmh-slate))]">{priceDisplay}</span>
          {!isFree && (
            <span className="text-[hsl(var(--cozy-text-soft))]">/ {billingPeriod}</span>
          )}
        </div>

        {/* Primary CTA */}
        <Button 
          onClick={onJoin}
          variant="gold"
          size="lg"
          className="w-full py-6 text-base font-semibold shadow-md hover:shadow-lg transition-shadow"
        >
          Join This Circle
        </Button>

        {/* Video CTA */}
        {videoUrl && onWatchVideo && (
          <Button
            onClick={onWatchVideo}
            variant="outline"
            size="lg"
            className="w-full mt-3 py-5 text-sm font-medium gap-2"
          >
            <Play className="h-4 w-4" />
            Watch Circle Introduction
          </Button>
        )}

        {/* Included Items */}
        <div className="mt-6 pt-6 border-t border-[hsl(var(--cozy-border-soft))]">
          <p className="text-xs uppercase tracking-wider text-[hsl(var(--cozy-text-soft))] font-medium mb-3">
            What's included
          </p>
          <ul className="space-y-3">
            {includedItems.map((item, index) => (
              <li key={index} className="flex items-start gap-2.5 text-sm text-[hsl(var(--cozy-text-main))]">
                <Check className="h-4 w-4 text-[hsl(var(--gmh-amber))] mt-0.5 flex-shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
