import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Play, Pause, Volume2, VolumeX, Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoIntroCardProps {
  name: string;
  title: string;
  role: string;
  bio: string;
  image: string;
  videoUrl?: string;
  fallbackVideoUrl?: string;
  className?: string;
}

export const VideoIntroCard = ({
  name,
  title,
  role,
  bio,
  image,
  videoUrl,
  fallbackVideoUrl,
  className
}: VideoIntroCardProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showVideo, setShowVideo] = useState(false);

  // For demo purposes, we'll use placeholder video logic
  const hasVideo = videoUrl || fallbackVideoUrl;

  const handlePlayToggle = () => {
    if (!hasVideo) {
      // Show coming soon message
      return;
    }
    setIsPlaying(!isPlaying);
    setShowVideo(true);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <Card className={cn("relative overflow-hidden group hover:shadow-elegant transition-all duration-300", className)}>
      <CardContent className="p-0">
        {/* Video/Image Container */}
        <div className="relative aspect-video bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950">
          {showVideo && hasVideo ? (
            <div className="absolute inset-0 bg-black">
              {/* Placeholder for video player */}
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    {isPlaying ? (
                      <Pause className="w-8 h-8" />
                    ) : (
                      <Play className="w-8 h-8 ml-1" />
                    )}
                  </div>
                  <p className="text-sm">Video Introduction</p>
                  <p className="text-xs text-white/70">Coming Soon</p>
                </div>
              </div>
              
              {/* Video Controls */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handlePlayToggle}
                    className="h-8 w-8 bg-black/50 hover:bg-black/70 text-white"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={toggleMute}
                    className="h-8 w-8 bg-black/50 hover:bg-black/70 text-white"
                  >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                </div>
                
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 bg-black/50 hover:bg-black/70 text-white"
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="relative w-full h-full">
              <img
                src={image}
                alt={`${name} - ${title}`}
                className="w-full h-full object-cover"
              />
              
              {/* Play Button Overlay */}
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Button
                  size="icon"
                  onClick={handlePlayToggle}
                  className="h-16 w-16 rounded-full bg-white/90 hover:bg-white text-gray-900 shadow-lg"
                >
                  <Play className="h-8 w-8 ml-1" />
                </Button>
              </div>
              
              {/* Video Available Badge */}
              {hasVideo && (
                <Badge className="absolute top-3 right-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                  <Play className="w-3 h-3 mr-1" />
                  Video Intro
                </Badge>
              )}
              
              {/* Coming Soon Badge */}
              {!hasVideo && (
                <Badge className="absolute top-3 right-3 bg-gray-600 text-white">
                  Video Coming Soon
                </Badge>
              )}
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-6">
          <div className="flex items-start gap-4 mb-4">
            <Avatar>
              <AvatarImage src={image} alt={name} />
              <AvatarFallback className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                {name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <h3 className="font-semibold text-lg text-foreground">{name}</h3>
              <p className="text-accent font-medium">{title}</p>
              <Badge variant="secondary" className="mt-1">
                {role}
              </Badge>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground leading-relaxed">
            {bio}
          </p>
          
          {!showVideo && hasVideo && (
            <Button
              onClick={handlePlayToggle}
              variant="outline"
              className="w-full mt-4"
            >
              <Play className="w-4 h-4 mr-2" />
              Watch Introduction
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};