import { AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ResumeDraftBannerProps {
  onResume: () => void;
  onDiscard: () => void;
  lastSaved?: Date | null;
  className?: string;
}

export function ResumeDraftBanner({ 
  onResume, 
  onDiscard, 
  lastSaved,
  className 
}: ResumeDraftBannerProps) {
  const formatDate = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "today";
    if (diffDays === 1) return "yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={cn(
      "flex items-center justify-between gap-4 p-4 rounded-lg border border-primary/20 bg-primary/5",
      className
    )}>
      <div className="flex items-center gap-3">
        <AlertCircle className="h-5 w-5 text-primary flex-shrink-0" />
        <div>
          <p className="text-sm font-medium">Resume where you left off?</p>
          <p className="text-xs text-muted-foreground">
            You have an unfinished draft
            {lastSaved && ` from ${formatDate(lastSaved)}`}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onDiscard}>
          <X className="h-4 w-4 mr-1" />
          Discard
        </Button>
        <Button size="sm" onClick={onResume}>
          Resume
        </Button>
      </div>
    </div>
  );
}
