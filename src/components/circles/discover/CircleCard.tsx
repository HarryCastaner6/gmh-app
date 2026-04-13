import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, Flame, Sparkles, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

export type BadgeType = "new" | "recommended" | "onFire" | null;

interface CircleCardProps {
  id: string;
  title: string;
  description: string | null;
  memberCount: number;
  activityMetric?: string | null;
  price: number; // in cents
  pricingModel?: string | null; // 'free', 'subscription', 'one_time', etc.
  badgeType?: BadgeType;
  imageUrl?: string | null;
  topic?: string | null;
}

const badgeConfig: Record<NonNullable<BadgeType>, { label: string; icon: React.ReactNode; className: string }> = {
  new: {
    label: "New",
    icon: <Clock className="h-3 w-3" />,
    className: "bg-emerald-500/90 text-white border-emerald-600",
  },
  recommended: {
    label: "Just for you",
    icon: <Sparkles className="h-3 w-3" />,
    className: "bg-primary/90 text-primary-foreground border-primary",
  },
  onFire: {
    label: "On fire",
    icon: <Flame className="h-3 w-3" />,
    className: "bg-destructive text-white border-destructive",
  },
};

export function CircleCard({
  id,
  title,
  description,
  memberCount,
  activityMetric,
  price,
  pricingModel,
  badgeType,
  imageUrl,
  topic,
}: CircleCardProps) {
  const navigate = useNavigate();

  const badge = badgeType ? badgeConfig[badgeType] : null;
  // A circle is free if pricing_model is 'free' OR price is 0
  const isFree = pricingModel === 'free' || price === 0;

  return (
    <Card
      className="group overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer border-border/50 bg-card min-w-[280px] max-w-[320px] flex-shrink-0"
      onClick={() => navigate(`/circles/${id}`)}
    >
      {/* Image Section */}
      <div className="relative h-40 overflow-hidden bg-muted">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
            <Users className="h-12 w-12 text-muted-foreground/50" />
          </div>
        )}

        {/* Badge overlay */}
        {badge && (
          <div className="absolute top-3 left-3">
            <Badge className={cn("flex items-center gap-1 text-xs font-medium", badge.className)}>
              {badge.icon}
              {badge.label}
            </Badge>
          </div>
        )}

        {/* Price badge */}
        <div className="absolute top-3 right-3">
          <Badge
            variant={isFree ? "secondary" : "default"}
            className={cn(
              "text-xs font-semibold",
              isFree
                ? "bg-gmh-slate text-white hover:bg-gmh-slate/90"
                : "bg-primary text-primary-foreground"
            )}
          >
            {isFree ? "Free" : `$${(price / 100).toFixed(0)}/mo`}
          </Badge>
        </div>
      </div>

      <CardContent className="p-4 space-y-3">
        {/* Topic tag */}
        {topic && (
          <Badge variant="outline" className="text-xs text-muted-foreground">
            {topic}
          </Badge>
        )}

        {/* Title */}
        <h3 className="font-semibold text-base text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {title}
        </h3>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
          {description || "Join this circle to connect, learn, and grow together."}
        </p>

        {/* Stats row */}
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{memberCount || 0} members</span>
          </div>

          {activityMetric && (
            <span className="text-xs text-muted-foreground">{activityMetric}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
