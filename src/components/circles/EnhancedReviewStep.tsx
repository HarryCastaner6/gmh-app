import { useState } from "react";
import { UseFormReturn, FieldValues } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EditFieldModal } from "./EditFieldModal";
import { 
  Check, 
  AlertCircle, 
  Pencil, 
  Sparkles, 
  CreditCard, 
  Users, 
  Settings2,
  MessageSquare,
  Rocket,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Crown
} from "lucide-react";

interface EnhancedReviewStepProps {
  form: UseFormReturn<FieldValues>;
  stripeStatus: {
    connected: boolean;
    chargesEnabled: boolean;
    onboardingComplete?: boolean;
    loading: boolean;
  };
  onStripeConnect?: () => void;
  // Plan payment gate props
  currentPlan?: string | null;
  isFoundingMember?: boolean;
  onPlanCheckout?: (tier: "starter" | "pro") => Promise<void>;
  isCheckingOut?: boolean;
}

interface ReviewField {
  key: string;
  label: string;
  fieldType: "text" | "textarea" | "number" | "select";
  required: boolean;
  helpText?: string;
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
  options?: { value: string; label: string }[];
  formatValue?: (value: any) => string;
  category: "basics" | "pricing" | "settings" | "content";
}

const REVIEW_FIELDS: ReviewField[] = [
  {
    key: "name",
    label: "Circle Name",
    fieldType: "text",
    required: true,
    minLength: 3,
    maxLength: 50,
    helpText: "Choose a memorable name for your circle",
    placeholder: "e.g., Python Masters Circle",
    category: "basics",
  },
  {
    key: "topic",
    label: "Topic",
    fieldType: "text",
    required: true,
    minLength: 3,
    maxLength: 100,
    helpText: "Be specific about what your circle focuses on",
    placeholder: "e.g., Advanced React Patterns",
    category: "basics",
  },
  {
    key: "shortDescription",
    label: "Short Description",
    fieldType: "textarea",
    required: true,
    minLength: 10,
    maxLength: 150,
    helpText: "A punchy one-liner that appears in search results",
    category: "basics",
  },
  {
    key: "targetAudience",
    label: "Target Audience",
    fieldType: "text",
    required: true,
    minLength: 3,
    helpText: "Who is this circle for? (e.g., 'Beginner developers', 'Career changers')",
    category: "basics",
  },
  {
    key: "visibility",
    label: "Visibility",
    fieldType: "select",
    required: true,
    options: [
      { value: "public", label: "Public - Anyone can discover" },
      { value: "private", label: "Private - Invite only" },
      { value: "unlisted", label: "Unlisted - Hidden from search" },
    ],
    category: "settings",
  },
  {
    key: "pricingModel",
    label: "Pricing Model",
    fieldType: "select",
    required: true,
    options: [
      { value: "free", label: "Free" },
      { value: "one_time", label: "One-time payment" },
      { value: "subscription", label: "Subscription" },
    ],
    category: "pricing",
  },
  {
    key: "maxMembers",
    label: "Member Cap (optional)",
    fieldType: "number",
    required: false,
    helpText: "Leave as 0 for unlimited members. Set a number to limit for exclusivity.",
    category: "settings",
  },
  {
    key: "description",
    label: "Full Description",
    fieldType: "textarea",
    required: true,
    minLength: 20,
    maxLength: 2000,
    helpText: "Detailed description that appears on your circle page",
    category: "content",
  },
  {
    key: "welcomeMessage",
    label: "Welcome Message",
    fieldType: "textarea",
    required: false,
    maxLength: 500,
    helpText: "Message shown to new members when they join",
    category: "content",
  },
];

export function EnhancedReviewStep({ 
  form, 
  stripeStatus, 
  onStripeConnect,
  currentPlan,
  isFoundingMember,
  onPlanCheckout,
  isCheckingOut
}: EnhancedReviewStepProps) {
  const [editingField, setEditingField] = useState<ReviewField | null>(null);
  
  const formValues = form.getValues();
  const selectedTier = formValues.tier as string;
  
  // Check if Stripe is ready - MUST have charges enabled to accept payments
  const stripeReady = stripeStatus.chargesEnabled;
  const stripePending = stripeStatus.connected && !stripeStatus.chargesEnabled;
  const isPaidCircle = formValues.pricingModel !== "free" && formValues.priceCents > 0;
  
  // Check if user needs to pay for their selected hosting tier
  const needsTierPayment = !isFoundingMember && (
    (selectedTier === "starter" && currentPlan === "free") ||
    (selectedTier === "pro" && (currentPlan === "free" || currentPlan === "starter"))
  );
  
  // Get tier display info
  const tierInfo = {
    starter: { name: "Starter", price: "$7/month", fee: "9%" },
    pro: { name: "Pro", price: "$97/month", fee: "2.7%" },
  };

  // Calculate completion
  const requiredFields = REVIEW_FIELDS.filter(f => f.required);
  const completedRequired = requiredFields.filter(field => {
    const value = formValues[field.key];
    if (typeof value === "string") return value.length >= (field.minLength || 1);
    if (typeof value === "number") return value > 0 || field.key === "priceCents";
    return !!value;
  });
  
  const completionPercent = Math.round((completedRequired.length / requiredFields.length) * 100);
  const allRequiredComplete = completionPercent === 100;

  // Group fields by category
  const groupedFields = {
    basics: REVIEW_FIELDS.filter(f => f.category === "basics"),
    pricing: REVIEW_FIELDS.filter(f => f.category === "pricing"),
    settings: REVIEW_FIELDS.filter(f => f.category === "settings"),
    content: REVIEW_FIELDS.filter(f => f.category === "content"),
  };

  const getFieldStatus = (field: ReviewField): "complete" | "incomplete" | "optional" => {
    if (!field.required) return "optional";
    const value = formValues[field.key];
    if (typeof value === "string" && value.length >= (field.minLength || 1)) return "complete";
    if (typeof value === "number" && (value > 0 || field.key === "priceCents")) return "complete";
    if (value) return "complete";
    return "incomplete";
  };

  const getDisplayValue = (field: ReviewField): string => {
    const value = formValues[field.key];
    
    if (field.formatValue) return field.formatValue(value);
    
    if (field.key === "pricingModel") {
      if (value === "free") return "Free";
      if (value === "one_time") return `$${(formValues.priceCents / 100).toFixed(2)} one-time`;
      if (value === "subscription") return `$${(formValues.priceCents / 100).toFixed(2)}/${formValues.billingPeriod || "monthly"}`;
      return value || "Not set";
    }
    
    if (field.key === "visibility") {
      return value?.charAt(0).toUpperCase() + value?.slice(1) || "Public";
    }
    
    if (typeof value === "string" && value.length > 60) {
      return value.substring(0, 60) + "...";
    }
    
    return value?.toString() || "Not set";
  };

  const StatusIcon = ({ status }: { status: "complete" | "incomplete" | "optional" }) => {
    if (status === "complete") return <Check className="h-4 w-4 text-green-500" />;
    if (status === "incomplete") return <AlertCircle className="h-4 w-4 text-amber-500" />;
    return <span className="h-4 w-4 rounded-full border border-muted-foreground/30" />;
  };

  return (
    <div className="space-y-6">
      {/* Completion Progress */}
      <Card className={allRequiredComplete ? "border-green-500/30 bg-green-500/5" : "border-amber-500/30 bg-amber-500/5"}>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {allRequiredComplete ? (
                <Rocket className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-amber-500" />
              )}
              <span className="font-semibold">
                {allRequiredComplete ? "Ready to Launch!" : `${completionPercent}% Complete`}
              </span>
            </div>
            <Badge variant={allRequiredComplete ? "default" : "secondary"}>
              {completedRequired.length} of {requiredFields.length} required fields
            </Badge>
          </div>
          <Progress value={completionPercent} className="h-2" />
          {!allRequiredComplete && (
            <p className="text-sm text-muted-foreground mt-2">
              Complete all required fields to launch your circle
            </p>
          )}
        </CardContent>
      </Card>

      {/* Basics Section */}
      <ReviewSection 
        title="Circle Details" 
        icon={<Sparkles className="h-4 w-4" />}
        fields={groupedFields.basics}
        formValues={formValues}
        getFieldStatus={getFieldStatus}
        getDisplayValue={getDisplayValue}
        StatusIcon={StatusIcon}
        onEdit={setEditingField}
      />

      {/* Pricing Section */}
      <ReviewSection 
        title="Pricing" 
        icon={<CreditCard className="h-4 w-4" />}
        fields={groupedFields.pricing}
        formValues={formValues}
        getFieldStatus={getFieldStatus}
        getDisplayValue={getDisplayValue}
        StatusIcon={StatusIcon}
        onEdit={setEditingField}
      />

      {/* Settings Section */}
      <ReviewSection 
        title="Settings" 
        icon={<Settings2 className="h-4 w-4" />}
        fields={groupedFields.settings}
        formValues={formValues}
        getFieldStatus={getFieldStatus}
        getDisplayValue={getDisplayValue}
        StatusIcon={StatusIcon}
        onEdit={setEditingField}
      />

      {/* Features Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4" />
            Enabled Features
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {Object.entries(formValues.featuresEnabled || {}).map(([key, enabled]) => (
              <Badge 
                key={key} 
                variant={enabled ? "default" : "outline"}
                className={!enabled ? "opacity-50" : ""}
              >
                {enabled && <Check className="h-3 w-3 mr-1" />}
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Content Section */}
      <ReviewSection 
        title="Content" 
        icon={<MessageSquare className="h-4 w-4" />}
        fields={groupedFields.content}
        formValues={formValues}
        getFieldStatus={getFieldStatus}
        getDisplayValue={getDisplayValue}
        StatusIcon={StatusIcon}
        onEdit={setEditingField}
      />

      {/* CRITICAL: Plan Payment Gate - Must pay for hosting tier before creating circle */}
      {needsTierPayment && (selectedTier === "starter" || selectedTier === "pro") && (
        <Card className="border-2 border-destructive/50 bg-destructive/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Crown className="h-4 w-4 text-destructive" />
              Monetization Plan Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                You've selected the <span className="font-semibold">{tierInfo[selectedTier as keyof typeof tierInfo]?.name}</span> tier 
                ({tierInfo[selectedTier as keyof typeof tierInfo]?.price}, {tierInfo[selectedTier as keyof typeof tierInfo]?.fee} platform fee). 
                To monetize your circle and accept member payments, you need to purchase this plan first.
              </p>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-destructive">Payment Required</p>
                  <p className="text-destructive/80">
                    Complete your {tierInfo[selectedTier as keyof typeof tierInfo]?.name} plan purchase to create this circle with paid memberships.
                  </p>
                </div>
              </div>
              {onPlanCheckout && (
                <Button 
                  type="button" 
                  size="lg"
                  className="w-full"
                  onClick={() => onPlanCheckout(selectedTier as "starter" | "pro")}
                  disabled={isCheckingOut}
                >
                  {isCheckingOut ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Redirecting to checkout...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Purchase {tierInfo[selectedTier as keyof typeof tierInfo]?.name} Plan ({tierInfo[selectedTier as keyof typeof tierInfo]?.price})
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stripe Connection Section - Only show if paid circle and NOT connected at all */}
      {isPaidCircle && !stripeStatus.connected && !stripeStatus.loading && (
        <Card className="border-2 border-primary/30 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Payment Setup Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Connect your Stripe account to receive payments from circle members. This is required for paid circles.
              </p>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-amber-700">Stripe not connected</p>
                  <p className="text-amber-600">You must connect Stripe before you can accept member payments.</p>
                </div>
              </div>
              {onStripeConnect && (
                <Button 
                  type="button" 
                  size="lg"
                  className="w-full"
                  onClick={onStripeConnect}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Connect Stripe Account
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading state for Stripe status */}
      {isPaidCircle && stripeStatus.loading && (
        <Card className="border-2 border-muted">
          <CardContent className="pt-6">
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Show Stripe pending verification for paid circles */}
      {isPaidCircle && stripePending && (
        <Card className="border-2 border-amber-500/30 bg-amber-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="font-semibold text-amber-700">Stripe Verification Pending</p>
                <p className="text-sm text-muted-foreground">
                  Your account is connected but charges aren't enabled yet. Stripe is verifying your account—this usually takes a few minutes. You cannot create a paid circle until verification is complete.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Show Stripe fully connected status for paid circles */}
      {isPaidCircle && stripeReady && (
        <Card className="border-2 border-green-500/30 bg-green-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="font-semibold text-green-700">Stripe Ready</p>
                <p className="text-sm text-muted-foreground">
                  You're ready to accept payments from members
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Modal */}
      {editingField && (
        <EditFieldModal
          isOpen={!!editingField}
          onClose={() => setEditingField(null)}
          fieldName={editingField.key}
          fieldLabel={editingField.label}
          fieldType={editingField.fieldType}
          currentValue={formValues[editingField.key]}
          form={form}
          options={editingField.options}
          helpText={editingField.helpText}
          placeholder={editingField.placeholder}
          minLength={editingField.minLength}
          maxLength={editingField.maxLength}
        />
      )}
    </div>
  );
}

interface ReviewSectionProps {
  title: string;
  icon: React.ReactNode;
  fields: ReviewField[];
  formValues: Record<string, any>;
  getFieldStatus: (field: ReviewField) => "complete" | "incomplete" | "optional";
  getDisplayValue: (field: ReviewField) => string;
  StatusIcon: React.FC<{ status: "complete" | "incomplete" | "optional" }>;
  onEdit: (field: ReviewField) => void;
  extraContent?: React.ReactNode;
}

function ReviewSection({ 
  title, 
  icon, 
  fields, 
  formValues, 
  getFieldStatus, 
  getDisplayValue, 
  StatusIcon, 
  onEdit,
  extraContent 
}: ReviewSectionProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {fields.map((field) => {
          const status = getFieldStatus(field);
          const displayValue = getDisplayValue(field);
          
          return (
            <div 
              key={field.key}
              className="flex items-center justify-between py-2 px-3 -mx-3 rounded-lg hover:bg-muted/50 transition-colors group"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <StatusIcon status={status} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium flex items-center gap-2">
                    {field.label}
                    {field.required && <span className="text-destructive">*</span>}
                  </p>
                  <p className={`text-sm truncate ${status === "incomplete" ? "text-amber-600" : "text-muted-foreground"}`}>
                    {status === "incomplete" ? "Required - Please add" : displayValue}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onEdit(field)}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Pencil className="h-3 w-3 mr-1" />
                Edit
              </Button>
            </div>
          );
        })}
        {extraContent}
      </CardContent>
    </Card>
  );
}
