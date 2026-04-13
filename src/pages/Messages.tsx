import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useProfile } from "@/contexts/ProfileContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ProfileAvatar } from "@/components/ui/profile-avatar";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Mail, Send, ArrowLeft, Loader2, Inbox, MessageCircle, Info } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface MessageThread {
  id: string;
  subject: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
  otherUser: {
    id: string;
    full_name: string;
    avatar_url: string | null;
  };
  isMentorThread: boolean; // true if current user is the mentor in this thread
  // Role identity
  myRole: 'mentor' | 'finder';
  otherRole: 'mentor' | 'finder';
}

interface Message {
  id: string;
  sender_id: string;
  mentor_id: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
  reply_to_id: string | null;
  sender_profile_type?: string;
  receiver_profile_type?: string;
  sender?: { full_name: string; avatar_url: string | null };
  mentor?: { full_name: string; avatar_url: string | null };
}

const Messages = () => {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const { profileType } = useProfile();
  const navigate = useNavigate();

  const getProfileUrl = (name: string) => `/mentor/${name.toLowerCase().replace(/\s+/g, '-')}`;
  const [threads, setThreads] = useState<MessageThread[]>([]);
  const [selectedThread, setSelectedThread] = useState<MessageThread | null>(null);
  const [threadMessages, setThreadMessages] = useState<Message[]>([]);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchThreads = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    try {
      const { data: messages, error } = await supabase
        .from("mentor_contact_messages")
        .select("id, subject, message, is_read, created_at, sender_id, mentor_id, reply_to_id, sender_profile_type, receiver_profile_type")
        .or(`sender_id.eq.${user.id},mentor_id.eq.${user.id}`)
        .is("reply_to_id", null)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!messages || messages.length === 0) {
        setThreads([]);
        setLoading(false);
        return;
      }

      const userIds = new Set<string>();
      messages.forEach((m) => {
        userIds.add(m.sender_id);
        userIds.add(m.mentor_id);
      });

      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, mentor_avatar_url, is_mentor")
        .in("id", Array.from(userIds));

      const profileMap = new Map(profiles?.map((p) => [p.id, p]) || []);

      const threadIds = messages.map((m) => m.id);
      const { data: replies } = await supabase
        .from("mentor_contact_messages")
        .select("id, reply_to_id, message, created_at, is_read, sender_id")
        .in("reply_to_id", threadIds)
        .order("created_at", { ascending: false });

      const replyMap = new Map<string, { count: number; lastMessage: string; lastAt: string; unread: number }>();
      replies?.forEach((r) => {
        const existing = replyMap.get(r.reply_to_id!);
        const isUnread = !r.is_read && r.sender_id !== user.id;
        if (!existing) {
          replyMap.set(r.reply_to_id!, {
            count: 1,
            lastMessage: r.message,
            lastAt: r.created_at,
            unread: isUnread ? 1 : 0,
          });
        } else {
          existing.count++;
          if (isUnread) existing.unread++;
          if (r.created_at > existing.lastAt) {
            existing.lastMessage = r.message;
            existing.lastAt = r.created_at;
          }
        }
      });

      const threadList: MessageThread[] = messages.map((m) => {
        const isMentor = m.mentor_id === user.id;
        const otherId = isMentor ? m.sender_id : m.mentor_id;
        const otherProfile = profileMap.get(otherId);
        const replyData = replyMap.get(m.id);

        const rootUnread = !m.is_read && m.sender_id !== user.id ? 1 : 0;

        // Determine role identity from thread creation
        const myRole: 'mentor' | 'finder' = isMentor ? 'mentor' : 'finder';
        const otherRole: 'mentor' | 'finder' = isMentor ? 'finder' : 'mentor';

        return {
          id: m.id,
          subject: m.subject,
          lastMessage: replyData?.lastMessage || m.message,
          lastMessageAt: replyData?.lastAt || m.created_at,
          unreadCount: rootUnread + (replyData?.unread || 0),
          otherUser: {
            id: otherId,
            full_name: otherProfile?.full_name || "Unknown User",
            avatar_url: isMentor
              ? (otherProfile?.avatar_url || otherProfile?.mentor_avatar_url || null)
              : (otherProfile?.mentor_avatar_url || otherProfile?.avatar_url || null),
          },
          isMentorThread: isMentor,
          myRole,
          otherRole,
        };
      });

      threadList.sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());
      setThreads(threadList);
    } catch (err) {
      console.error("Error fetching threads:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("messages-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "mentor_contact_messages" },
        () => {
          fetchThreads();
          if (selectedThread) loadThreadMessages(selectedThread.id);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, selectedThread, fetchThreads]);

  const loadThreadMessages = async (threadId: string) => {
    try {
      const { data: rootMsg } = await supabase
        .from("mentor_contact_messages")
        .select("*")
        .eq("id", threadId)
        .single();

      const { data: replies } = await supabase
        .from("mentor_contact_messages")
        .select("*")
        .eq("reply_to_id", threadId)
        .order("created_at", { ascending: true });

      const allMessages = [rootMsg, ...(replies || [])].filter(Boolean) as Message[];

      const senderIds = new Set(allMessages.map((m) => m.sender_id));
      const mentorIds = new Set(allMessages.map((m) => m.mentor_id));
      const allIds = new Set([...senderIds, ...mentorIds]);

      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .in("id", Array.from(allIds));

      const profileMap = new Map(profiles?.map((p) => [p.id, p]) || []);

      const enriched = allMessages.map((m) => ({
        ...m,
        sender: profileMap.get(m.sender_id) || { full_name: "Unknown", avatar_url: null },
        mentor: profileMap.get(m.mentor_id) || { full_name: "Unknown", avatar_url: null },
      }));

      setThreadMessages(enriched);

      const unreadIds = allMessages
        .filter((m) => !m.is_read && m.sender_id !== user?.id)
        .map((m) => m.id);

      if (unreadIds.length > 0) {
        await supabase
          .from("mentor_contact_messages")
          .update({ is_read: true })
          .in("id", unreadIds);
      }
    } catch (err) {
      console.error("Error loading thread:", err);
    }
  };

  const handleSelectThread = (thread: MessageThread) => {
    setSelectedThread(thread);
    loadThreadMessages(thread.id);
  };

  const handleSendReply = async () => {
    if (!user || !selectedThread || !replyText.trim()) return;

    setSending(true);
    try {
      const rootMsg = threadMessages[0];
      // Determine sender's profile type based on thread role
      const senderProfileType = selectedThread.myRole;
      const receiverProfileType = selectedThread.otherRole;

      const { error } = await supabase.from("mentor_contact_messages").insert({
        sender_id: user.id,
        mentor_id: rootMsg.mentor_id,
        subject: `Re: ${selectedThread.subject}`,
        message: replyText.trim(),
        reply_to_id: selectedThread.id,
        sender_profile_type: senderProfileType,
        receiver_profile_type: receiverProfileType,
      });

      if (error) throw error;
      setReplyText("");
      loadThreadMessages(selectedThread.id);
      toast.success("Reply sent!");
    } catch (err) {
      console.error("Error sending reply:", err);
      toast.error("Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  const totalUnread = threads.reduce((sum, t) => sum + t.unreadCount, 0);

  // Check if current UI mode mismatches the thread role
  const isModeMismatch = selectedThread && (
    (selectedThread.myRole === 'mentor' && profileType === 'finder') ||
    (selectedThread.myRole === 'finder' && profileType === 'mentor')
  );

  const myName = profile?.full_name || 'You';
  const roleLabel = (role: 'mentor' | 'finder') => role === 'mentor' ? 'Mentor' : 'Finder';

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-32 lg:pt-36">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 mb-6">
            <Mail className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Messages</h1>
            {totalUnread > 0 && (
              <Badge className="bg-destructive text-destructive-foreground">{totalUnread}</Badge>
            )}
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden min-h-[600px] flex">
            {/* Thread List */}
            <div className={cn(
              "w-full md:w-[360px] border-r border-border flex-shrink-0 overflow-y-auto",
              selectedThread ? "hidden md:block" : "block"
            )}>
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : threads.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                  <Inbox className="w-12 h-12 text-muted-foreground/40 mb-3" />
                  <p className="text-muted-foreground font-medium">No messages yet</p>
                  <p className="text-sm text-muted-foreground/70 mt-1">
                    Messages from mentors and finders will appear here.
                  </p>
                </div>
              ) : (
                threads.map((thread) => (
                  <button
                    key={thread.id}
                    onClick={() => handleSelectThread(thread)}
                    className={cn(
                      "w-full text-left p-4 border-b border-border hover:bg-muted/50 transition-colors",
                      selectedThread?.id === thread.id && "bg-muted",
                      thread.unreadCount > 0 && "bg-primary/5"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <ProfileAvatar
                        avatarUrl={thread.otherUser.avatar_url}
                        fullName={thread.otherUser.full_name}
                        size="md"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            role="link"
                            onClick={(e) => { e.stopPropagation(); navigate(getProfileUrl(thread.otherUser.full_name)); }}
                            className={cn("text-sm truncate cursor-pointer hover:underline", thread.unreadCount > 0 ? "font-bold text-foreground" : "font-medium text-foreground")}
                          >
                            {thread.otherUser.full_name}
                          </span>
                          <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                            {format(new Date(thread.lastMessageAt), "MMM d")}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <Badge variant="outline" className="text-[9px] px-1 py-0 h-4 font-normal border-muted-foreground/30">
                            {thread.otherRole === 'mentor' ? 'Mentor' : 'Finder'}
                          </Badge>
                          <p className={cn("text-xs truncate", thread.unreadCount > 0 ? "font-semibold text-foreground" : "text-muted-foreground")}>
                            {thread.subject}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">{thread.lastMessage}</p>
                      </div>
                      {thread.unreadCount > 0 && (
                        <Badge className="bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                          {thread.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>

            {/* Message Detail */}
            <div className={cn(
              "flex-1 flex flex-col",
              !selectedThread ? "hidden md:flex" : "flex"
            )}>
              {!selectedThread ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
                  <MessageCircle className="w-16 h-16 text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground font-medium">Select a conversation</p>
                  <p className="text-sm text-muted-foreground/70 mt-1">
                    Choose a message thread from the left to view the conversation.
                  </p>
                </div>
              ) : (
                <>
                  {/* Thread Header */}
                  <div className="p-4 border-b border-border flex items-center gap-3 bg-muted/30">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="md:hidden h-8 w-8"
                      onClick={() => setSelectedThread(null)}
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <ProfileAvatar
                      avatarUrl={selectedThread.otherUser.avatar_url}
                      fullName={selectedThread.otherUser.full_name}
                      size="md"
                    />
                    <div>
                      <p
                        className="font-semibold text-foreground text-sm cursor-pointer hover:underline"
                        onClick={() => navigate(getProfileUrl(selectedThread.otherUser.full_name))}
                      >
                        {selectedThread.otherUser.full_name}
                      </p>
                      <p className="text-xs text-muted-foreground">{selectedThread.subject}</p>
                    </div>
                  </div>

                  {/* Thread Identity Banner */}
                  <div className="px-4 py-2.5 bg-accent/30 border-b border-border">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 text-xs">
                      <span className="text-foreground">
                        You are replying as <strong>{myName} – {roleLabel(selectedThread.myRole)}</strong>
                      </span>
                      <span className="hidden sm:inline text-muted-foreground">·</span>
                      <span className="text-muted-foreground">
                        This conversation is with <strong>{selectedThread.otherUser.full_name} – {roleLabel(selectedThread.otherRole)}</strong>
                      </span>
                    </div>
                    {isModeMismatch && (
                      <div className="flex items-center gap-1.5 mt-1.5 text-xs text-amber-600 dark:text-amber-400">
                        <Info className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>
                          You are currently in {profileType === 'mentor' ? 'Mentor' : 'Finder'} Mode. This conversation belongs to your {roleLabel(selectedThread.myRole)} profile.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {threadMessages.map((msg) => {
                      const isMe = msg.sender_id === user?.id;
                      return (
                        <div key={msg.id} className={cn("flex gap-3", isMe ? "flex-row-reverse" : "")}>
                          <ProfileAvatar
                            avatarUrl={msg.sender?.avatar_url || null}
                            fullName={msg.sender?.full_name || ""}
                            size="sm"
                            className="flex-shrink-0"
                          />
                          <div className={cn(
                            "max-w-[75%] rounded-2xl px-4 py-2.5",
                            isMe
                              ? "bg-primary text-primary-foreground rounded-tr-md"
                              : "bg-muted text-foreground rounded-tl-md"
                          )}>
                            <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                            <p className={cn(
                              "text-[10px] mt-1",
                              isMe ? "text-primary-foreground/70" : "text-muted-foreground"
                            )}>
                              {format(new Date(msg.created_at), "MMM d, h:mm a")}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Reply Input with Composer Role Label */}
                  <div className="p-4 border-t border-border bg-background">
                    <div className="flex items-center gap-1.5 mb-2 text-[11px] text-muted-foreground">
                      <span>Sending as:</span>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 font-medium">
                        {myName} – {roleLabel(selectedThread.myRole)}
                      </Badge>
                    </div>
                    <div className="flex items-end gap-2">
                      <Textarea
                        placeholder="Type your reply..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        rows={2}
                        className="resize-none flex-1"
                        maxLength={2000}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendReply();
                          }
                        }}
                      />
                      <Button
                        onClick={handleSendReply}
                        disabled={sending || !replyText.trim()}
                        size="icon"
                        className="h-10 w-10 rounded-full bg-primary hover:bg-primary/90"
                      >
                        {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Messages;
