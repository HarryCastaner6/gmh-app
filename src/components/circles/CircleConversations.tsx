import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Send, Image as ImageIcon, Radio, Lock, MoreHorizontal, Pencil, Trash2, X, Check, FileText } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { useCirclePermissions } from "@/hooks/useCirclePermissions";
import { useContentScanner } from "@/hooks/useContentScanner";
import { ThreadedReply } from "./ThreadedReply";
import { ReplyReactions } from "./ReplyReactions";
import { ConversationMediaMenu } from "./ConversationMediaMenu";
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

interface Message {
  id: string;
  circle_id: string;
  user_id: string | null;
  is_lumina_message: boolean;
  message_text: string;
  image_url: string | null;
  parent_message_id: string | null;
  created_at: string;
  user?: {
    full_name: string;
    avatar_url: string;
    mentor_avatar_url?: string | null;
  };
  signedImageUrl?: string;
  replies?: Message[];
}

interface Circle {
  id: string;
  price_cents: number;
  guide_id?: string | null;
  tier?: string | null;
  ai_level?: string | null;
  circle_mode?: string | null;
  upload_settings?: {
    maxImageSizeMB?: number;
    allowMemberPosts?: boolean;
    allowMemberImages?: boolean;
  } | null;
}

interface CircleConversationsProps {
  circleId: string;
  circle?: Circle | null;
  isPreviewMode?: boolean;
  isMember?: boolean;
  canModerateContent?: boolean;
}

// Helper to extract file path from Supabase storage URL or reference
const extractStoragePath = (url: string): string | null => {
  if (!url) return null;
  
  if (url.startsWith('storage://documents/')) {
    return url.replace('storage://documents/', '');
  }
  
  if (url.startsWith('circle-images/')) {
    return url;
  }
  
  const publicMatch = url.match(/\/storage\/v1\/object\/(?:public|sign)\/documents\/(.+?)(?:\?|$)/);
  if (publicMatch) return publicMatch[1];
  
  const fullMatch = url.match(/supabase\.co\/storage\/v1\/object\/(?:public|sign)\/documents\/(.+?)(?:\?|$)/);
  if (fullMatch) return fullMatch[1];
  
  return null;
};

export function CircleConversations({ circleId, circle, isPreviewMode = false, isMember = false, canModerateContent = false }: CircleConversationsProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [aiLimitReached, setAiLimitReached] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { scanContent } = useContentScanner();

  // Get permissions based on circle settings
  const { canPost, canUploadImage, isBroadcastMode, isGuide } = useCirclePermissions(circle as any, user?.id);

  // Check if user can moderate (is guide or has council permission)
  const canModerate = isGuide || canModerateContent;

  useEffect(() => {
    fetchMessages();
    if (!isPreviewMode && isMember) {
      const unsubscribe = subscribeToMessages();
      return unsubscribe;
    }
  }, [circleId, isPreviewMode, isMember]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = async () => {
    setIsLoading(true);
    let query = supabase
      .from("circle_messages")
      .select(`
        *,
        user:profiles(full_name, avatar_url, mentor_avatar_url)
      `)
      .eq("circle_id", circleId)
      .is("parent_message_id", null) // Only fetch top-level messages
      .order("created_at", { ascending: true });

    if (isPreviewMode) {
      query = query.limit(8);
    }

    const { data, error } = await query;

    if (error) {
      if (!isPreviewMode) {
        toast.error("Failed to load conversations");
      }
      setIsLoading(false);
      return;
    }

    // Fetch ALL replies in this circle (not just 1 level deep) for nested threading
    const { data: allReplies } = await supabase
      .from("circle_messages")
      .select(`
        *,
        user:profiles(full_name, avatar_url, mentor_avatar_url)
      `)
      .eq("circle_id", circleId)
      .not("parent_message_id", "is", null)
      .order("created_at", { ascending: true });

    const repliesData = allReplies || [];

    // Build nested reply tree (signed URLs generated lazily in ThreadedReply)
    const replyMap = new Map<string, any[]>();
    repliesData.forEach((r: any) => {
      const parentId = r.parent_message_id;
      if (!replyMap.has(parentId)) replyMap.set(parentId, []);
      replyMap.get(parentId)!.push(r);
    });

    const buildReplyTree = (parentId: string): any[] => {
      const children = replyMap.get(parentId) || [];
      return children.map((child: any) => ({
        ...child,
        replies: buildReplyTree(child.id),
      }));
    };

    // Attach reply trees to top-level messages (no signed URL generation here — done lazily)
    const messagesWithReplies = (data || []).map((message) => ({
      ...message,
      replies: buildReplyTree(message.id),
    }));

    setMessages(messagesWithReplies);
    setIsLoading(false);
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel(`circle-messages:${circleId}`)
      .on(
        "postgres_changes",
        {
          event: "*", // Listen to all events (INSERT, UPDATE, DELETE)
          schema: "public",
          table: "circle_messages",
          filter: `circle_id=eq.${circleId}`,
        },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            // Fetch user profile for the new message
            const { data: userData } = await supabase
              .from("profiles")
              .select("full_name, avatar_url, mentor_avatar_url")
              .eq("id", payload.new.user_id)
              .single();

            const newMessage = { ...payload.new, user: userData } as Message;
            
            // Check if this message already exists (avoid duplicates from optimistic updates or double-inserts)
            setMessages((prev) => {
              // Check for exact ID match
              const exactMatch = prev.some(m => m.id === newMessage.id);
              if (exactMatch) return prev;
              
              // Check for optimistic message with temp ID - replace it with the real one
              const tempMessageIndex = prev.findIndex(m => 
                m.id.startsWith('temp-') && 
                m.user_id === newMessage.user_id && 
                m.message_text === newMessage.message_text
              );
              
              if (tempMessageIndex !== -1) {
                // Replace the temp message with the real one
                const updated = [...prev];
                updated[tempMessageIndex] = newMessage;
                return updated;
              }
              
              return [...prev, newMessage];
            });
          } else if (payload.eventType === "DELETE" && payload.old) {
            setMessages((prev) => prev.filter(m => m.id !== payload.old.id));
          } else if (payload.eventType === "UPDATE" && payload.new) {
            setMessages((prev) => 
              prev.map(m => m.id === payload.new.id ? { ...m, ...payload.new } : m)
            );
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          console.log(`[CircleConversations] Realtime subscribed for circle ${circleId}`);
        } else if (status === "CHANNEL_ERROR") {
          console.error(`[CircleConversations] Realtime subscription error for circle ${circleId}`);
        }
      });

    return () => {
      console.log(`[CircleConversations] Unsubscribing from circle ${circleId}`);
      supabase.removeChannel(channel);
    };
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user) return;

    const messageText = newMessage.trim();
    setIsSending(true);
    setNewMessage(""); // Clear input immediately for better UX

    // Determine if current user is the guide — show mentor avatar for guide, finder avatar for members
    const isCurrentUserGuide = circle?.guide_id === user.id;

    const optimisticMessage: Message = {
      id: `temp-${Date.now()}`,
      circle_id: circleId,
      user_id: user.id,
      is_lumina_message: false,
      message_text: messageText,
      image_url: null,
      parent_message_id: null,
      created_at: new Date().toISOString(),
      user: {
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'You',
        avatar_url: user.user_metadata?.avatar_url || '',
        mentor_avatar_url: null,
      },
    };

    // Add optimistic message to state immediately
    setMessages((prev) => [...prev, optimisticMessage]);

    try {
      const { data, error } = await supabase.from("circle_messages").insert({
        circle_id: circleId,
        user_id: user.id,
        message_text: messageText,
        is_lumina_message: false,
      }).select('id').single();

      if (error) throw error;

      // Non-blocking content scan
      if (data?.id) {
        scanContent('circle_message', messageText, data.id);
      }

      // Replace optimistic message with real one (update the ID)
      if (data) {
        setMessages((prev) => 
          prev.map((m) => m.id === optimisticMessage.id ? { ...m, id: data.id } : m)
        );
      }

      // Trigger Scout AI when mentioned or question asked
      if (
        messageText.toLowerCase().includes("@scout") ||
        messageText.toLowerCase().includes("@scout") ||
        messageText.includes("?")
      ) {
        await sendToScout(messageText);
      }
    } catch (error) {
      // Remove optimistic message on error
      setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
      setNewMessage(messageText); // Restore the message
      toast.error("Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const sendToScout = async (userMessage: string) => {
    try {
      const { data, error } = await supabase.functions.invoke("circle-lumina-chat", {
        body: {
          circleId,
          message: userMessage,
          userId: user?.id,
        },
      });

      if (error?.message?.includes("AI_LIMIT_EXCEEDED") || data?.error === "AI_LIMIT_EXCEEDED") {
        setAiLimitReached(true);
        toast.error(data?.message || "AI limit reached. Upgrade your plan for more AI features.");
        return;
      }
    } catch (error: any) {
      if (error?.status === 429 || error?.message?.includes("429")) {
        setAiLimitReached(true);
        toast.error("AI limit reached for today. Try again tomorrow or upgrade your plan.");
        return;
      }
      console.error("Scout AI error:", error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `circle-images/${circleId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const imageUrlReference = `storage://documents/${filePath}`;

      await supabase.from("circle_images").insert({
        circle_id: circleId,
        user_id: user.id,
        image_url: imageUrlReference,
      });

      await supabase.from("circle_messages").insert({
        circle_id: circleId,
        user_id: user.id,
        message_text: "Shared an image",
        image_url: imageUrlReference,
      });

      toast.success("Image shared");
      fetchMessages();
    } catch (error) {
      toast.error("Failed to upload image");
    }
  };

  const handleEditMessage = async (messageId: string) => {
    if (!editingText.trim()) return;

    try {
      const { error } = await supabase
        .from("circle_messages")
        .update({ message_text: editingText.trim(), updated_at: new Date().toISOString() })
        .eq("id", messageId);

      if (error) throw error;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, message_text: editingText.trim() } : m
        )
      );
      setEditingMessageId(null);
      setEditingText("");
      toast.success("Message updated");
    } catch (error) {
      console.error("Error updating message:", error);
      toast.error("Failed to update message");
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      const { error } = await supabase
        .from("circle_messages")
        .delete()
        .eq("id", messageId);

      if (error) throw error;

      setMessages((prev) => prev.filter((m) => m.id !== messageId));
      setDeletingMessageId(null);
      toast.success("Message deleted");
    } catch (error) {
      console.error("Error deleting message:", error);
      toast.error("Failed to delete message");
    }
  };

  const startEditing = (message: Message) => {
    setEditingMessageId(message.id);
    setEditingText(message.message_text);
  };

  const cancelEditing = () => {
    setEditingMessageId(null);
    setEditingText("");
  };

  // Check if user can edit a specific message (only own messages)
  const canEditMessage = (message: Message) => {
    return user && message.user_id === user.id && !message.is_lumina_message;
  };

  // Check if user can delete a specific message (own messages, or moderator for any)
  const canDeleteMessage = (message: Message) => {
    if (!user) return false;
    if (message.is_lumina_message) return false;
    // Own message
    if (message.user_id === user.id) return true;
    // Moderator can delete any
    return canModerate;
  };

  // Lazy attachment component for main messages
  const LazyMessageAttachment = ({ imageUrl }: { imageUrl: string }) => {
    const [signedUrl, setSignedUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const attempted = useRef(false);

    useEffect(() => {
      if (!imageUrl || signedUrl || attempted.current) return;
      attempted.current = true;
      
      const filePath = extractStoragePath(imageUrl);
      if (!filePath) {
        setSignedUrl(imageUrl);
        return;
      }
      setLoading(true);
      supabase.storage
        .from("documents")
        .createSignedUrl(filePath, 60 * 60)
        .then(({ data }) => {
          if (data?.signedUrl) setSignedUrl(data.signedUrl);
        })
        .finally(() => setLoading(false));
    }, [imageUrl, signedUrl]);

    if (loading) return <div className="text-xs text-muted-foreground mb-3">Loading attachment...</div>;
    
    const rawPath = imageUrl.replace("storage://documents/", "");
    const isImg = /\.(jpg|jpeg|png|gif|webp|svg|bmp)$/i.test(rawPath) || rawPath.includes("circle-images");
    const isPdf = /\.pdf$/i.test(rawPath);
    const fileName = decodeURIComponent((rawPath.split("/").pop() || "file").split("?")[0]);

    if (!signedUrl) {
      return (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border mb-3 max-w-sm">
          <FileText className="h-5 w-5 text-muted-foreground" />
          <p className="text-sm truncate">{fileName}</p>
        </div>
      );
    }

    if (isImg) {
      return (
        <div className="rounded-lg overflow-hidden mb-3 max-w-md">
          <img src={signedUrl} alt="Shared content" className="max-w-full h-auto rounded-lg object-contain"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
        </div>
      );
    }

    return (
      <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.open(signedUrl, '_blank', 'noopener,noreferrer'); }}
        className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border hover:border-primary/50 transition-colors mb-3 max-w-sm group text-left">
        <FileText className={`h-5 w-5 flex-shrink-0 ${isPdf ? "text-red-500" : "text-blue-500"}`} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">{fileName}</p>
          <p className="text-xs text-muted-foreground">{isPdf ? "PDF Document" : "Document"}</p>
        </div>
      </button>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96" style={{ background: '#F7F7F2' }}>
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#4C4F6D' }} />
      </div>
    );
  }

  return (
    <div 
      className="bg-[#F0F2F5] min-h-[60vh]"
    >
      <div className="container mx-auto max-w-4xl px-4 py-6 space-y-4">
        {/* Message List */}
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="bg-card rounded-xl border border-border p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-gmh-amber/10 flex items-center justify-center mb-4 mx-auto">
                <span className="text-2xl">💬</span>
              </div>
              <p className="text-foreground font-medium">No conversations yet.</p>
              <p className="text-sm text-muted-foreground mt-1">Start a meaningful discussion</p>
            </div>
          ) : (
              messages.map((message, index) => (
                <div
                  key={message.id}
                  className={`group bg-card rounded-xl border border-border shadow-sm overflow-hidden ${isPreviewMode && index >= messages.length - 2 ? 'opacity-40' : ''}`}
                >
                  <div className="p-4">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {message.is_lumina_message ? (
                          <div
                            className="w-10 h-10 rounded-full flex-shrink-0"
                            style={{
                              background: 'radial-gradient(circle at 30% 20%, #FFF9E9 0%, #EAAA21 45%, #B2780D 100%)'
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full flex-shrink-0 overflow-hidden bg-muted">
                            {(() => {
                              // Guide shows mentor avatar, members show finder avatar
                              const isGuideMessage = circle?.guide_id && message.user_id === circle.guide_id;
                              const avatarSrc = isGuideMessage
                                ? (message.user?.mentor_avatar_url || message.user?.avatar_url)
                                : (message.user?.avatar_url || message.user?.mentor_avatar_url);
                              return avatarSrc ? (
                              <img
                                src={avatarSrc}
                                alt={message.user?.full_name || 'Member'}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gmh-slate text-white text-sm font-semibold">
                                {(message.user?.full_name || 'M').charAt(0).toUpperCase()}
                              </div>
                            );
                            })()}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-foreground">
                            {message.is_lumina_message ? 'Scout' : message.user?.full_name || 'Member'}
                            </span>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(message.created_at), { addSuffix: false })} ago
                          </span>
                        </div>
                      </div>
                      
                      {/* Message Actions Menu */}
                      {!isPreviewMode && (canEditMessage(message) || canDeleteMessage(message)) && !editingMessageId && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-1.5 rounded-full hover:bg-muted transition-colors">
                              <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="min-w-[120px]">
                            {canEditMessage(message) && (
                              <DropdownMenuItem onClick={() => startEditing(message)}>
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                            )}
                            {canDeleteMessage(message) && (
                              <DropdownMenuItem
                                onClick={() => setDeletingMessageId(message.id)}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>

                    {/* Message Body - Edit Mode or Display Mode */}
                    {editingMessageId === message.id ? (
                      <div className="flex flex-col gap-2">
                        <textarea
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="w-full p-3 rounded-lg border border-border bg-background text-sm resize-none min-h-[80px]"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditMessage(message.id)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-gmh-slate text-primary-foreground"
                          >
                            <Check className="h-3 w-3" />
                            Save
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-muted text-muted-foreground"
                          >
                            <X className="h-3 w-3" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Message content */}
                        <p className="text-foreground text-sm leading-relaxed mb-3">
                          {message.message_text}
                        </p>

                        {/* Attachment preview - lazy loaded */}
                        {message.image_url && (
                          <LazyMessageAttachment imageUrl={message.image_url} />
                        )}

                        {/* Emoji Reactions */}
                        {!isPreviewMode && user && (
                          <ReplyReactions messageId={message.id} userId={user.id} />
                        )}

                        {/* Threaded Reply */}
                        {!isPreviewMode && user && !message.is_lumina_message && (
                          <ThreadedReply
                            parentMessageId={message.id}
                            circleId={circleId}
                            userId={user.id}
                            replies={message.replies || []}
                            onReplyAdded={fetchMessages}
                          />
                        )}
                        {message.is_lumina_message && (
                          <div className="flex flex-wrap gap-2 mt-2 text-xs text-muted-foreground">
                            <button className="hover:underline">Post summary to Home</button>
                            <button className="hover:underline">Save as private note</button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

        {/* Composer */}
        {!isPreviewMode && isMember && user && (
          <div className="bg-card rounded-xl border border-border shadow-sm p-4">
            {/* Broadcast mode indicator */}
            {isBroadcastMode && !isGuide && (
              <div className="mb-3 px-4 py-2 rounded-lg bg-gmh-amber/10 border border-gmh-amber/30 flex items-center gap-2">
                <Radio className="h-4 w-4 text-gmh-amber" />
                <span className="text-sm text-foreground">
                  This is a Broadcast Circle — only the guide can create posts. You can reply to messages.
                </span>
              </div>
            )}

            {canPost ? (
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <ConversationMediaMenu
                  circleId={circleId}
                  userId={user.id}
                  onMediaUploaded={fetchMessages}
                  disabled={isSending}
                />
                <div className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-full border border-border bg-background">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Start a new conversation…"
                    className="flex-1 text-sm bg-transparent border-0 outline-none text-foreground"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                  />
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || isSending}
                  className="rounded-full p-2 bg-gmh-slate text-primary-foreground disabled:opacity-50"
                >
                  {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-muted text-muted-foreground">
                <Lock className="h-4 w-4" />
                <span className="text-sm">Only the guide can post in this Broadcast Circle</span>
              </div>
            )}
          </div>
        )}

        {/* Preview mode CTA */}
        {isPreviewMode && (
          <div className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-muted text-muted-foreground">
              <Lock className="h-4 w-4" />
              <span className="text-sm">Join this Circle to participate in conversations</span>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingMessageId} onOpenChange={(open) => !open && setDeletingMessageId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Message</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this message? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingMessageId && handleDeleteMessage(deletingMessageId)}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
