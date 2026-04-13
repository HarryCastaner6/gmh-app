import { Badge } from "@/components/ui/badge";
import { Crown, Star, Shield, Award } from "lucide-react";
import { cn } from "@/lib/utils";

interface MembershipBadgeProps {
  membershipType?: string | null;
  isFoundingMember?: boolean;
  isMentor?: boolean;
  isAdmin?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  hideFoundingBadge?: boolean; // New prop to hide founding badge when shown on avatar overlay
}

export const MembershipBadge = ({ 
  membershipType, 
  isFoundingMember, 
  isMentor, 
  isAdmin,
  size = 'md',
  className,
  hideFoundingBadge = false
}: MembershipBadgeProps) => {
  const badges = [];
  
  const sizeClasses = {
    sm: "text-xs h-5",
    md: "text-sm h-6", 
    lg: "text-base h-8"
  };

  const iconSize = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5"
  };

  // Admin badge (highest priority)
  if (isAdmin) {
    badges.push(
      <Badge 
        key="admin"
        variant="secondary" 
        className={cn(
          "bg-red-500 text-white border-red-600 flex items-center gap-1",
          sizeClasses[size],
          className
        )}
      >
        <Shield className={iconSize[size]} />
        Admin
      </Badge>
    );
  }

  // Golden Circle badge
  if (membershipType === 'golden_circle') {
    badges.push(
      <Badge 
        key="golden"
        variant="secondary" 
        className={cn(
          "bg-gradient-to-r from-yellow-400 to-yellow-600 text-white border-yellow-500 flex items-center gap-1",
          sizeClasses[size],
          className
        )}
      >
        <Crown className={iconSize[size]} />
        Golden Circle
      </Badge>
    );
  }

  // Partner badge (skip if hideFoundingBadge is true)
  if (isFoundingMember && !hideFoundingBadge) {
    badges.push(
      <Badge 
        key="founding"
        variant="secondary" 
        className={cn(
          "bg-gradient-to-r from-gmh-amber to-gmh-amber-light text-white border-gmh-amber-dark flex items-center gap-1",
          sizeClasses[size],
          className
        )}
      >
        <Star className={iconSize[size]} />
        Partner
      </Badge>
    );
  }

  // Mentor badge
  if (isMentor) {
    badges.push(
      <Badge 
        key="mentor"
        variant="secondary" 
        className={cn(
          "bg-gmh-slate text-white border-gmh-slate-light flex items-center gap-1",
          sizeClasses[size],
          className
        )}
      >
        <Award className={iconSize[size]} />
        Mentor
      </Badge>
    );
  }

  // Regular membership types
  if (membershipType && membershipType !== 'golden_circle' && !isFoundingMember) {
    const membershipLabel = membershipType.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');

    badges.push(
      <Badge 
        key="membership"
        variant="outline"
        className={cn(
          "border-gmh-slate text-gmh-slate flex items-center gap-1",
          sizeClasses[size],
          className
        )}
      >
        <Award className={iconSize[size]} />
        {membershipLabel}
      </Badge>
    );
  }

  if (badges.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {badges}
    </div>
  );
};