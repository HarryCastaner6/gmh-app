import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface FoundingMemberBadgeProps {
  memberNumber?: number | null;
  wave?: number | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showTooltip?: boolean;
}

export function FoundingMemberBadge({
  memberNumber,
  wave,
  size = 'md',
  className,
  showTooltip = true,
}: FoundingMemberBadgeProps) {
  // Don't render if not a partner
  if (!memberNumber && !wave) return null;

  const sizeClasses = {
    sm: 'w-4 h-4 text-[8px]',
    md: 'w-6 h-6 text-[10px]',
    lg: 'w-8 h-8 text-xs',
  };

  const isNumbered = memberNumber !== null && memberNumber !== undefined && memberNumber <= 100;
  
  // Format the badge content
  const badgeContent = isNumbered
    ? `#${memberNumber}`
    : wave
    ? `W${wave}`
    : 'FM';

  // Format the tooltip text
  const tooltipText = isNumbered
    ? `Partner #${memberNumber}`
    : wave
    ? `Partner - Wave ${wave}`
    : 'Partner';

  const badge = (
    <div
      className={cn(
        'inline-flex items-center justify-center rounded-full font-bold',
        'bg-amber-400 text-black border-2 border-amber-500',
        'shadow-sm',
        sizeClasses[size],
        className
      )}
      aria-label={tooltipText}
    >
      {isNumbered ? memberNumber : wave ? `W${wave}` : '★'}
    </div>
  );

  if (!showTooltip) return badge;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {badge}
        </TooltipTrigger>
        <TooltipContent side="top" className="bg-amber-400 text-black border-amber-500">
          <p className="font-semibold">{tooltipText}</p>
          {isNumbered && (
            <p className="text-xs opacity-80">Early Supporter</p>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
