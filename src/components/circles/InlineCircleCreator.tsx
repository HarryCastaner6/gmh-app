import { useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScoutWriteAssist } from "./ScoutWriteAssist";
import { ImageCropper } from "@/components/ui/image-cropper";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Loader2, 
  Pencil, 
  Camera, 
  Users, 
  DollarSign,
  Check,
  X,
  ArrowLeft,
  Eye,
  EyeOff
} from "lucide-react";

interface InlineCircleCreatorProps {
  onCancel?: () => void;
}

interface CircleData {
  name: string;
  topic: string;
  shortDescription: string;
  description: string;
  targetAudience: string;
  welcomeMessage: string;
  pricingModel: "free" | "subscription";
  priceCents: number;
  maxMembers: number;
  coverImageUrl: string;
  logoImageUrl: string;
}

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function InlineCircleCreator({ onCancel }: InlineCircleCreatorProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [uploadingImageType, setUploadingImageType] = useState<"cover" | "logo" | null>(null);
  const [cropperOpen, setCropperOpen] = useState(false);
  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null);
  const [cropImageType, setCropImageType] = useState<"cover" | "logo">("logo");
  const coverInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [data, setData] = useState<CircleData>({
    name: "My New Circle",
    topic: "Personal Development",
    shortDescription: "A supportive community for growth-minded individuals",
    description: "Join a small, focused community where we share insights, ask questions, and support each other's growth journey.",
    targetAudience: "Professionals seeking personal growth",
    welcomeMessage: "Welcome! We're excited to have you here.",
    pricingModel: "free",
    priceCents: 0,
    maxMembers: 0,
    coverImageUrl: "",
    logoImageUrl: "",
  });

  const updateField = (field: keyof CircleData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
    setEditingField(null);
  };

  const togglePreviewMode = () => {
    setIsPreviewMode((prev) => !prev);
    setEditingField(null);
  };

  const uploadImageBlob = async (blob: Blob, type: "cover" | "logo") => {
    if (!user) {
      toast.error("Please sign in to upload images");
      return;
    }

    setUploadingImageType(type);

    try {
      const fileExt = "jpg";
      const filePath = `circle-images/temp/${user.id}/${type}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, blob, {
          cacheControl: "3600",
          upsert: true,
          contentType: "image/jpeg",
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from("documents").getPublicUrl(filePath);
      const url = urlData.publicUrl;

      setData((prev) => ({
        ...prev,
        coverImageUrl: type === "cover" ? url : prev.coverImageUrl,
        logoImageUrl: type === "logo" ? url : prev.logoImageUrl,
      }));

      toast.success(type === "cover" ? "Cover image updated" : "Circle logo updated");
    } catch (error: any) {
      console.error("Error uploading circle image:", error);
      toast.error(error?.message || "Failed to upload image");
    } finally {
      setUploadingImageType(null);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, type: "cover" | "logo") => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Please upload a JPG, PNG, GIF, or WebP image");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error("Image must be 5MB or smaller");
      return;
    }

    const url = URL.createObjectURL(file);
    setRawImageUrl(url);
    setCropImageType(type);
    setCropperOpen(true);

    // Reset input
    if (type === "cover" && coverInputRef.current) coverInputRef.current.value = "";
    if (type === "logo" && logoInputRef.current) logoInputRef.current.value = "";
  };

  const handleCropComplete = useCallback(async (croppedBlob: Blob) => {
    setCropperOpen(false);
    if (rawImageUrl) URL.revokeObjectURL(rawImageUrl);
    setRawImageUrl(null);
    await uploadImageBlob(croppedBlob, cropImageType);
  }, [rawImageUrl, cropImageType]);

  const handleCropCancel = useCallback(() => {
    setCropperOpen(false);
    if (rawImageUrl) URL.revokeObjectURL(rawImageUrl);
    setRawImageUrl(null);
  }, [rawImageUrl]);

  const handlePublish = async () => {
    if (!user) {
      toast.error("Please sign in to create a circle");
      return;
    }

    if (data.name.length < 3) {
      toast.error("Circle name must be at least 3 characters");
      return;
    }

    setIsSubmitting(true);
    try {
      const insertPayload = {
        guide_id: user.id,
        name: data.name,
        topic: data.topic,
        short_description: data.shortDescription,
        description: data.description,
        target_audience: data.targetAudience,
        welcome_message: data.welcomeMessage,
        pricing_model: data.pricingModel,
        price_cents: data.priceCents,
        max_members: 9999,
        tier: "community" as const,
        status: "active",
        visibility: "public",
        is_active: true,
        cover_image_url: data.coverImageUrl || null,
        image_url: data.logoImageUrl || null,
      };

      let { data: newCircle, error } = await supabase
        .from("circles")
        .insert(insertPayload)
        .select()
        .single();

      if (error?.message?.includes("circles_tier_check")) {
        const { data: retryCircle, error: retryError } = await supabase
          .from("circles")
          .insert({ ...insertPayload, tier: null })
          .select()
          .single();

        if (retryError) throw retryError;
        newCircle = retryCircle;
        error = null;
      }

      if (error) throw error;

      toast.success("Circle created successfully!");
      navigate(`/circles/${newCircle.id}`);
    } catch (error: any) {
      console.error("Error creating circle:", error);
      toast.error(error.message || "Failed to create circle");
    } finally {
      setIsSubmitting(false);
    }
  };

  const InlineEdit = ({ 
    field, 
    value, 
    placeholder, 
    multiline = false 
  }: { 
    field: keyof CircleData; 
    value: string; 
    placeholder: string;
    multiline?: boolean;
  }) => {
    const [tempValue, setTempValue] = useState(value);

    if (editingField === field) {
      return (
        <div className="space-y-2">
          {multiline ? (
            <Textarea
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              placeholder={placeholder}
              rows={4}
              className="resize-none"
              autoFocus
            />
          ) : (
            <Input
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              placeholder={placeholder}
              autoFocus
            />
          )}
          <div className="flex gap-2">
            <Button size="sm" onClick={() => updateField(field, tempValue)}>
              <Check className="h-4 w-4 mr-1" />
              Save
            </Button>
            <Button size="sm" variant="outline" onClick={() => setEditingField(null)}>
              <X className="h-4 w-4 mr-1" />
              Cancel
            </Button>
          </div>
        </div>
      );
    }

    if (isPreviewMode) {
      return (
        <div className="p-3">
          <span className={value ? "text-foreground" : "text-muted-foreground italic"}>
            {value || placeholder}
          </span>
        </div>
      );
    }

    return (
      <div 
        className="group cursor-pointer p-3 rounded-lg border border-transparent hover:border-primary/20 hover:bg-muted/50 transition-all"
        onClick={() => {
          setTempValue(value);
          setEditingField(field);
        }}
      >
        <div className="flex items-start justify-between">
          <span className={value ? "text-foreground" : "text-muted-foreground italic"}>
            {value || placeholder}
          </span>
          <Pencil className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity ml-2 flex-shrink-0" />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Input
        ref={coverInputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        onChange={(e) => handleFileSelect(e, "cover")}
        className="hidden"
      />
      <Input
        ref={logoInputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        onChange={(e) => handleFileSelect(e, "logo")}
        className="hidden"
      />

      {/* Header */}
      <div className="sticky top-0 z-10 bg-background border-b">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" onClick={onCancel || (() => navigate(-1))}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
                onClick={togglePreviewMode}
              className="gap-1"
            >
              {isPreviewMode ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              {isPreviewMode ? "Edit Mode" : "Preview Mode"}
            </Button>
            <Button onClick={handlePublish} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Publish Circle"
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Circle Preview Layout */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Cover Image */}
        <div className="relative h-48 md:h-64 rounded-xl bg-muted group mb-8 overflow-hidden">
          <img
            src={data.coverImageUrl || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1920&q=80"}
            alt="Circle cover preview"
            className="h-full w-full object-cover"
            loading="lazy"
          />
          {uploadingImageType === "cover" && (
            <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}
          {!isPreviewMode && (
            <div className="absolute bottom-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-xs text-white/80 bg-black/50 px-2 py-1 rounded backdrop-blur-sm">
                Ideal: 1920 × 640px (3:1)
              </span>
              <Button 
                size="sm" 
                variant="secondary"
                onClick={() => coverInputRef.current?.click()}
                disabled={uploadingImageType !== null}
              >
                <Camera className="h-4 w-4 mr-2" />
                Change Cover
              </Button>
            </div>
          )}
        </div>

        {/* Circle Header */}
        <div className="space-y-4 mb-8">
          <div className="flex items-start gap-4">
            {/* Circle Avatar */}
            {isPreviewMode ? (
              <div className="w-20 h-20 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden">
                {data.logoImageUrl ? (
                  <img
                    src={data.logoImageUrl}
                    alt="Circle logo"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <Users className="h-8 w-8 text-primary" />
                )}
              </div>
            ) : (
              <div className="relative group cursor-pointer" title="Upload circle profile image" onClick={() => logoInputRef.current?.click()}>
                <div className="w-20 h-20 rounded-xl bg-primary/10 flex items-center justify-center border-2 border-dashed border-primary/30 hover:border-primary/60 transition-colors overflow-hidden">
                  {data.logoImageUrl ? (
                    <img
                      src={data.logoImageUrl}
                      alt="Circle logo"
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <Camera className="h-5 w-5 text-primary/60" />
                      <span className="text-[10px] text-primary/60 font-medium">Add Logo</span>
                      <span className="text-[8px] text-primary/40">500 × 500px</span>
                    </div>
                  )}
                </div>
                {uploadingImageType === "logo" && (
                  <div className="absolute inset-0 bg-background/70 rounded-xl flex items-center justify-center">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  </div>
                )}
              </div>
            )}

            {/* Circle Name & Topic */}
            <div className="flex-1">
              <InlineEdit 
                field="name" 
                value={data.name} 
                placeholder="Enter circle name..."
              />
              <div className="flex items-center gap-2 mt-1 ml-3">
                <Badge variant="outline">{data.topic || "Topic"}</Badge>
                {!isPreviewMode && (
                  <button 
                    className="text-xs text-muted-foreground hover:text-foreground"
                    onClick={() => setEditingField("topic")}
                  >
                    Edit topic
                  </button>
                )}
              </div>
              {editingField === "topic" && (
                <div className="mt-2 p-3 bg-muted rounded-lg">
                  <Input
                    value={data.topic}
                    onChange={(e) => setData(prev => ({ ...prev, topic: e.target.value }))}
                    placeholder="Circle topic..."
                    className="mb-2"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => setEditingField(null)}>
                      <Check className="h-4 w-4 mr-1" />
                      Save
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingField(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Short Description */}
            <Card>
              <CardContent className="p-6">
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Short Description
                </label>
                <InlineEdit 
                  field="shortDescription" 
                  value={data.shortDescription} 
                  placeholder="One-line summary of your circle..."
                />
                {!isPreviewMode && (
                  <ScoutWriteAssist
                    field="shortDescription"
                    currentValue={data.shortDescription}
                    circleName={data.name}
                    circleTopic={data.topic}
                    onAccept={(val) => setData(prev => ({ ...prev, shortDescription: val }))}
                  />
                )}
              </CardContent>
            </Card>

            {/* Full Description */}
            <Card>
              <CardContent className="p-6">
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  About This Circle
                </label>
                <InlineEdit 
                  field="description" 
                  value={data.description} 
                  placeholder="Tell potential members what they'll learn and experience..."
                  multiline
                />
                {!isPreviewMode && (
                  <ScoutWriteAssist
                    field="description"
                    currentValue={data.description}
                    circleName={data.name}
                    circleTopic={data.topic}
                    onAccept={(val) => setData(prev => ({ ...prev, description: val }))}
                  />
                )}
              </CardContent>
            </Card>

            {/* Target Audience */}
            <Card>
              <CardContent className="p-6">
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Who Is This For?
                </label>
                <InlineEdit 
                  field="targetAudience" 
                  value={data.targetAudience} 
                  placeholder="Describe your ideal members..."
                />
                {!isPreviewMode && (
                  <ScoutWriteAssist
                    field="targetAudience"
                    currentValue={data.targetAudience}
                    circleName={data.name}
                    circleTopic={data.topic}
                    onAccept={(val) => setData(prev => ({ ...prev, targetAudience: val }))}
                  />
                )}
              </CardContent>
            </Card>

            {/* Welcome Message */}
            <Card>
              <CardContent className="p-6">
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Welcome Message
                </label>
                <InlineEdit 
                  field="welcomeMessage" 
                  value={data.welcomeMessage} 
                  placeholder="A message new members will see when they join..."
                  multiline
                />
                {!isPreviewMode && (
                  <ScoutWriteAssist
                    field="welcomeMessage"
                    currentValue={data.welcomeMessage}
                    circleName={data.name}
                    circleTopic={data.topic}
                    onAccept={(val) => setData(prev => ({ ...prev, welcomeMessage: val }))}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pricing Card */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Membership</h3>
                {isPreviewMode ? (
                  <div className="space-y-2 text-sm">
                    <p className="font-medium">
                      {data.pricingModel === "free" ? "Free membership" : `Paid membership • $${(data.priceCents / 100).toFixed(0)}/month`}
                    </p>
                    <p className="text-muted-foreground">This is how members will see your offer.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button
                      className={`w-full p-3 rounded-lg border text-left transition-all ${
                        data.pricingModel === "free" 
                          ? "border-primary bg-primary/5" 
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => updateField("pricingModel", "free")}
                    >
                      <div className="font-medium">Free</div>
                      <div className="text-sm text-muted-foreground">Open to everyone</div>
                    </button>
                    <button
                      className={`w-full p-3 rounded-lg border text-left transition-all ${
                        data.pricingModel === "subscription" 
                          ? "border-primary bg-primary/5" 
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => updateField("pricingModel", "subscription")}
                    >
                      <div className="font-medium">Paid Membership</div>
                      <div className="text-sm text-muted-foreground">Monthly subscription</div>
                    </button>

                    {data.pricingModel === "subscription" && (
                      <div className="space-y-3">
                        <div className="p-3 bg-muted rounded-lg">
                          <label className="text-sm font-medium mb-2 block">Monthly Price</label>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              type="number"
                              min="1"
                              placeholder="29"
                              className="pl-9"
                              value={data.priceCents / 100 || ""}
                              onChange={(e) => updateField("priceCents", Math.round(parseFloat(e.target.value || "0") * 100))}
                            />
                          </div>
                        </div>
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                          <p className="text-sm text-amber-800 font-medium mb-1">💳 Stripe Connect Required</p>
                          <p className="text-xs text-amber-700 mb-2">
                            To accept paid memberships, you need to connect your Stripe account for payouts.
                          </p>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="w-full border-amber-300 text-amber-800 hover:bg-amber-100"
                            onClick={() => window.open('/settings/payments', '_blank')}
                          >
                            Connect Stripe Account
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Circle Settings */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Settings</h3>
                <div className="space-y-1">
                  <p className="text-sm font-medium">Unlimited members</p>
                  <p className="text-xs text-muted-foreground">Growth mode is enabled for this circle.</p>
                </div>
              </CardContent>
            </Card>

            {/* Preview CTA */}
            <Card 
              className="bg-primary/5 border-primary/20 cursor-pointer hover:bg-primary/10 transition-colors"
              onClick={togglePreviewMode}
            >
              <CardContent className="p-6 text-center">
                <Eye className="h-8 w-8 mx-auto text-primary mb-2" />
                <p className="text-sm font-medium text-foreground mb-1">
                  {isPreviewMode ? "You're in Preview Mode" : "Preview as Member"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isPreviewMode ? "Click to return to Edit Mode" : "See how members will see your circle"}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      {/* Image Cropper Dialog */}
      <Dialog open={cropperOpen} onOpenChange={(open) => { if (!open) handleCropCancel(); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {cropImageType === "logo" ? "Crop Circle Logo" : "Crop Cover Image"}
            </DialogTitle>
          </DialogHeader>
          {rawImageUrl && (
            <ImageCropper
              imageSrc={rawImageUrl}
              aspectRatio={cropImageType === "logo" ? 1 : 3}
              circularCrop={cropImageType === "logo"}
              onCropComplete={handleCropComplete}
              onCancel={handleCropCancel}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
