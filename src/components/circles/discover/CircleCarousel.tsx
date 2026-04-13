import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { CircleCard, BadgeType } from "./CircleCard";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface CircleData {
  id: string;
  name: string;
  description: string | null;
  short_description?: string | null;
  current_members: number;
  price_cents: number;
  pricing_model?: string | null;
  image_url: string | null;
  topic: string | null;
  activityMetric?: string | null;
}

interface CircleCarouselProps {
  title: string;
  subtitle?: string;
  circles: CircleData[];
  badgeType: BadgeType;
  seeAllLink?: string;
  loading?: boolean;
  icon?: React.ReactNode;
}

export function CircleCarousel({
  title,
  subtitle,
  circles,
  badgeType,
  seeAllLink,
  loading = false,
  icon,
}: CircleCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 320; // card width + gap
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  if (!loading && circles.length === 0) {
    return null;
  }

  return (
    <section className="py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-4 lg:px-0">
        <div className="flex items-center gap-3">
          {icon && <div className="text-primary">{icon}</div>}
          <div>
            <h2 className="text-xl font-bold text-foreground">{title}</h2>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Navigation arrows (desktop) */}
          <div className="hidden md:flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => scroll("left")}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => scroll("right")}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* See All link */}
          {seeAllLink && (
            <Button
              variant="ghost"
              size="sm"
              className="text-primary hover:text-primary/80"
              onClick={() => navigate(seeAllLink)}
            >
              See all
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          )}
        </div>
      </div>

      {/* Carousel */}
      <div className="relative">
        {loading ? (
          <div className="flex gap-4 overflow-hidden px-4 lg:px-0">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="min-w-[280px] max-w-[320px] h-[280px] bg-muted rounded-lg animate-pulse flex-shrink-0"
              />
            ))}
          </div>
        ) : (
          <div
            ref={scrollRef}
            className={cn(
              "flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth px-4 lg:px-0",
              "pb-2" // for shadow
            )}
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {circles.map((circle) => (
              <CircleCard
                key={circle.id}
                id={circle.id}
                title={circle.name}
                description={circle.short_description || circle.description}
                memberCount={circle.current_members}
                price={circle.price_cents}
                pricingModel={circle.pricing_model}
                imageUrl={circle.image_url}
                topic={circle.topic}
                badgeType={badgeType}
                activityMetric={circle.activityMetric}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
