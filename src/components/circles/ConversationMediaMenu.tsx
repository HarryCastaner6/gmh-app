import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { 
  Plus, 
  Image as ImageIcon, 
  Video, 
  FileText, 
  Mic,
  Link as LinkIcon,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ConversationMediaMenuProps {
  circleId: string;
  userId: string;
  onMediaUploaded?: () => void;
  disabled?: boolean;
}

type MediaType = "text" | "image" | "video" | "audio" | "document";

export function ConversationMediaMenu({ 
  circleId, 
  userId, 
  onMediaUploaded,
  disabled = false 
}: ConversationMediaMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [uploading, setUploading] = useState<MediaType | null>(null);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkTitle, setLinkTitle] = useState("");
  const [isSendingLink, setIsSendingLink] = useState(false);
  
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (
    file: File, 
    type: MediaType, 
    messageText: string
  ) => {
    const maxSize = type === "video" ? 50 * 1024 * 1024 : 10 * 1024 * 1024; // 50MB for video, 10MB for others
    
    if (file.size > maxSize) {
      toast.error(`File must be less than ${maxSize / 1024 / 1024}MB`);
      return;
    }

    setUploading(type);
    
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${userId}-${Date.now()}.${fileExt}`;
      const filePath = `circle-${type}s/${circleId}/${fileName}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const imageUrlReference = `storage://documents/${filePath}`;

      // Create message with media
      const { error: messageError } = await supabase
        .from("circle_messages")
        .insert({
          circle_id: circleId,
          user_id: userId,
          message_text: messageText,
          image_url: imageUrlReference,
          is_lumina_message: false,
        });

      if (messageError) throw messageError;

      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} shared`);
      onMediaUploaded?.();
    } catch (error: any) {
      console.error(`Error uploading ${type}:`, error);
      toast.error(`Failed to upload ${type}`);
    } finally {
      setUploading(null);
      setIsOpen(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file, "image", "📷 Shared an image");
    e.target.value = "";
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file, "video", "🎬 Shared a video");
    e.target.value = "";
  };

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file, "audio", "🎵 Shared audio");
    e.target.value = "";
  };

  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file, "document", `📄 Shared: ${file.name}`);
    e.target.value = "";
  };

  const handleSendLink = async () => {
    if (!linkUrl.trim()) {
      toast.error("Please enter a URL");
      return;
    }

    setIsSendingLink(true);
    try {
      const displayText = linkTitle.trim() || linkUrl;
      const messageText = `🔗 ${displayText}\n${linkUrl}`;

      const { error } = await supabase
        .from("circle_messages")
        .insert({
          circle_id: circleId,
          user_id: userId,
          message_text: messageText,
          is_lumina_message: false,
        });

      if (error) throw error;

      toast.success("Link shared");
      setLinkUrl("");
      setLinkTitle("");
      setShowLinkDialog(false);
      onMediaUploaded?.();
    } catch (error) {
      console.error("Error sharing link:", error);
      toast.error("Failed to share link");
    } finally {
      setIsSendingLink(false);
    }
  };

  const menuItems = [
    { 
      type: "image" as MediaType, 
      icon: ImageIcon, 
      label: "Image",
      accept: "image/*",
      ref: imageInputRef,
      handler: handleImageChange
    },
    { 
      type: "video" as MediaType, 
      icon: Video, 
      label: "Video",
      accept: "video/*",
      ref: videoInputRef,
      handler: handleVideoChange
    },
    { 
      type: "audio" as MediaType, 
      icon: Mic, 
      label: "Audio",
      accept: "audio/*",
      ref: audioInputRef,
      handler: handleAudioChange
    },
    { 
      type: "document" as MediaType, 
      icon: FileText, 
      label: "Document",
      accept: ".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx",
      ref: documentInputRef,
      handler: handleDocumentChange
    },
  ];

  return (
    <>
      {/* Hidden file inputs */}
      {menuItems.map(item => (
        <input
          key={item.type}
          ref={item.ref}
          type="file"
          accept={item.accept}
          className="hidden"
          onChange={item.handler}
        />
      ))}

      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="rounded-full h-9 w-9"
            disabled={disabled || uploading !== null}
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
            Add Content
          </div>
          <DropdownMenuSeparator />
          {menuItems.map(item => (
            <DropdownMenuItem
              key={item.type}
              onClick={() => item.ref.current?.click()}
              disabled={uploading !== null}
            >
              <item.icon className="h-4 w-4 mr-2" />
              {item.label}
              {uploading === item.type && (
                <Loader2 className="h-3 w-3 ml-auto animate-spin" />
              )}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => {
              setIsOpen(false);
              setShowLinkDialog(true);
            }}
            disabled={uploading !== null}
          >
            <LinkIcon className="h-4 w-4 mr-2" />
            Link
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Link Dialog */}
      <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share a Link</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="link-url">URL</Label>
              <Input
                id="link-url"
                placeholder="https://example.com"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="link-title">Title (optional)</Label>
              <Input
                id="link-title"
                placeholder="Give this link a title..."
                value={linkTitle}
                onChange={(e) => setLinkTitle(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowLinkDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendLink}
              disabled={!linkUrl.trim() || isSendingLink}
            >
              {isSendingLink ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Share Link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
