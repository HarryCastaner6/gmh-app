import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  validateCircleUpload, 
  getTierFromPrice, 
  CircleTier,
  MAX_IMAGE_SIZE_BYTES,
  ALLOWED_IMAGE_TYPES 
} from "@/utils/circleUploadValidation";
import { ImagePlus, X, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface CircleImageUploadProps {
  circleId: string;
  circlePriceCents: number;
  isGuide: boolean;
  onUploadComplete: (imageUrl: string) => void;
  disabled?: boolean;
}

export function CircleImageUpload({
  circleId,
  circlePriceCents,
  isGuide,
  onUploadComplete,
  disabled = false,
}: CircleImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tier = getTierFromPrice(circlePriceCents);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    // Validate the file
    const validation = validateCircleUpload(file, tier, isGuide);
    if (!validation.isValid) {
      setError(validation.error || "Upload not allowed");
      toast.error(validation.error || "Upload not allowed");
      // Clear the input
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    // Upload to Supabase Storage
    await uploadFile(file);
  };

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const fileName = `${circleId}/${user.id}/${Date.now()}.${fileExt}`;

      const { data, error: uploadError } = await supabase.storage
        .from("documents")
        .upload(`circle-images/${fileName}`, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("documents")
        .getPublicUrl(`circle-images/${fileName}`);

      onUploadComplete(urlData.publicUrl);
      toast.success("Image uploaded successfully!");
      setPreview(null);
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(err.message || "Failed to upload image");
      toast.error("Failed to upload image");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const clearPreview = () => {
    setPreview(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const maxSizeMB = MAX_IMAGE_SIZE_BYTES / (1024 * 1024);

  return (
    <div className="space-y-2">
      <Input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        onChange={handleFileSelect}
        disabled={disabled || isUploading}
        className="hidden"
        id="circle-image-upload"
      />

      {preview ? (
        <div className="relative inline-block">
          <img
            src={preview}
            alt="Preview"
            className="max-w-[200px] max-h-[150px] rounded-lg border"
          />
          <Button
            variant="destructive"
            size="icon"
            className="absolute -top-2 -right-2 h-6 w-6"
            onClick={clearPreview}
            disabled={isUploading}
          >
            <X className="h-4 w-4" />
          </Button>
          {isUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || isUploading}
          className="gap-2"
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
          Add Image
        </Button>
      )}

      {error && (
        <Alert variant="destructive" className="py-2">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      <p className="text-xs text-muted-foreground">
        Max {maxSizeMB} MB. JPEG, PNG, GIF, or WebP only.
        {tier === "community" && !isGuide && " Only guides can upload images in Community circles."}
      </p>
    </div>
  );
}
