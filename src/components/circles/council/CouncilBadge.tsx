import { Badge } from '@/components/ui/badge';
import { Crown, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CouncilBadgeProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function CouncilBadge({ className, size = 'md' }: CouncilBadgeProps) {
  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-xs px-2 py-1',
    lg: 'text-sm px-3 py-1.5',
  };

  const iconSizes = {
    sm: 'h-2.5 w-2.5',
    md: 'h-3 w-3',
    lg: 'h-4 w-4',
  };

  return (
    <Badge
      variant="secondary"
      className={cn(
        'bg-amber-100 text-amber-800 border-amber-300',
        sizeClasses[size],
        className
      )}
    >
      <Crown className={cn(iconSizes[size], 'mr-1')} />
      Council
    </Badge>
  );
}

interface MemberRoleBadgeProps {
  role: 'member' | 'council' | 'guide';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function MemberRoleBadge({ role, className, size = 'md' }: MemberRoleBadgeProps) {
  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-xs px-2 py-1',
    lg: 'text-sm px-3 py-1.5',
  };

  const iconSizes = {
    sm: 'h-2.5 w-2.5',
    md: 'h-3 w-3',
    lg: 'h-4 w-4',
  };

  if (role === 'guide') {
    return (
      <Badge
        variant="default"
        className={cn(
          'bg-primary text-primary-foreground',
          sizeClasses[size],
          className
        )}
      >
        <Shield className={cn(iconSizes[size], 'mr-1')} />
        Guide
      </Badge>
    );
  }

  if (role === 'council') {
    return <CouncilBadge className={className} size={size} />;
  }

  return (
    <Badge
      variant="outline"
      className={cn(sizeClasses[size], className)}
    >
      Member
    </Badge>
  );
}
