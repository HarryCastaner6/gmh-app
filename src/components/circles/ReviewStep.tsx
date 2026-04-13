import { UseFormReturn, FieldValues } from "react-hook-form";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Component, ErrorInfo, ReactNode } from "react";

// Error boundary specifically for ReviewStep
class ReviewStepErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[ReviewStep] Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 border border-destructive/30 bg-destructive/5 rounded-lg">
          <p className="font-medium text-destructive">Error loading review step</p>
          <p className="text-sm text-muted-foreground mt-1">
            {this.state.error?.message || "Unknown error occurred"}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface ReviewStepProps {
  form: UseFormReturn<FieldValues>;
  stripeStatus: {
    connected: boolean;
    chargesEnabled: boolean;
    loading: boolean;
  };
}

function ReviewStepContent({ form, stripeStatus }: ReviewStepProps) {
  console.log("[ReviewStep] Component mounting/rendering...");
  
  // Safe extraction of form values with fallbacks
  let formValues: Record<string, any> = {};
  try {
    formValues = form?.getValues?.() || {};
    console.log("[ReviewStep] Successfully extracted form values:", formValues);
  } catch (e) {
    console.error("[ReviewStep] Error getting form values:", e);
    formValues = {};
  }

  const name = formValues?.name || "Not set";
  const topic = formValues?.topic || "Not set";
  const visibility = formValues?.visibility || "public";
  const pricingModelValue = formValues?.pricingModel || "free";
  const priceCentsValue = formValues?.priceCents ?? 0;
  const billingPeriodValue = formValues?.billingPeriod || "monthly";
  const maxMembersValue = formValues?.maxMembers ?? 50;
  const featuresEnabled = formValues?.featuresEnabled || {};
  const shortDescription = formValues?.shortDescription || "Not set";
  const targetAudience = formValues?.targetAudience || "Not set";
  const description = formValues?.description || "Not set";
  
  // Safely count enabled features
  let enabledCount = 0;
  try {
    enabledCount = Object.values(featuresEnabled).filter(Boolean).length;
  } catch (e) {
    console.error("Error counting features:", e);
  }

  return (
    <div className="space-y-4">
      <div className="bg-muted/30 rounded-lg p-4 space-y-3">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Name</span>
          <span className="font-medium">{name}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Topic</span>
          <span className="font-medium">{topic}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Visibility</span>
          <span className="font-medium capitalize">{visibility}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Membership Price</span>
          <span className="font-medium">
            {pricingModelValue === "free" 
              ? "Free" 
              : `$${(priceCentsValue / 100).toFixed(2)}${
                  pricingModelValue === "subscription" 
                    ? `/${billingPeriodValue}` 
                    : " one-time"
                }`}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Max Members</span>
          <span className="font-medium">{maxMembersValue}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Features</span>
          <span className="font-medium">
            {enabledCount} enabled
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Short Description</span>
          <span className="font-medium text-sm text-right max-w-[60%] truncate">
            {shortDescription}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Target Audience</span>
          <span className="font-medium text-sm text-right max-w-[60%] truncate">
            {targetAudience}
          </span>
        </div>
      </div>

      {/* Your Earnings Calculation */}
      {pricingModelValue !== "free" && priceCentsValue > 0 && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4">
          <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200 mb-2">💰 Your Earnings per Transaction</p>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-sm">Membership price:</span>
            <span className="font-medium">${(priceCentsValue / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-sm">Platform fee (9%):</span>
            <span className="text-red-600 dark:text-red-400 text-sm">-${((priceCentsValue * 0.09) / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-emerald-200 dark:border-emerald-700 mt-2">
            <span className="font-medium text-emerald-800 dark:text-emerald-200">You receive:</span>
            <span className="font-bold text-emerald-700 dark:text-emerald-300 text-lg">${((priceCentsValue * 0.91) / 100).toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* Full Description Preview */}
      <div className="bg-muted/20 rounded-lg p-4">
        <p className="text-sm text-muted-foreground mb-2">Full Description</p>
        <p className="text-sm">{description}</p>
      </div>

      {pricingModelValue !== "free" && !stripeStatus.chargesEnabled && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
              <div>
                <p className="font-medium text-sm">Stripe Not Connected</p>
                <p className="text-xs text-muted-foreground">
                  You can still create your circle, but you'll need to connect Stripe before accepting payments.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Exported wrapper that includes error boundary
export function ReviewStep({ form, stripeStatus }: ReviewStepProps) {
  console.log("[ReviewStep] Wrapper component rendering, wrapping content in error boundary");
  return (
    <ReviewStepErrorBoundary>
      <ReviewStepContent form={form} stripeStatus={stripeStatus} />
    </ReviewStepErrorBoundary>
  );
}
