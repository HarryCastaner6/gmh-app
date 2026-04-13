import { useState, useRef, useEffect, useCallback } from "react";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  MessageSquare, 
  Send, 
  Loader2, 
  CornerDownRight,
  Paperclip,
  Image as ImageIcon,
  FileText,
  Link as LinkIcon,
  X,
  Trash2,
  Download,
  ExternalLink,
  File
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ReplyReactions } from "./ReplyReactions";

interface Reply {
  id: string;
  message_text: string;
  image_url?: string | null;
  signedImageUrl?: string | null;
  created_at: string;
  user_id: string;
  user?: {
    full_name: string;
    avatar_url: string;
  };
  replies?: Reply[];
}

interface ThreadedReplyProps {
  parentMessageId: string;
  circleId: string;
  userId: string;
  replies?: Reply[];
  onReplyAdded?: () => void;
  depth?: number;
}

// File extension helpers
const IMAGE_EXTENSIONS = /\.(jpg|jpeg|png|gif|webp|svg|bmp)$/i;
const PDF_EXTENSION = /\.pdf$/i;
const DOC_EXTENSIONS = /\.(doc|docx|xls|xlsx|ppt|pptx|txt|csv)$/i;

function getFileTypeFromUrl(url: string): "image" | "pdf" | "document" | "unknown" {
  if (IMAGE_EXTENSIONS.test(url) || url.includes("circle-images")) return "image";
  if (PDF_EXTENSION.test(url)) return "pdf";
  if (DOC_EXTENSIONS.test(url)) return "document";
  return "unknown";
}

function getFileNameFromUrl(url: string): string {
  try {
    const path = url.split("/").pop() || "file";
    // Remove query params and decode
    return decodeURIComponent(path.split("?")[0]);
  } catch {
    return "file";
  }
}

function getFileIcon(type: string) {
  switch (type) {
    case "pdf": return <FileText className="h-5 w-5 text-red-500" />;
    case "document": return <File className="h-5 w-5 text-blue-500" />;
    default: return <Paperclip className="h-5 w-5 text-muted-foreground" />;
  }
}

export function ThreadedReply({ 
  parentMessageId, 
  circleId, 
  userId, 
  replies = [],
  onReplyAdded,
  depth = 0
}: ThreadedReplyProps) {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [attachedLink, setAttachedLink] = useState("");
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [deletingReplyId, setDeletingReplyId] = useState<string | null>(null);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_DEPTH = 5; // Limit nesting depth for readability

  const handleSendReply = async (targetParentId: string) => {
    if (!replyText.trim() && !attachedFile) return;

    setIsSending(true);
    try {
      let imageUrlReference: string | null = null;
      let messageText = replyText.trim();

      // Upload file if attached
      if (attachedFile) {
        const fileExt = attachedFile.name.split(".").pop();
        const fileName = `${userId}-${Date.now()}.${fileExt}`;
        const isImage = attachedFile.type.startsWith("image/");
        const folder = isImage ? "circle-images" : "circle-documents";
        const filePath = `${folder}/${circleId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("documents")
          .upload(filePath, attachedFile);

        if (uploadError) throw uploadError;
        imageUrlReference = `storage://documents/${filePath}`;

        if (!messageText) {
          messageText = isImage ? "📷 Shared an image" : `📄 Shared: ${attachedFile.name}`;
        }
      }

      // Append link if provided
      if (attachedLink.trim()) {
        messageText = messageText
          ? `${messageText}\n\n🔗 ${attachedLink.trim()}`
          : `🔗 ${attachedLink.trim()}`;
      }

      const { error } = await supabase
        .from("circle_messages")
        .insert({
          circle_id: circleId,
          user_id: userId,
          message_text: messageText,
          image_url: imageUrlReference,
          parent_message_id: targetParentId,
          is_lumina_message: false,
        });

      if (error) throw error;

      setReplyText("");
      setAttachedFile(null);
      setAttachedLink("");
      setShowLinkInput(false);
      setShowReplyInput(false);
      setReplyingToId(null);
      toast.success("Reply sent");
      onReplyAdded?.();
    } catch (error) {
      console.error("Error sending reply:", error);
      toast.error("Failed to send reply");
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteReply = async () => {
    if (!deletingReplyId) return;
    try {
      const { error } = await supabase
        .from("circle_messages")
        .delete()
        .eq("id", deletingReplyId)
        .eq("user_id", userId); // Only own messages

      if (error) throw error;
      toast.success("Reply deleted");
      onReplyAdded?.();
    } catch (error) {
      console.error("Error deleting reply:", error);
      toast.error("Failed to delete reply");
    } finally {
      setDeletingReplyId(null);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File must be less than 10MB");
      return;
    }
    setAttachedFile(file);
    e.target.value = "";
  };

  // Rich attachment renderer with lazy signed URL loading
  const LazyAttachment = ({ reply }: { reply: Reply }) => {
    const [signedUrl, setSignedUrl] = useState<string | null>(reply.signedImageUrl || null);
    const [loading, setLoading] = useState(false);
    const attempted = useRef(false);

    useEffect(() => {
      const url = reply.image_url;
      if (!url || signedUrl || attempted.current) return;
      if (!url.startsWith("storage://")) {
        setSignedUrl(url);
        return;
      }
      attempted.current = true;
      setLoading(true);
      const filePath = url.replace("storage://documents/", "");
      supabase.storage
        .from("documents")
        .createSignedUrl(filePath, 60 * 60)
        .then(({ data }) => {
          if (data?.signedUrl) setSignedUrl(data.signedUrl);
        })
        .finally(() => setLoading(false));
    }, [reply.image_url, signedUrl]);

    if (!reply.image_url) return null;
    if (loading) return <div className="mt-2 text-xs text-muted-foreground">Loading attachment...</div>;

    const rawUrl = reply.image_url || "";
    const rawPath = rawUrl.replace("storage://documents/", "");
    const fileType = getFileTypeFromUrl(rawPath);

    if (!signedUrl) {
      const fileName = getFileNameFromUrl(rawPath);
      return (
        <div className="mt-2 flex items-center gap-3 p-3 rounded-lg bg-background border border-border max-w-xs">
          {getFileIcon(fileType)}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{fileName}</p>
            <p className="text-xs text-muted-foreground capitalize">{fileType}</p>
          </div>
        </div>
      );
    }

    // Check actual file type from raw path
    if (fileType === "pdf" || fileType === "document") {
      return renderDocumentPreview(signedUrl, rawUrl);
    }

    // Image
    return (
      <div className="mt-2 rounded-lg overflow-hidden max-w-xs">
        <img
          src={signedUrl}
          alt="Shared content"
          className="max-w-full h-auto rounded-lg object-contain"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>
    );
  };

  const renderReplyAttachment = (reply: Reply) => {
    if (!reply.image_url) return null;
    return <LazyAttachment reply={reply} />;
  };

  const renderDocumentPreview = (signedUrl: string, rawUrl: string) => {
    const rawPath = rawUrl.replace("storage://documents/", "");
    const fileType = getFileTypeFromUrl(rawPath);
    const fileName = getFileNameFromUrl(rawPath);

    const handleClick = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    };

    return (
      <div className="mt-2 max-w-sm">
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center gap-3 p-3 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-muted/50 transition-colors group text-left"
        >
          {getFileIcon(fileType)}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
              {fileName}
            </p>
            <p className="text-xs text-muted-foreground capitalize">{fileType === "pdf" ? "PDF Document" : "Document"}</p>
          </div>
          <div className="flex gap-1.5 flex-shrink-0">
            <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
        </button>
      </div>
    );
  };

  const replyCount = replies.length;
  const totalDescendants = countAllReplies(replies);

  const renderReplyInput = (targetParentId: string) => (
    <div className="mt-2 pl-4 border-l-2 border-primary/20">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Attachment preview */}
      {attachedFile && (
        <div className="mb-2 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50 text-sm">
          {attachedFile.type.startsWith("image/") ? (
            <ImageIcon className="h-3.5 w-3.5 text-muted-foreground" />
          ) : (
            <FileText className="h-3.5 w-3.5 text-muted-foreground" />
          )}
          <span className="truncate flex-1 text-foreground">{attachedFile.name}</span>
          <button onClick={() => setAttachedFile(null)} className="text-muted-foreground hover:text-foreground">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Link input */}
      {showLinkInput && (
        <div className="mb-2 flex items-center gap-2">
          <LinkIcon className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
          <input
            type="url"
            value={attachedLink}
            onChange={(e) => setAttachedLink(e.target.value)}
            placeholder="Paste a URL..."
            className="flex-1 text-sm px-2 py-1 rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button onClick={() => { setShowLinkInput(false); setAttachedLink(""); }} className="text-muted-foreground hover:text-foreground">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex gap-2">
        <div className="flex-1 flex items-end gap-1">
          {/* Attach menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
                <Paperclip className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-40">
              <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                <ImageIcon className="h-4 w-4 mr-2" />
                Image
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                <FileText className="h-4 w-4 mr-2" />
                Document
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowLinkInput(true)}>
                <LinkIcon className="h-4 w-4 mr-2" />
                Link
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a reply..."
            rows={2}
            className="resize-none text-sm flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendReply(targetParentId);
              }
            }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Button 
            size="sm" 
            onClick={() => handleSendReply(targetParentId)}
            disabled={(!replyText.trim() && !attachedFile) || isSending}
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
          <Button 
            size="sm" 
            variant="ghost"
            onClick={() => {
              setShowReplyInput(false);
              setReplyingToId(null);
              setReplyText("");
              setAttachedFile(null);
              setAttachedLink("");
              setShowLinkInput(false);
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );

  const renderReply = (reply: Reply, replyDepth: number) => {
    const isOwn = reply.user_id === userId;
    const hasChildren = (reply.replies?.length || 0) > 0;
    const canNest = replyDepth < MAX_DEPTH;
    const isReplyingToThis = replyingToId === reply.id;

    return (
      <div key={reply.id} className="group">
        <div className="flex items-start gap-2">
          <CornerDownRight className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
          <div className="flex-1 min-w-0">
            <div className="bg-muted/50 rounded-lg p-3">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">
                    {reply.user?.full_name || "Member"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}
                  </span>
                </div>
                {isOwn && (
                  <button
                    onClick={() => setDeletingReplyId(reply.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
                    title="Delete reply"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="text-sm text-foreground whitespace-pre-wrap">{reply.message_text}</p>
              {renderReplyAttachment(reply)}
            </div>
            
            {/* Reply actions */}
            <div className="flex items-center gap-3 mt-1">
              <ReplyReactions messageId={reply.id} userId={userId} />
              {canNest && (
                <button
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100"
                  onClick={() => {
                    setReplyingToId(isReplyingToThis ? null : reply.id);
                    setShowReplyInput(false);
                  }}
                >
                  <MessageSquare className="h-3 w-3" />
                  Reply
                </button>
              )}
            </div>

            {/* Reply input for this specific reply */}
            {isReplyingToThis && renderReplyInput(reply.id)}

            {/* Nested children */}
            {hasChildren && (
              <div className="mt-2 pl-3 border-l-2 border-muted space-y-3">
                {reply.replies!.map((child) => renderReply(child, replyDepth + 1))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="mt-2">
      {/* Delete confirmation dialog */}
      <AlertDialog open={!!deletingReplyId} onOpenChange={() => setDeletingReplyId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete reply?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The reply will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteReply}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reply button for the parent */}
      <div className="flex items-center">
        <button
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => {
            setShowReplyInput(!showReplyInput);
            setReplyingToId(null);
          }}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Reply
          {totalDescendants > 0 && (
            <span className="text-muted-foreground ml-1">({totalDescendants})</span>
          )}
        </button>
      </div>

      {/* Reply input for parent message */}
      {showReplyInput && renderReplyInput(parentMessageId)}

      {/* Replies display */}
      {replyCount > 0 && (
        <div className="mt-2 pl-4 border-l-2 border-muted space-y-3">
          {replies.map((reply) => renderReply(reply, depth + 1))}
        </div>
      )}
    </div>
  );
}

function countAllReplies(replies: Reply[]): number {
  let count = replies.length;
  for (const r of replies) {
    if (r.replies) count += countAllReplies(r.replies);
  }
  return count;
}
