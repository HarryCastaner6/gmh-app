import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Users, 
  DollarSign,
  CheckCircle2
} from "lucide-react";

interface CircleFormData {
  name: string;
  topic: string;
  shortDescription: string;
  description: string;
  targetAudience: string;
  pricingModel: "free" | "subscription";
  priceCents: number;
  billingPeriod: "monthly" | "yearly";
  welcomeMessage: string;
  maxMembers: number;
}

interface CircleCreationStepsProps {
  onComplete: (data: CircleFormData) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

const STEPS = [
  { id: 1, title: "Basics", description: "Name your circle" },
  { id: 2, title: "Details", description: "Describe your circle" },
  { id: 3, title: "Pricing", description: "Set your price" },
];

export function CircleCreationSteps({ onComplete, onCancel, isSubmitting }: CircleCreationStepsProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<CircleFormData>({
    name: "",
    topic: "",
    shortDescription: "",
    description: "",
    targetAudience: "",
    pricingModel: "free",
    priceCents: 0,
    billingPeriod: "monthly",
    welcomeMessage: "",
    maxMembers: 0, // 0 = unlimited by default
  });

  const updateField = (field: keyof CircleFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.name.length >= 3 && formData.topic.length >= 3;
      case 2:
        return formData.shortDescription.length >= 10 && formData.targetAudience.length >= 3;
      case 3:
        return formData.pricingModel === "free" || formData.priceCents > 0;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete(formData);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    } else if (onCancel) {
      onCancel();
    }
  };

  const progress = (currentStep / 3) * 100;

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <CardTitle>Create Your Circle</CardTitle>
          </div>
          <Badge variant="outline">Step {currentStep} of 3</Badge>
        </div>
        <Progress value={progress} className="h-2" />
        <CardDescription className="mt-2">
          {STEPS[currentStep - 1].description}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Step 1: Basics */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Circle Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Leadership Mastery Circle"
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Choose a memorable name that reflects your circle's focus
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="topic">Main Topic *</Label>
              <Input
                id="topic"
                placeholder="e.g., Leadership, Career Growth, Personal Development"
                value={formData.topic}
                onChange={(e) => updateField("topic", e.target.value)}
              />
            </div>

            <div className="bg-muted/50 p-4 rounded-lg">
              <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                <Users className="h-4 w-4" />
                Popular Circle Types
              </h4>
              <div className="flex flex-wrap gap-2">
                {["Leadership", "Career Growth", "Entrepreneurship", "Personal Development", "Tech Skills", "Creative Arts"].map(topic => (
                  <Badge 
                    key={topic}
                    variant="outline" 
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                    onClick={() => updateField("topic", topic)}
                  >
                    {topic}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Details */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="shortDescription">Short Description *</Label>
              <Input
                id="shortDescription"
                placeholder="One-line summary of your circle"
                value={formData.shortDescription}
                onChange={(e) => updateField("shortDescription", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Full Description</Label>
              <Textarea
                id="description"
                placeholder="Tell potential members what they'll learn and experience..."
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="targetAudience">Who is this for? *</Label>
              <Input
                id="targetAudience"
                placeholder="e.g., Aspiring managers, Career changers, Entrepreneurs"
                value={formData.targetAudience}
                onChange={(e) => updateField("targetAudience", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="welcomeMessage">Welcome Message (optional)</Label>
              <Textarea
                id="welcomeMessage"
                placeholder="A message new members will see when they join..."
                value={formData.welcomeMessage}
                onChange={(e) => updateField("welcomeMessage", e.target.value)}
                rows={3}
              />
            </div>
          </div>
        )}

        {/* Step 3: Pricing */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="space-y-3">
              <Label>Pricing Model *</Label>
              <RadioGroup
                value={formData.pricingModel}
                onValueChange={(v) => {
                  updateField("pricingModel", v);
                  if (v === "free") updateField("priceCents", 0);
                }}
                className="grid gap-3"
              >
                <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <RadioGroupItem value="free" id="free" />
                  <Label htmlFor="free" className="flex-1 cursor-pointer">
                    <div className="font-medium">Free Circle</div>
                    <div className="text-sm text-muted-foreground">
                      Open to everyone, great for building community
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <RadioGroupItem value="subscription" id="subscription" />
                  <Label htmlFor="subscription" className="flex-1 cursor-pointer">
                    <div className="font-medium">Paid Membership</div>
                    <div className="text-sm text-muted-foreground">
                      Monthly subscription for premium access
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {formData.pricingModel === "subscription" && (
              <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                <div className="space-y-2">
                  <Label htmlFor="price">Monthly Price (USD) *</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="price"
                      type="number"
                      min="1"
                      placeholder="29"
                      className="pl-9"
                      value={formData.priceCents / 100 || ""}
                      onChange={(e) => updateField("priceCents", Math.round(parseFloat(e.target.value || "0") * 100))}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="text-sm text-muted-foreground">Quick set:</span>
                  {[29, 49, 99, 199].map(price => (
                    <Badge 
                      key={price}
                      variant="outline" 
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                      onClick={() => updateField("priceCents", price * 100)}
                    >
                      ${price}/mo
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-accent/50 border border-border p-4 rounded-lg">
              <h4 className="font-medium text-foreground flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Ready to Launch
              </h4>
              <p className="text-sm text-muted-foreground mt-1">
                {formData.pricingModel === "free" 
                  ? "Your free circle will be open to all members immediately. No platform fees apply."
                  : `Members will pay $${(formData.priceCents / 100).toFixed(0)}/month to join. A platform fee (based on your hosting plan) applies to paid memberships — this is separate from the membership price your members see.`}
              </p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {currentStep === 1 ? "Cancel" : "Back"}
          </Button>
          
          <Button 
            onClick={handleNext} 
            disabled={!canProceed() || isSubmitting}
          >
            {currentStep === 3 ? (
              isSubmitting ? "Creating..." : "Create Circle"
            ) : (
              <>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
