import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { parseVideoLink, SUPPORTED_VIDEO_PLATFORMS } from "@/utils/circleUploadValidation";
import { VideoLinkCard } from "./VideoEmbed";
import { Link, X, Check, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface VideoLinkInputProps {
  onVideoLinkAdded: (url: string) => void;
  disabled?: boolean;
}

export function VideoLinkInput({ onVideoLinkAdded, disabled = false }: VideoLinkInputProps) {
  const [url, setUrl] = useState("");
  const [showInput, setShowInput] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleUrlChange = (value: string) => {
    setUrl(value);
    setError(null);
    
    // Show preview if valid
    if (value.trim()) {
      const parsed = parseVideoLink(value.trim());
      if (parsed) {
        setPreview(value.trim());
      } else {
        setPreview(null);
      }
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = () => {
    const trimmedUrl = url.trim();
    
    if (!trimmedUrl) {
      setError("Please enter a video URL");
      return;
    }

    const parsed = parseVideoLink(trimmedUrl);
    if (!parsed) {
      setError("Please use a supported video platform: YouTube, Vimeo, Loom, or Google Drive");
      return;
    }

    onVideoLinkAdded(trimmedUrl);
    setUrl("");
    setPreview(null);
    setShowInput(false);
    setError(null);
  };

  const handleCancel = () => {
    setUrl("");
    setPreview(null);
    setShowInput(false);
    setError(null);
  };

  if (!showInput) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowInput(true)}
        disabled={disabled}
        className="gap-2"
      >
        <Link className="h-4 w-4" />
        Add Video Link
      </Button>
    );
  }

  const supportedPlatforms = SUPPORTED_VIDEO_PLATFORMS.map(p => p.name).join(", ");

  return (
    <div className="space-y-3 p-3 border rounded-lg bg-muted/30">
      <div className="flex gap-2">
        <Input
          value={url}
          onChange={(e) => handleUrlChange(e.target.value)}
          placeholder="Paste YouTube, Vimeo, Loom, or Drive link..."
          disabled={disabled}
          className="flex-1"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSubmit();
            }
            if (e.key === "Escape") {
              handleCancel();
            }
          }}
        />
        <Button
          variant="default"
          size="icon"
          onClick={handleSubmit}
          disabled={disabled || !url.trim()}
        >
          <Check className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleCancel}
          disabled={disabled}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {preview && (
        <div className="mt-2">
          <p className="text-xs text-muted-foreground mb-1">Preview:</p>
          <VideoLinkCard url={preview} />
        </div>
      )}

      {error && (
        <Alert variant="destructive" className="py-2">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      <p className="text-xs text-muted-foreground">
        Supported: {supportedPlatforms}. Native video uploads are not supported.
      </p>
    </div>
  );
}
