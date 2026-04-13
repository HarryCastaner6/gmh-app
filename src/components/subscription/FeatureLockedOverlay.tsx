import { useNavigate } from 'react-router-dom';
import { useFeatureAccess, FeatureGate } from '@/hooks/useFeatureAccess';
import { Button } from '@/components/ui/button';
import { Lock, Sparkles, ArrowRight } from 'lucide-react';

interface FeatureLockedOverlayProps {
  featureKey: string;
  children: React.ReactNode;
  title?: string;
  blur?: boolean;
}

export function FeatureLockedOverlay({ 
  featureKey, 
  children, 
  title,
  blur = true 
}: FeatureLockedOverlayProps) {
  const navigate = useNavigate();
  const { checkFeatureAccess, loading } = useFeatureAccess();
  
  if (loading) {
    return <>{children}</>;
  }
  
  const gate = checkFeatureAccess(featureKey);
  
  if (gate.hasAccess) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      <div className={blur ? 'blur-sm pointer-events-none select-none' : 'opacity-50 pointer-events-none'}>
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        <div className="text-center p-6 max-w-sm">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-2">
            {title || 'Premium Feature'}
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {gate.reason}
          </p>
          <Button 
            onClick={() => navigate(gate.purchaseUrl || '/pricing')}
            className="gap-2"
          >
            <Sparkles className="h-4 w-4" />
            Unlock Feature
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// Badge to show on locked features in lists
export function FeatureLockedBadge({ featureKey }: { featureKey: string }) {
  const { checkFeatureAccess } = useFeatureAccess();
  const gate = checkFeatureAccess(featureKey);
  
  if (gate.hasAccess) return null;
  
  return (
    <span className="inline-flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
      <Lock className="h-3 w-3" />
      Premium
    </span>
  );
}
