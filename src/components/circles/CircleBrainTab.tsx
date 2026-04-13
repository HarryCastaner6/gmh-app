import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { 
  Settings,
  Loader2,
  Brain,
  ImageIcon,
  Upload,
  Save,
  User,
  ExternalLink,
  Sparkles,
  Lock,
  CreditCard,
  ArrowUpRight
} from "lucide-react";
import { SmartMatchConfig } from "./SmartMatchConfig";
import { ImageCropper } from "@/components/ui/image-cropper";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CircleDeleteButton } from "./CircleDeleteButton";
import { LeaveCircleDialog } from "./LeaveCircleDialog";
import { useCircleMembership } from "@/hooks/useCircleMembership";

interface SmartMatchTabProps {
  circleId: string;
  isMember: boolean;
  isGuide: boolean;
}

interface CircleData {
  name: string;
  description: string | null;
  short_description: string | null;
  image_url: string | null;
  cover_image_url: string | null;
  guide_id: string | null;
  topic: string;
  tier: string | null;
  price_cents: number;
  pricing_model: string | null;
  is_monetized: boolean | null;
}

interface GuideProfile {
  id?: string;
  full_name: string | null;
  avatar_url: string | null;
  mentor_avatar_url: string | null;
  bio: string | null;
  handle: string | null;
}

export function SmartMatchTab({ circleId, isMember, isGuide }: SmartMatchTabProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const membership = useCircleMembership(circleId);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [circle, setCircle] = useState<CircleData | null>(null);
  const [guide, setGuide] = useState<GuideProfile | null>(null);

  // Editable fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [cropperOpen, setCropperOpen] = useState(false);
  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null);
  const [cropImageType, setCropImageType] = useState<"cover" | "avatar">("avatar");

  const coverInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Active section for scrollable navigation
  const [activeSection, setActiveSection] = useState<string>("info");

  useEffect(() => {
    fetchCircleData();
  }, [circleId]);

  const fetchCircleData = async () => {
    setLoading(true);
    try {
      const { data: circleData, error } = await supabase
        .from("circles")
        .select("name, description, short_description, image_url, cover_image_url, guide_id, topic, tier, price_cents, pricing_model, is_monetized")
        .eq("id", circleId)
        .single();

      if (error) throw error;
      if (circleData) {
        setCircle(circleData);
        setName(circleData.name || "");
        setDescription(circleData.description || "");
        setShortDescription(circleData.short_description || "");

        // Fetch guide profile
        if (circleData.guide_id) {
          const { data: guideData } = await supabase
            .from("profiles")
            .select("full_name, avatar_url, mentor_avatar_url, bio, handle")
            .eq("id", circleData.guide_id)
            .single();
          if (guideData) setGuide(guideData);
        }
      }
    } catch (err) {
      console.error("Error fetching circle data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBasicInfo = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("circles")
        .update({
          name: name.trim(),
          description: description.trim(),
          short_description: shortDescription.trim(),
        })
        .eq("id", circleId);

      if (error) throw error;
      toast.success("Circle info updated");
    } catch (err) {
      toast.error("Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (
    blob: Blob,
    type: "cover" | "avatar"
  ) => {
    const setter = type === "cover" ? setUploadingCover : setUploadingAvatar;
    setter(true);

    try {
      const fileName = `${circleId}-${type}-${Date.now()}.jpg`;
      const filePath = `circle-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, blob, { upsert: true, contentType: "image/jpeg" });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("documents")
        .getPublicUrl(filePath);

      const updateField = type === "cover" ? "cover_image_url" : "image_url";
      const { error: updateError } = await supabase
        .from("circles")
        .update({ [updateField]: urlData.publicUrl })
        .eq("id", circleId);

      if (updateError) throw updateError;

      setCircle(prev => prev ? { ...prev, [updateField]: urlData.publicUrl } : prev);
      toast.success(`${type === "cover" ? "Cover" : "Profile"} image updated`);
    } catch (err) {
      toast.error("Failed to upload image");
    } finally {
      setter(false);
    }
  };

  const handleFileSelect = (file: File, type: "cover" | "avatar") => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }
    const url = URL.createObjectURL(file);
    setRawImageUrl(url);
    setCropImageType(type);
    setCropperOpen(true);
  };

  const handleCropComplete = useCallback(async (croppedBlob: Blob) => {
    setCropperOpen(false);
    if (rawImageUrl) URL.revokeObjectURL(rawImageUrl);
    setRawImageUrl(null);
    await handleImageUpload(croppedBlob, cropImageType);
  }, [rawImageUrl, cropImageType]);

  const handleCropCancel = useCallback(() => {
    setCropperOpen(false);
    if (rawImageUrl) URL.revokeObjectURL(rawImageUrl);
    setRawImageUrl(null);
  }, [rawImageUrl]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Non-guides see member settings view
  if (!isGuide) {
    const canLeave = isMember || membership.hasAccess;
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
            <Settings className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Circle Settings</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Circle Brain configuration is managed by the circle mentor. You can manage your membership below.
          </p>
        </div>

        {canLeave && (
          <Card className="border-destructive/20">
            <CardHeader>
              <CardTitle className="text-lg">Membership</CardTitle>
              <CardDescription>Manage your membership in this circle</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    If you leave, you'll lose access to conversations, resources, and events.
                  </p>
                </div>
                <LeaveCircleDialog
                  circleId={circleId}
                  circleName={circle?.name || "this circle"}
                  priceCents={circle?.price_cents || 0}
                  subscriptionId={membership.subscriptionId}
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  const sectionNav = [
    { id: "info", label: "Basic Info" },
    { id: "visuals", label: "Visuals" },
    { id: "plan", label: "Plan & Billing" },
    { id: "ai", label: "AI Settings" },
    { id: "danger", label: "Management" },
  ];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[hsl(var(--gmh-amber))] to-[hsl(var(--gmh-amber)/0.7)] flex items-center justify-center shadow-md">
          <Settings className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Circle Brain Settings</h2>
          <p className="text-sm text-muted-foreground">
            Manage your circle's info, visuals, and AI configuration
          </p>
        </div>
      </div>

      {/* Section nav */}
      <div className="flex gap-1 mt-4 mb-6 border-b border-border overflow-x-auto">
        {sectionNav.map((s) => (
          <button
            key={s.id}
            onClick={() => {
              setActiveSection(s.id);
              document.getElementById(`brain-section-${s.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeSection === s.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="space-y-8">
        {/* ─── BASIC INFO ─── */}
        <section id="brain-section-info">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Basic Information</CardTitle>
              <CardDescription>
                What this circle is about and why someone should join
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="circle-name">Circle Name</Label>
                <Input
                  id="circle-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Circle"
                  maxLength={80}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="circle-short-desc">Short Description</Label>
                <Input
                  id="circle-short-desc"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="A brief tagline for your circle"
                  maxLength={160}
                />
                <p className="text-xs text-muted-foreground">{shortDescription.length}/160 — shown in search results and cards</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="circle-desc">Full Description</Label>
                <Textarea
                  id="circle-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What this circle is about, why someone should join, what they'll learn..."
                  rows={5}
                />
              </div>

              {/* Mentor card */}
              <Separator />
              <div>
                <Label className="mb-3 block">Circle Mentor</Label>
                <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={guide?.mentor_avatar_url || guide?.avatar_url || undefined} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {guide?.full_name?.[0] || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground">{guide?.full_name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{guide?.bio || "No bio set"}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (guide?.id) navigate(`/mentor/${guide.id}`);
                    }}
                  >
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                    View Profile
                  </Button>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button onClick={handleSaveBasicInfo} disabled={saving || !name.trim()}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ─── VISUALS ─── */}
        <section id="brain-section-visuals">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Visuals</CardTitle>
              <CardDescription>
                Hero image and circle avatar — these appear at the top of your circle
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Cover/Hero Image */}
              <div className="space-y-2">
                <Label>Cover / Hero Image</Label>
                <div
                  className="relative w-full h-48 rounded-xl overflow-hidden border-2 border-dashed border-border bg-muted/30 cursor-pointer hover:border-primary/50 transition-colors group"
                  onClick={() => coverInputRef.current?.click()}
                >
                  {circle?.cover_image_url ? (
                    <>
                      <img src={circle.cover_image_url} alt="Cover" className="w-full h-full object-cover object-top" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-white text-sm font-medium flex items-center gap-2">
                          <Upload className="h-4 w-4" /> Replace Image
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                      <ImageIcon className="h-10 w-10 mb-2" />
                      <p className="text-sm font-medium">Click to upload cover image</p>
                      <p className="text-xs">Recommended: 1200×500, max 5MB</p>
                    </div>
                  )}
                  {uploadingCover && (
                    <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  )}
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file, "cover");
                    e.target.value = "";
                  }}
                />
              </div>

              {/* Circle Avatar */}
              <div className="space-y-2">
                <Label>Circle Avatar</Label>
                <div className="flex items-center gap-4">
                  <div
                    className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-dashed border-border bg-muted/30 cursor-pointer hover:border-primary/50 transition-colors group"
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    {circle?.image_url ? (
                      <>
                        <img src={circle.image_url} alt="Avatar" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Upload className="h-4 w-4 text-white" />
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground">
                        <User className="h-8 w-8" />
                      </div>
                    )}
                    {uploadingAvatar && (
                      <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Circle profile image</p>
                    <p className="text-xs text-muted-foreground">Square, at least 200×200, max 5MB</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => avatarInputRef.current?.click()}
                    >
                      <Upload className="h-3.5 w-3.5 mr-1.5" /> Upload
                    </Button>
                  </div>
                </div>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file, "avatar");
                    e.target.value = "";
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ─── PLAN & BILLING ─── */}
        <section id="brain-section-plan">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">Plan & Billing</h3>
          </div>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Circle Hosting Tier</p>
                  <p className="text-lg font-bold capitalize">{circle?.tier || 'Community'}</p>
                </div>
                <Badge variant={circle?.tier === 'pro' ? 'default' : circle?.tier === 'starter' ? 'secondary' : 'outline'}>
                  {circle?.tier === 'pro' ? 'Pro' : circle?.tier === 'starter' ? 'Starter' : 'Community (Free)'}
                </Badge>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Pricing Model</p>
                  <p className="font-medium capitalize">{circle?.pricing_model || 'Free'}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Member Price</p>
                  <p className="font-medium">
                    {circle?.price_cents ? `$${(circle.price_cents / 100).toFixed(0)}/mo` : 'Free'}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigate('/pricing')}
                >
                  <ArrowUpRight className="h-4 w-4 mr-1" />
                  Upgrade Account Plan
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Circle hosting tiers are determined by your account-level monetization plan. 
                Upgrade your plan to unlock lower transaction fees and advanced AI features.
              </p>
            </CardContent>
          </Card>
        </section>


        <section id="brain-section-ai">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">AI / Scout Configuration</h3>
            <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
          </div>
          <Card className="border-dashed opacity-70">
            <CardContent className="p-6 text-center">
              <Brain className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                AI-powered circle assistance is coming soon. You'll be able to configure Scout's persona, 
                knowledge base, and behavior settings here. Stay tuned for tiered AI support levels.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* ─── DANGER ZONE ─── */}
        <section id="brain-section-danger">
          <Card className="border-destructive/30">
            <CardHeader>
              <CardTitle className="text-lg text-destructive">Circle Management</CardTitle>
              <CardDescription>
                Irreversible actions. Proceed with caution.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Delete this circle</p>
                  <p className="text-xs text-muted-foreground">
                    Once deleted, you have 48 hours to contact support for recovery.
                  </p>
                </div>
                <CircleDeleteButton circleId={circleId} circleName={name} />
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
      {/* Image Cropper Dialog */}
      <Dialog open={cropperOpen} onOpenChange={(open) => { if (!open) handleCropCancel(); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {cropImageType === "avatar" ? "Crop Circle Avatar" : "Crop Cover Image"}
            </DialogTitle>
          </DialogHeader>
          {rawImageUrl && (
            <ImageCropper
              imageSrc={rawImageUrl}
              aspectRatio={cropImageType === "avatar" ? 1 : 3}
              circularCrop={cropImageType === "avatar"}
              onCropComplete={handleCropComplete}
              onCancel={handleCropCancel}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
