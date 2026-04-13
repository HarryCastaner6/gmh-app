import { useState } from "react";
import { useScoutInsights, InsightType } from "@/hooks/useScoutInsights";
import { Loader2, RefreshCw, Users, BookOpen, MessageSquare, Sparkles, AlertTriangle } from "lucide-react";
import { CozyCard } from "./CozyCircleShell";
import { ScoutRecommendationCard } from "./ScoutRecommendationCard";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";

interface ScoutInsightsPanelProps {
  circleId: string;
  isGuide?: boolean;
}

export function ScoutInsightsPanel({ circleId, isGuide = false }: ScoutInsightsPanelProps) {
  const { insights, loading, aiLimitReached, generateInsight } = useScoutInsights(circleId);
  const [activeTab, setActiveTab] = useState<InsightType>("weekly_summary");

  const tabs: { type: InsightType; label: string; icon: React.ReactNode }[] = [
    { type: "weekly_summary", label: "Summary", icon: <Sparkles className="h-3.5 w-3.5" /> },
    { type: "conversation_themes", label: "Themes", icon: <MessageSquare className="h-3.5 w-3.5" /> },
    { type: "member_connections", label: "Connections", icon: <Users className="h-3.5 w-3.5" /> },
    { type: "resource_recommendations", label: "Resources", icon: <BookOpen className="h-3.5 w-3.5" /> },
  ];

  const currentInsight = insights[activeTab];
  const isLoading = loading[activeTab];

  const handleGenerate = () => {
    if (!aiLimitReached) {
      generateInsight(activeTab);
    }
  };

  return (
    <CozyCard 
      title="Scout Insights" 
      subtitle="AI-powered Circle intelligence"
    >
      {/* Tabs */}
      <div className="flex gap-1 mb-4 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.type}
            onClick={() => setActiveTab(tab.type)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all ${
              activeTab === tab.type
                ? "bg-[hsl(240,92%,11%)] text-white font-medium"
                : "text-[hsl(237,17%,37%)] hover:bg-[hsl(240,92%,11%)]/5"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="min-h-[200px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-48">
            <div className="w-12 h-12 rounded-full bg-[hsl(41,82%,52%)]/10 flex items-center justify-center mb-3">
              <Loader2 className="h-6 w-6 animate-spin text-[hsl(41,82%,52%)]" />
            </div>
            <p className="text-sm text-[hsl(237,17%,37%)]">Scout is analyzing...</p>
          </div>
        ) : currentInsight ? (
          <div className="space-y-3">
            <div className="prose prose-sm max-w-none">
              <div className="text-sm text-[hsl(240,92%,11%)] whitespace-pre-wrap leading-relaxed">
                {currentInsight.insight}
              </div>
            </div>
            
            {/* Show recommendation cards for resource type */}
            {activeTab === "resource_recommendations" && currentInsight?.recommendations && currentInsight.recommendations.length > 0 && (
              <div className="space-y-3 mt-4">
                {currentInsight.recommendations.map((rec, idx) => (
                  <ScoutRecommendationCard
                    key={idx}
                    circleId={circleId}
                    type={(rec.type as "circle" | "content" | "event" | "mentor") || "content"}
                    itemId={rec.id || `rec-${idx}`}
                    itemType={rec.itemType || "resource"}
                    title={rec.title}
                    description={rec.description}
                    context={rec.reason}
                    href={rec.url}
                  />
                ))}
              </div>
            )}
            
            <div className="flex items-center justify-between pt-3 border-t border-[hsl(233,20%,90%)]">
              <span className="text-xs text-[hsl(237,17%,37%)]">
                Generated {formatDistanceToNow(new Date(currentInsight.generatedAt), { addSuffix: true })}
              </span>
              <button
                onClick={handleGenerate}
                className="flex items-center gap-1.5 text-xs text-[hsl(240,92%,11%)] hover:underline"
              >
                <RefreshCw className="h-3 w-3" />
                Refresh
              </button>
            </div>
          </div>
        ) : aiLimitReached ? (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mb-3">
              <AlertTriangle className="h-6 w-6 text-amber-600" />
            </div>
            <p className="text-sm text-[hsl(237,17%,37%)] mb-2">
              AI limit reached for today
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              Upgrade your Circle plan for more AI-powered insights
            </p>
            <Badge variant="outline" className="text-amber-600 border-amber-300">
              Upgrade for more AI features
            </Badge>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <div 
              className="w-14 h-14 rounded-full flex items-center justify-center mb-3"
              style={{
                background: "radial-gradient(circle at 30% 20%, #FFF9E9 0%, #EAAA21 45%, #B2780D 100%)"
              }}
            >
              <span className="text-white text-xl">Φ</span>
            </div>
            <p className="text-sm text-[hsl(237,17%,37%)] mb-3">
              {getEmptyStateMessage(activeTab)}
            </p>
            <button
              onClick={handleGenerate}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-sm bg-[hsl(240,92%,11%)] text-white hover:bg-[hsl(240,92%,11%)]/90 transition-colors"
            >
              <Sparkles className="h-4 w-4" />
              Generate Insight
            </button>
          </div>
        )}
      </div>
    </CozyCard>
  );
}

function getEmptyStateMessage(type: InsightType): string {
  switch (type) {
    case "weekly_summary":
      return "Get a warm summary of this week's Circle activity";
    case "conversation_themes":
      return "Discover patterns and themes in recent discussions";
    case "member_connections":
      return "Find meaningful connections between Circle members";
    case "resource_recommendations":
      return "Get personalized resource suggestions based on discussions";
    default:
      return "Generate AI-powered insights for this Circle";
  }
}
