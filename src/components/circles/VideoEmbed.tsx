import { parseVideoLink } from "@/utils/circleUploadValidation";
import { Card } from "@/components/ui/card";
import { Play, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VideoEmbedProps {
  url: string;
  className?: string;
}

export function VideoEmbed({ url, className = "" }: VideoEmbedProps) {
  const videoInfo = parseVideoLink(url);

  if (!videoInfo) {
    // Fallback for unsupported video links - show as a clickable link card
    return (
      <Card className={`p-4 ${className}`}>
        <a 
          href={url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-3 text-primary hover:underline"
        >
          <ExternalLink className="h-5 w-5" />
          <span className="text-sm truncate">{url}</span>
        </a>
      </Card>
    );
  }

  return (
    <div className={`relative rounded-lg overflow-hidden ${className}`}>
      <div className="aspect-video w-full">
        <iframe
          src={videoInfo.embedUrl}
          title={`${videoInfo.platform} video`}
          className="w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
      <div className="absolute top-2 right-2">
        <Button
          variant="secondary"
          size="sm"
          asChild
          className="opacity-80 hover:opacity-100"
        >
          <a href={url} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-3 w-3 mr-1" />
            {videoInfo.platform}
          </a>
        </Button>
      </div>
    </div>
  );
}

interface VideoLinkCardProps {
  url: string;
  className?: string;
}

export function VideoLinkCard({ url, className = "" }: VideoLinkCardProps) {
  const videoInfo = parseVideoLink(url);
  
  return (
    <Card className={`p-3 bg-muted/50 border ${className}`}>
      <a 
        href={url} 
        target="_blank" 
        rel="noopener noreferrer"
        className="flex items-center gap-3 group"
      >
        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Play className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium group-hover:text-primary transition-colors">
            {videoInfo?.platform || "External"} Video
          </p>
          <p className="text-xs text-muted-foreground truncate">{url}</p>
        </div>
        <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
      </a>
    </Card>
  );
}
