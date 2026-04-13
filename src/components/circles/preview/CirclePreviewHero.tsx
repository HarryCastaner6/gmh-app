import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

interface CirclePreviewHeroProps {
  name: string;
  description: string | null;
  coverImageUrl?: string | null;
  priceCents: number;
  videoUrl?: string | null;
  onJoin: () => void;
  onExploreMentor?: () => void;
  onWatchVideo?: () => void;
}

export function CirclePreviewHero({
  name,
  description,
  coverImageUrl,
  priceCents,
  videoUrl,
  onJoin,
  onExploreMentor,
  onWatchVideo,
}: CirclePreviewHeroProps) {
  const priceDisplay = priceCents > 0 
    ? `$${(priceCents / 100).toFixed(0)} / month`
    : "Free · Founding Phase";

  // Default background with beautiful nature/mountain scene
  const defaultBg = "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1920&q=80";

  return (
    <div 
      className="relative h-[360px] md:h-[480px] lg:h-[520px] bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${coverImageUrl || defaultBg})`
      }}
    >
      {/* Subtle dark gradient overlay for text readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/20 to-transparent" />
      
      <div className="relative container mx-auto max-w-6xl px-6 py-12 md:py-16 flex flex-col justify-center h-full">
        {/* Price Badge - Prominent Yellow with hand-drawn circle effect */}
        <div className="mb-5">
          <span className="relative inline-flex items-center px-6 py-2.5 rounded-full bg-[hsl(var(--gmh-amber))] text-[hsl(var(--gmh-slate))] text-sm font-bold shadow-lg">
            {priceDisplay}
            {/* Hand-drawn circle SVG decoration */}
            <svg 
              className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] text-[hsl(var(--gmh-amber))]" 
              viewBox="0 0 120 50" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <ellipse 
                cx="60" 
                cy="25" 
                rx="56" 
                ry="21" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round"
                strokeDasharray="3 6"
                className="opacity-60"
              />
            </svg>
          </span>
        </div>

        {/* Title - Large, bold, white */}
        <h1 
          className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-serif font-bold text-white tracking-tight max-w-4xl leading-[1.1]"
        >
          {name}
        </h1>

        {/* Subtitle */}
        <p className="mt-4 md:mt-5 text-lg md:text-xl text-white/90 max-w-2xl leading-relaxed font-light">
          {description || "A guided space for Finders who want clarity, reflection, and meaningful progress without pressure or noise."}
        </p>

        {/* CTAs - Clean button row */}
        <div className="mt-8 md:mt-10 flex flex-wrap items-center gap-4">
          {/* Primary CTA - Gold/Yellow solid */}
          <Button 
            onClick={onJoin}
            variant="gold"
            size="lg"
            className="px-8 py-6 text-base font-bold shadow-lg hover:shadow-xl transition-all hover:scale-[1.02]"
          >
            Join This Circle
          </Button>
          
          {/* Secondary CTA - White with border */}
          <Button
            onClick={onExploreMentor}
            variant="outline"
            size="lg"
            className="px-8 py-6 text-base font-semibold border-2 border-white text-white bg-white/10 backdrop-blur-sm hover:bg-white hover:text-[hsl(var(--gmh-slate))] transition-all"
          >
            View Business Profile
          </Button>
          
          {/* Video CTA - Only if video exists */}
          {videoUrl && (
            <Button
              onClick={onWatchVideo}
              variant="outline"
              size="lg"
              className="px-6 py-6 text-base font-medium border-2 border-white/60 text-white bg-white/5 backdrop-blur-sm hover:bg-white/20 transition-all gap-2"
            >
              <Play className="h-4 w-4" />
              Watch Introduction
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
