import React from 'react';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

interface ScoutIconProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
}

export const ScoutIcon: React.FC<ScoutIconProps> = ({
  size = 'md',
  animated = true,
  className
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-14 h-14'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-6 h-6',
    xl: 'w-7 h-7'
  };

  return (
    <div className={cn(
      'relative flex items-center justify-center rounded-lg bg-gmh-emerald/10',
      sizeClasses[size],
      animated && 'animate-pulse',
      className
    )}>
      <Search className={cn('text-gmh-emerald', iconSizes[size])} />
    </div>
  );
};
