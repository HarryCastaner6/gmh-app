import { useState } from "react";
import { useScoutRecommendations } from "@/hooks/useScoutRecommendations";
import { ExternalLink, BookOpen, Calendar, Users, Sparkles } from "lucide-react";

interface ScoutRecommendationCardProps {
  circleId: string;
  type: "circle" | "content" | "event" | "mentor";
  itemId: string;
  itemType: string;
  title: string;
  description: string;
  context?: string;
  actionLabel?: string;
  onAction?: () => void;
  href?: string;
}

export function ScoutRecommendationCard({
  circleId,
  type,
  itemId,
  itemType,
  title,
  description,
  context,
  actionLabel = "Learn More",
  onAction,
  href,
}: ScoutRecommendationCardProps) {
  const { trackRecommendation, trackClick } = useScoutRecommendations();
  const [recommendationId, setRecommendationId] = useState<string | null>(null);
  const [isTracked, setIsTracked] = useState(false);

  // Track when card becomes visible
  const handleVisible = async () => {
    if (isTracked) return;
    
    const rec = await trackRecommendation({
      circleId,
      recommendationType: type,
      recommendedItemId: itemId,
      recommendedItemType: itemType,
      context,
    });
    
    if (rec) {
      setRecommendationId(rec.id);
      setIsTracked(true);
    }
  };

  // Track click
  const handleClick = async () => {
    if (recommendationId) {
      await trackClick(recommendationId);
    }
    
    if (onAction) {
      onAction();
    } else if (href) {
      window.open(href, "_blank");
    }
  };

  // Get icon based on type
  const getIcon = () => {
    switch (type) {
      case "circle": return <Users className="h-4 w-4" />;
      case "content": return <BookOpen className="h-4 w-4" />;
      case "event": return <Calendar className="h-4 w-4" />;
      case "mentor": return <Users className="h-4 w-4" />;
      default: return <Sparkles className="h-4 w-4" />;
    }
  };

  return (
    <div 
      className="p-4 rounded-2xl bg-[#FFF9EC] border border-[hsl(41,82%,52%)]/30 hover:shadow-md transition-all"
      onMouseEnter={handleVisible}
    >
      <div className="flex items-start gap-3">
        {/* Scout Icon */}
        <div 
          className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center"
          style={{
            background: "radial-gradient(circle at 30% 20%, #FFF9E9 0%, #EAAA21 45%, #B2780D 100%)"
          }}
        >
          <span className="text-white text-sm font-medium">Φ</span>
        </div>
        
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-[hsl(38,65%,33%)] font-medium flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              Scout suggests
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[hsl(41,82%,52%)]/15 text-[hsl(38,65%,33%)]">
              {type}
            </span>
          </div>
          
          {/* Title */}
          <h4 className="font-semibold text-[hsl(240,92%,11%)] mb-1 flex items-center gap-2">
            {getIcon()}
            {title}
          </h4>
          
          {/* Description */}
          <p className="text-sm text-[hsl(237,17%,37%)] mb-2 line-clamp-2">
            {description}
          </p>
          
          {/* Context */}
          {context && (
            <p className="text-xs text-[hsl(38,65%,33%)] italic mb-2">
              "{context}"
            </p>
          )}
          
          {/* Action */}
          <button
            onClick={handleClick}
            className="text-sm text-[hsl(240,92%,11%)] font-medium hover:underline flex items-center gap-1"
          >
            {actionLabel}
            <ExternalLink className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
