import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, HardDrive, Infinity } from 'lucide-react';
import { formatStorageSize } from '@/types/subscription';
import { cn } from '@/lib/utils';

interface StorageMeterProps {
  usedBytes: number;
  limitBytes: number | null; // null = unlimited
  showUpgrade?: boolean;
  onUpgrade?: () => void;
  compact?: boolean;
  className?: string;
}

export function StorageMeter({
  usedBytes,
  limitBytes,
  showUpgrade = true,
  onUpgrade,
  compact = false,
  className,
}: StorageMeterProps) {
  const isUnlimited = limitBytes === null;
  const percentage = isUnlimited ? 0 : Math.min((usedBytes / limitBytes) * 100, 100);
  const isWarning = percentage >= 80 && percentage < 95;
  const isCritical = percentage >= 95;

  if (compact) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <HardDrive className="h-4 w-4 text-muted-foreground" />
        <div className="flex-1 min-w-0">
          <Progress 
            value={isUnlimited ? 0 : percentage} 
            className={cn(
              'h-2',
              isCritical && 'bg-destructive/20',
              isWarning && 'bg-amber-100'
            )}
          />
        </div>
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {formatStorageSize(usedBytes)} / {formatStorageSize(limitBytes)}
        </span>
      </div>
    );
  }

  return (
    <Card className={cn(
      isCritical && 'border-destructive',
      isWarning && 'border-amber-400',
      className
    )}>
      <CardContent className="pt-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            {isUnlimited ? (
              <Infinity className="h-5 w-5 text-amber-500" />
            ) : (
              <HardDrive className="h-5 w-5 text-muted-foreground" />
            )}
            <div>
              <h4 className="font-medium">Storage</h4>
              <p className="text-sm text-muted-foreground">
                {isUnlimited ? (
                  <span className="text-amber-600 font-medium">Unlimited (Partner)</span>
                ) : (
                  <>
                    {formatStorageSize(usedBytes)} of {formatStorageSize(limitBytes)} used
                  </>
                )}
              </p>
            </div>
          </div>
          
          {!isUnlimited && showUpgrade && onUpgrade && percentage >= 80 && (
            <Button size="sm" variant="outline" onClick={onUpgrade}>
              Upgrade Storage
            </Button>
          )}
        </div>

        {!isUnlimited && (
          <Progress 
            value={percentage}
            className={cn(
              'h-3',
              isCritical && '[&>div]:bg-destructive',
              isWarning && '[&>div]:bg-amber-500'
            )}
          />
        )}

        {isCritical && (
          <div className="mt-3 flex items-center gap-2 text-destructive text-sm">
            <AlertTriangle className="h-4 w-4" />
            <span>Storage almost full! Upgrade to continue uploading.</span>
          </div>
        )}

        {isWarning && !isCritical && (
          <div className="mt-3 flex items-center gap-2 text-amber-600 text-sm">
            <AlertTriangle className="h-4 w-4" />
            <span>Storage is running low. Consider upgrading soon.</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
