import { Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WIPBadgeProps {
  points: number;
  levelName?: string;
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

/**
 * Compact WIP badge for showing on profiles and member lists.
 * WIP = World Impact Points
 */
export function WIPBadge({ points, levelName, className, showLabel = true, size = 'sm' }: WIPBadgeProps) {
  if (points <= 0) return null;

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full font-medium",
          "bg-[hsl(var(--gmh-amber))]/15 text-[hsl(var(--gmh-amber-dark))]",
          size === 'sm' ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
        )}
      >
        <Globe className={cn(size === 'sm' ? "w-3 h-3" : "w-3.5 h-3.5")} />
        {points.toLocaleString()} WIP
      </span>
      {showLabel && levelName && (
        <span
          className={cn(
            "text-muted-foreground",
            size === 'sm' ? "text-[10px]" : "text-xs"
          )}
        >
          · {levelName}
        </span>
      )}
    </div>
  );
}
