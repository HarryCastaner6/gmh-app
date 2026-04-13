import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Loader2, Send, Image as ImageIcon, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

interface Message {
  id: string;
  circle_id: string;
  user_id: string | null;
  is_lumina_message: boolean;
  message_text: string;
  image_url: string | null;
  created_at: string;
  user?: {
    full_name: string;
    avatar_url: string;
  };
}

interface CircleChatProps {
  circleId: string;
  isPreviewMode?: boolean;
}

export function CircleChat({ circleId, isPreviewMode = false }: CircleChatProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchMessages();
    // Only subscribe to real-time updates if not in preview mode
    if (!isPreviewMode) {
      subscribeToMessages();
    }
  }, [circleId, isPreviewMode]);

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
        user:profiles(full_name, avatar_url)
      `)
      .eq("circle_id", circleId)
      .order("created_at", { ascending: true });

    // In preview mode, only fetch last 10 messages
    if (isPreviewMode) {
      query = query.limit(10);
    }

    const { data, error } = await query;

    if (error) {
      // Silently handle error in preview mode (user may not have access)
      if (!isPreviewMode) {
        toast.error("Failed to load messages");
      }
    } else {
      setMessages(data || []);
    }
    setIsLoading(false);
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel(`circle:${circleId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "circle_messages",
          filter: `circle_id=eq.${circleId}`,
        },
        async (payload) => {
          const { data: userData } = await supabase
            .from("profiles")
            .select("full_name, avatar_url")
            .eq("id", payload.new.user_id)
            .single();

          setMessages((prev) => [
            ...prev,
            { ...payload.new, user: userData } as Message,
          ]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user) return;

    setIsSending(true);
    try {
      const { error } = await supabase.from("circle_messages").insert({
        circle_id: circleId,
        user_id: user.id,
        message_text: newMessage.trim(),
        is_lumina_message: false,
      });

      if (error) throw error;

      setNewMessage("");

      // Check if message mentions Scout (starts with @scout or contains question)
      if (
        newMessage.toLowerCase().includes("@scout") ||
        newMessage.toLowerCase().includes("@scout") ||
        newMessage.includes("?")
      ) {
        // Send to Scout AI
        await sendToLumina(newMessage);
      }
    } catch (error) {
      toast.error("Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const sendToLumina = async (userMessage: string) => {
    try {
      const { data, error } = await supabase.functions.invoke("circle-lumina-chat", {
        body: {
          circleId,
          message: userMessage,
        },
      });

      if (error) throw error;

      // Scout's response will be inserted via the edge function
    } catch (error) {
      console.error("Scout AI error:", error);
      // Silently fail - don't interrupt user experience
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
      const filePath = `${circleId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Generate a signed URL so images are only accessible to authorized viewers
      const { data: signedData, error: signedError } = await supabase.storage
        .from("documents")
        .createSignedUrl(filePath, 60 * 60 * 24 * 7); // 7 days

      if (signedError || !signedData?.signedUrl) throw signedError;

      const imageUrl = signedData.signedUrl;

      const { error: insertError } = await supabase.from("circle_images").insert({
        circle_id: circleId,
        user_id: user.id,
        image_url: imageUrl,
      });

      if (insertError) throw insertError;

      const { error: messageError } = await supabase.from("circle_messages").insert({
        circle_id: circleId,
        user_id: user.id,
        message_text: "Shared an image",
        image_url: imageUrl,
      });

      if (messageError) throw messageError;

      toast.success("Image uploaded");
    } catch (error) {
      toast.error("Failed to upload image");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[600px]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gmh-slate/60">
            No messages yet. Start the conversation!
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex gap-3 rounded-xl p-3 ${
                  message.is_lumina_message ? "bg-gradient-to-br from-[#E6E6FF] to-[#F0EDFF] border border-[#D8B4FE]/30 shadow-sm" : ""
                } ${isPreviewMode && index >= messages.length - 2 ? "opacity-50" : ""}`}
              >
                <Avatar className="h-8 w-8 shrink-0">
                  {message.is_lumina_message ? (
                    <>
                      <AvatarFallback className="bg-gmh-amber text-white">
                        <Sparkles className="h-4 w-4" />
                      </AvatarFallback>
                    </>
                  ) : (
                    <>
                      <AvatarImage src={message.user?.avatar_url} />
                      <AvatarFallback className="bg-gmh-slate text-white">
                        {message.user?.full_name?.[0] || "?"}
                      </AvatarFallback>
                    </>
                  )}
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm text-gmh-slate">
                      {message.is_lumina_message
                        ? "Scout AI"
                        : message.user?.full_name || "Unknown"}
                    </span>
                    {message.is_lumina_message && (
                      <Badge className="text-xs bg-gmh-amber/20 text-gmh-slate border-gmh-amber/30">
                        Scout AI
                      </Badge>
                    )}
                    <span className="text-xs text-gmh-slate/50">
                      {formatDistanceToNow(new Date(message.created_at), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap text-gmh-slate/90">{message.message_text}</p>
                  {message.image_url && (
                    <img
                      src={message.image_url}
                      alt="Shared content"
                      className="mt-2 rounded-lg max-w-sm object-contain"
                    />
                  )}
                </div>
              </div>
            ))}
            {isPreviewMode && messages.length >= 10 && (
              <div className="text-center py-4">
                <Badge className="bg-gmh-slate/10 text-gmh-slate">
                  Preview - Sign up to see full conversation
                </Badge>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {!isPreviewMode && user && (
        <Card className="p-4 border-t bg-white">
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              className="border-gmh-slate/20"
            >
              <ImageIcon className="h-4 w-4 text-gmh-slate" />
            </Button>
            <Textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message... (Mention @Scout for AI assistance)"
              className="min-h-[60px] text-gmh-slate placeholder:text-gmh-slate/40"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || isSending}
              size="icon"
              className="bg-gmh-slate hover:bg-gmh-slate/90"
            >
              {isSending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-gmh-slate/50 mt-2">
            Tip: Mention @Scout or ask a question to get AI assistance
          </p>
        </Card>
      )}
    </div>
  );
}
