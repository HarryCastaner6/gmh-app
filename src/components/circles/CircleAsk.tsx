import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageSquare, ThumbsUp, CheckCircle, Clock, Send, Loader2, Star, User, Paperclip, Image as ImageIcon, FileText, Link as LinkIcon, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { CozyBody, CozyCard, CozyPill } from "./CozyCircleShell";
import { MemberMentionInput } from "./MemberMentionInput";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
 import { AskQuestionForm } from "./ask/AskQuestionForm";
 import { AskQuestionCard } from "./ask/AskQuestionCard";

interface Question {
  id: string;
  user_id: string;
  assigned_to_user_id: string | null;
  answered_by: string | null;
  question_text: string;
  answer_text: string | null;
  status: string;
  is_featured: boolean;
  upvote_count: number;
  created_at: string;
  answered_at: string | null;
  profiles?: {
    full_name: string;
    avatar_url: string | null;
  };
  assigned_profile?: {
    full_name: string;
    avatar_url: string | null;
  };
  answerer_profile?: {
    full_name: string;
    avatar_url: string | null;
  };
}

interface CircleAskProps {
  circleId: string | undefined;
  circleName?: string;
  isMember: boolean;
  isGuide?: boolean;
}

export function CircleAsk({ circleId, circleName, isMember, isGuide = false }: CircleAskProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const questionFileRef = useRef<HTMLInputElement>(null);
  const [questionAttachment, setQuestionAttachment] = useState<File | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const [mentionedUser, setMentionedUser] = useState<{ id: string; name: string } | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [guideName, setGuideName] = useState<string>("Mentor");

  // Fetch guide name for this circle
  useEffect(() => {
    if (!circleId) return;
    const fetchGuide = async () => {
      const { data } = await supabase
        .from("circles")
        .select("guide_id")
        .eq("id", circleId)
        .single();
      if (data?.guide_id) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", data.guide_id)
          .single();
        if (profile?.full_name) setGuideName(profile.full_name);
      }
    };
    fetchGuide();
  }, [circleId]);

  useEffect(() => {
    if (circleId) {
      fetchQuestions();
      markAskNotificationsAsRead();
    }
  }, [circleId]);

  const markAskNotificationsAsRead = async () => {
    if (!user || !circleId) return;
    
    // Mark ask_assigned and ask_answered notifications for this circle as read
    await supabase
      .from("user_notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .in("type", ["ask_assigned", "ask_answered"])
      .eq("is_read", false)
      .filter("data->>circle_id", "eq", circleId);
  };

  const fetchQuestions = async () => {
    if (!circleId) return;

    try {
      const { data, error } = await supabase
        .from("circle_questions")
        .select(`
          id, user_id, assigned_to_user_id, answered_by, question_text, answer_text, status,
          is_featured, upvote_count, created_at, answered_at
        `)
        .eq("circle_id", circleId)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Fetch profiles for askers, assigned users, and answerers
      const questionsWithProfiles = await Promise.all(
        (data || []).map(async (q) => {
          const [askerProfile, assignedProfile, answererProfile] = await Promise.all([
            supabase.from("profiles").select("full_name, avatar_url").eq("id", q.user_id).single(),
            q.assigned_to_user_id 
              ? supabase.from("profiles").select("full_name, avatar_url").eq("id", q.assigned_to_user_id).single()
              : Promise.resolve({ data: null }),
            q.answered_by
              ? supabase.from("profiles").select("full_name, avatar_url").eq("id", q.answered_by).single()
              : Promise.resolve({ data: null }),
          ]);
          
          return { 
            ...q, 
            profiles: askerProfile.data,
            assigned_profile: assignedProfile.data,
            answerer_profile: answererProfile.data,
          };
        })
      );

      setQuestions(questionsWithProfiles);
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const uploadQuestionAttachment = async (file: File): Promise<string | null> => {
    if (!circleId || !user) return null;
    const fileExt = file.name.split(".").pop();
    const fileName = `${user.id}-${Date.now()}.${fileExt}`;
    const isImage = file.type.startsWith("image/");
    const folder = isImage ? "circle-images" : "circle-documents";
    const filePath = `${folder}/${circleId}/${fileName}`;

    const { error } = await supabase.storage.from("documents").upload(filePath, file);
    if (error) throw error;

    const { data: urlData } = supabase.storage.from("documents").getPublicUrl(filePath);
    return urlData.publicUrl;
  };

  const submitQuestion = async () => {
    if (!circleId || !user || !newQuestion.trim()) return;

    setSubmitting(true);
    try {
      let questionText = newQuestion.trim();

      // Upload attachment if present
      if (questionAttachment) {
        const url = await uploadQuestionAttachment(questionAttachment);
        if (url) {
          const isImage = questionAttachment.type.startsWith("image/");
          questionText += isImage
            ? `\n\n📷 [Image](${url})`
            : `\n\n📎 [${questionAttachment.name}](${url})`;
        }
      }

      console.log("Submitting question:", { circleId, userId: user.id, questionText: questionText.slice(0, 50) });

      // Create the question
      const { data: questionData, error } = await supabase
        .from("circle_questions")
        .insert({
          circle_id: circleId,
          user_id: user.id,
          question_text: questionText,
          status: "pending",
          assigned_to_user_id: mentionedUser?.id || null,
        })
        .select()
        .single();

      if (error) {
        console.error("Question insert error:", error);
        throw error;
      }

      console.log("Question submitted successfully:", questionData?.id);

      // If someone was mentioned, create a notification for them
      if (mentionedUser?.id && questionData) {
        await supabase.from("user_notifications").insert({
          user_id: mentionedUser.id,
          type: "ask_assigned",
          title: "You were asked a question",
          message: `You were asked a question in ${circleName || "a Circle"}`,
          data: {
            circle_id: circleId,
            circle_name: circleName,
            question_id: questionData.id,
            asker_name: user.user_metadata?.full_name || "Someone",
            link: `/circles/${circleId}?tab=ask&question=${questionData.id}`,
          },
        });
      }

      toast({ 
        title: "Question Submitted", 
        description: mentionedUser?.id 
          ? `Your question has been sent to ${mentionedUser.name}` 
          : "Your question has been submitted" 
      });
      setNewQuestion("");
      setMentionedUser(null);
      setQuestionAttachment(null);
      fetchQuestions();
    } catch (error: any) {
      console.error("Submit question error:", error);
      toast({ title: "Error submitting question", description: error.message || "Please try again", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (questionId: string) => {
    if (!user) return;
    const question = questions.find(q => q.id === questionId);
    if (!question) return;

    try {
      const { error } = await supabase
        .from("circle_questions")
        .update({ upvote_count: (question.upvote_count || 0) + 1 })
        .eq("id", questionId);

      if (error) throw error;
      setQuestions(questions.map(q =>
        q.id === questionId ? { ...q, upvote_count: (q.upvote_count || 0) + 1 } : q
      ));
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const answerQuestion = async (questionId: string, answer: string) => {
    if (!user) return;
    
    const question = questions.find(q => q.id === questionId);
    if (!question) return;

    try {
      const { error } = await supabase
        .from("circle_questions")
        .update({
          answer_text: answer,
          status: "answered",
          answered_at: new Date().toISOString(),
          answered_by: user.id,
        })
        .eq("id", questionId);

      if (error) throw error;

      // Notify the original asker that their question was answered
      if (question.user_id !== user.id) {
        await supabase.from("user_notifications").insert({
          user_id: question.user_id,
          type: "ask_answered",
          title: "Your question was answered",
          message: `Your question was answered in ${circleName || "a Circle"}`,
          data: {
            circle_id: circleId,
            circle_name: circleName,
            question_id: questionId,
            answerer_name: user.user_metadata?.full_name || "Someone",
            link: `/circles/${circleId}?tab=ask&question=${questionId}`,
          },
        });
      }

      toast({ title: "Answer Posted", description: "Your answer has been published" });
      fetchQuestions();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const toggleFeatured = async (questionId: string, featured: boolean) => {
    if (!isGuide) return;

    try {
      const { error } = await supabase
        .from("circle_questions")
        .update({ is_featured: featured })
        .eq("id", questionId);

      if (error) throw error;
      fetchQuestions();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  // Filter questions based on active tab
  const questionsForMe = questions.filter(q => 
    q.assigned_to_user_id === user?.id && q.status === "pending"
  );
  const answeredByMe = questions.filter(q => 
    q.answered_by === user?.id && q.status === "answered"
  );
  const myQuestionsAnswered = questions.filter(q => 
    q.user_id === user?.id && q.status === "answered"
  );
  const allQuestions = questions;

  // Allow everyone to view questions, but only members can submit
  const canSubmit = isMember && user;

  const sidebarContent = (
    <div className="space-y-4">
      <CozyCard title="About Ask">
        <div className="space-y-2 text-sm text-muted-foreground">
          <p className="flex items-start gap-2">
            <span>@</span>
            <span>Mention someone with @name</span>
          </p>
          <p className="flex items-start gap-2">
            <span>⏳</span>
            <span>They'll be notified to answer</span>
          </p>
          <p className="flex items-start gap-2">
            <span>⭐</span>
            <span>Best questions get featured</span>
          </p>
        </div>
      </CozyCard>

      {questionsForMe.length > 0 && (
        <CozyCard title="Pending for You">
          <p className="text-sm text-amber-600 font-medium">
            {questionsForMe.length} question{questionsForMe.length !== 1 ? "s" : ""} waiting for your answer
          </p>
        </CozyCard>
      )}
    </div>
  );

  return (
    <div className="bg-[#F0F2F5] min-h-[60vh]">
      <div className="container mx-auto max-w-4xl px-4 py-6 space-y-4">
        {/* Ask Composer - Only show to members */}
        {canSubmit && circleId && (
          <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b border-border flex items-center gap-3">
              <span className="px-3 py-1 bg-gmh-slate text-primary-foreground text-xs font-semibold rounded">
                Ask {guideName}
              </span>
              <span className="text-xs text-muted-foreground">
                Send a direct question to {guideName}. Use @name for someone specific.
              </span>
            </div>

            {/* Input area */}
            <div className="space-y-3">
              <div className="p-4">
                <MemberMentionInput
                  circleId={circleId}
                  value={newQuestion}
                  onChange={setNewQuestion}
                  onMention={(id, name) => setMentionedUser(id ? { id, name } : null)}
                  mentionedUser={mentionedUser}
                  placeholder="What would you like to know? Type @ to mention someone..."
                  rows={4}
                  className="border border-border bg-background focus-visible:ring-1 text-sm min-h-[120px]"
                />
              </div>

              {/* Attachment preview */}
              {questionAttachment && (
                <div className="px-4 flex items-center gap-2 text-sm">
                  {questionAttachment.type.startsWith("image/") ? (
                    <ImageIcon className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="truncate text-foreground">{questionAttachment.name}</span>
                  <button onClick={() => setQuestionAttachment(null)} className="text-muted-foreground hover:text-foreground">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="px-4 pb-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <input
                    ref={questionFileRef}
                    type="file"
                    accept="image/*,.pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 10 * 1024 * 1024) {
                          toast({ title: "File too large", description: "Max 10MB", variant: "destructive" });
                          return;
                        }
                        setQuestionAttachment(file);
                      }
                      e.target.value = "";
                    }}
                  />
                  <button
                    onClick={() => questionFileRef.current?.click()}
                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    title="Attach file"
                  >
                    <Paperclip className="h-4 w-4" />
                  </button>
                  <span className="text-xs text-muted-foreground">{newQuestion.length}/500</span>
                </div>
                <Button onClick={submitQuestion} disabled={submitting || !newQuestion.trim()} className="bg-gmh-slate hover:bg-gmh-slate/90 px-6">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit"}</Button>
              </div>
            </div>
          </div>
        )}

        {/* Join prompt for non-members */}
        {!canSubmit && (
          <div className="rounded-2xl border border-border bg-card shadow-sm p-4 text-center">
            <p className="text-sm text-muted-foreground">
              Join this Circle to ask questions and participate in discussions
            </p>
          </div>
        )}

        {/* Tabs for different question views */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start bg-card border border-border rounded-lg p-1">
            <TabsTrigger value="all" className="gap-2 data-[state=active]:bg-gmh-slate data-[state=active]:text-primary-foreground">
              All
            </TabsTrigger>
            {user && (
              <>
                <TabsTrigger value="for-me" className="gap-2 data-[state=active]:bg-gmh-slate data-[state=active]:text-primary-foreground">
                  For Me
                  {questionsForMe.length > 0 && (
                    <Badge variant="destructive" className="h-5 w-5 p-0 justify-center text-xs">
                      {questionsForMe.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="answered-by-me" className="gap-2 data-[state=active]:bg-gmh-slate data-[state=active]:text-primary-foreground">
                  Answered By Me
                </TabsTrigger>
                <TabsTrigger value="my-answers" className="gap-2 data-[state=active]:bg-gmh-slate data-[state=active]:text-primary-foreground">
                  My Answers
                  {myQuestionsAnswered.length > 0 && (
                    <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                      {myQuestionsAnswered.length}
                    </Badge>
                  )}
                </TabsTrigger>
              </>
            )}
          </TabsList>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <TabsContent value="all" className="space-y-3 mt-4">
                {allQuestions.length === 0 ? (
                  <EmptyState message="No questions yet. Be the first to ask!" />
                ) : (
                  allQuestions.map((question) => (
                    <QuestionRow
                      key={question.id}
                      question={question}
                      isGuide={isGuide}
                      canAnswer={question.assigned_to_user_id === user?.id || isGuide}
                      currentUserId={user?.id}
                      onUpvote={() => handleUpvote(question.id)}
                      onAnswer={(answer) => answerQuestion(question.id, answer)}
                      onToggleFeatured={(featured) => toggleFeatured(question.id, featured)}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="for-me" className="space-y-3 mt-4">
                {questionsForMe.length === 0 ? (
                  <EmptyState message="No questions assigned to you." />
                ) : (
                  questionsForMe.map((question) => (
                    <QuestionRow
                      key={question.id}
                      question={question}
                      isGuide={isGuide}
                      canAnswer={true}
                      currentUserId={user?.id}
                      onUpvote={() => handleUpvote(question.id)}
                      onAnswer={(answer) => answerQuestion(question.id, answer)}
                      onToggleFeatured={(featured) => toggleFeatured(question.id, featured)}
                      highlighted
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="answered-by-me" className="space-y-3 mt-4">
                {answeredByMe.length === 0 ? (
                  <EmptyState message="You haven't answered any questions yet." />
                ) : (
                  answeredByMe.map((question) => (
                    <QuestionRow
                      key={question.id}
                      question={question}
                      isGuide={isGuide}
                      canAnswer={false}
                      currentUserId={user?.id}
                      onUpvote={() => handleUpvote(question.id)}
                      onAnswer={(answer) => answerQuestion(question.id, answer)}
                      onToggleFeatured={(featured) => toggleFeatured(question.id, featured)}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="my-answers" className="space-y-3 mt-4">
                {myQuestionsAnswered.length === 0 ? (
                  <EmptyState message="None of your questions have been answered yet." />
                ) : (
                  myQuestionsAnswered.map((question) => (
                    <QuestionRow
                      key={question.id}
                      question={question}
                      isGuide={isGuide}
                      canAnswer={false}
                      currentUserId={user?.id}
                      onUpvote={() => handleUpvote(question.id)}
                      onAnswer={(answer) => answerQuestion(question.id, answer)}
                      onToggleFeatured={(featured) => toggleFeatured(question.id, featured)}
                    />
                  ))
                )}
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <CozyCard>
      <p className="text-center text-muted-foreground">{message}</p>
    </CozyCard>
  );
}

function QuestionRow({
  question,
  isGuide,
  canAnswer,
  currentUserId,
  onUpvote,
  onAnswer,
  onToggleFeatured,
  highlighted = false,
}: {
  question: Question;
  isGuide: boolean;
  canAnswer: boolean;
  currentUserId?: string;
  onUpvote: () => void;
  onAnswer: (answer: string) => void;
  onToggleFeatured: (featured: boolean) => void;
  highlighted?: boolean;
}) {
  const [showAnswerForm, setShowAnswerForm] = useState(false);
  const [answer, setAnswer] = useState("");
  const [attachmentLink, setAttachmentLink] = useState("");
  const answerFileRef = useRef<HTMLInputElement>(null);
  const [answerFile, setAnswerFile] = useState<File | null>(null);

  const isAssignedToMe = question.assigned_to_user_id === currentUserId;
  const isMyQuestion = question.user_id === currentUserId;

  // Render text with clickable links and inline image previews
  const renderRichText = (text: string) => {
    // Split on markdown-style links and URLs
    const urlRegex = /(https?:\/\/[^\s\)]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, i) => {
      if (urlRegex.test(part)) {
        // Reset regex lastIndex
        urlRegex.lastIndex = 0;
        const isImage = /\.(jpg|jpeg|png|gif|webp)(\?|$)/i.test(part);
        if (isImage) {
          return (
            <div key={i} className="my-2">
              <img src={part} alt="Attachment" className="max-w-full max-h-64 rounded-lg object-contain" />
            </div>
          );
        }
        return (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">
            {part}
          </a>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const handleSubmitAnswer = async () => {
    let fullAnswer = answer;
    
    // Upload file if present
    if (answerFile && currentUserId) {
      const fileExt = answerFile.name.split(".").pop();
      const fileName = `${currentUserId}-${Date.now()}.${fileExt}`;
      const isImage = answerFile.type.startsWith("image/");
      const folder = isImage ? "circle-images" : "circle-documents";
      const filePath = `${folder}/answers/${fileName}`;

      const { error } = await supabase.storage.from("documents").upload(filePath, answerFile);
      if (!error) {
        const { data: urlData } = supabase.storage.from("documents").getPublicUrl(filePath);
        if (urlData.publicUrl) {
          fullAnswer += isImage
            ? `\n\n📷 [Image](${urlData.publicUrl})`
            : `\n\n📎 [${answerFile.name}](${urlData.publicUrl})`;
        }
      }
    }

    if (attachmentLink.trim()) {
      fullAnswer += `\n\n📎 Resource: ${attachmentLink.trim()}`;
    }
    
    onAnswer(fullAnswer);
    setShowAnswerForm(false);
    setAnswer("");
    setAttachmentLink("");
    setAnswerFile(null);
  };

  return (
    <div className={`p-4 rounded-2xl ${
      highlighted 
        ? "bg-amber-50 border-2 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800" 
        : question.is_featured 
          ? "bg-amber-50/50 border border-amber-200 dark:bg-amber-950/10 dark:border-amber-800/50" 
          : "bg-muted/50"
    }`}>
      <div className="grid grid-cols-1 lg:grid-cols-[1.8fr_1.1fr] gap-3">
        {/* Question Content */}
        <div>
          <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
            <Avatar className="h-5 w-5">
              <AvatarImage src={question.profiles?.avatar_url || undefined} />
              <AvatarFallback className="text-xs">
                {question.profiles?.full_name?.charAt(0) || "?"}
              </AvatarFallback>
            </Avatar>
            <span className="font-medium text-foreground">
              {question.profiles?.full_name || "Member"}
              {isMyQuestion && <span className="text-primary ml-1">(you)</span>}
            </span>
            {question.assigned_to_user_id && (
              <>
                <span>→</span>
                <span className="font-medium text-amber-600">
                  @{question.assigned_profile?.full_name || "Someone"}
                  {isAssignedToMe && <span className="ml-1">(you)</span>}
                </span>
              </>
            )}
            <span>·</span>
            <span>{formatDistanceToNow(new Date(question.created_at), { addSuffix: true })}</span>
          </div>
          <div className="font-semibold text-foreground mb-1">{renderRichText(question.question_text)}</div>
          <div className="flex flex-wrap gap-2 mt-2">
            {question.status === "answered" && (
              <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                ✓ Answered
              </span>
            )}
            {question.is_featured && (
              <span className="px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                ⭐ Featured
              </span>
            )}
            {isAssignedToMe && question.status === "pending" && (
              <span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary font-medium">
                Waiting for your answer
              </span>
            )}
          </div>
          <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
            <button onClick={onUpvote} className="hover:underline flex items-center gap-1">
              <ThumbsUp className="h-3.5 w-3.5" /> {question.upvote_count || 0}
            </button>
            {isGuide && (
              <button onClick={() => onToggleFeatured(!question.is_featured)} className="hover:underline">
                {question.is_featured ? "Unfeature" : "Feature"}
              </button>
            )}
          </div>
        </div>

        {/* Answer Area */}
        <div>
          {question.answer_text ? (
            <div className="p-3 rounded-xl bg-card border border-dashed border-border">
              <div className="flex items-center gap-2 mb-1">
                {question.answerer_profile && (
                  <Avatar className="h-5 w-5">
                    <AvatarImage src={question.answerer_profile.avatar_url || undefined} />
                    <AvatarFallback className="text-xs bg-amber-100 text-amber-700">
                      {question.answerer_profile.full_name?.charAt(0) || "?"}
                    </AvatarFallback>
                  </Avatar>
                )}
                <p className="text-xs font-medium text-amber-600">
                  {question.answerer_profile?.full_name || "Answer"}
                </p>
              </div>
              <div className="text-sm text-foreground">{renderRichText(question.answer_text)}</div>
              {question.answered_at && (
                <p className="text-xs text-muted-foreground mt-2">
                  {formatDistanceToNow(new Date(question.answered_at), { addSuffix: true })}
                </p>
              )}
            </div>
          ) : canAnswer ? (
            showAnswerForm ? (
              <div className="space-y-2">
                <Textarea
                  placeholder="Write your answer..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={2}
                  className="text-sm"
                />
                <input
                  type="url"
                  placeholder="Attach a link (optional) — e.g. YouTube, Google Drive, PDF..."
                  value={attachmentLink}
                  onChange={(e) => setAttachmentLink(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-md border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                />

                {/* File attachment for answer */}
                <input
                  ref={answerFileRef}
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && file.size <= 10 * 1024 * 1024) setAnswerFile(file);
                    else if (file) { /* too large — ignore silently */ }
                    e.target.value = "";
                  }}
                />
                {answerFile && (
                  <div className="flex items-center gap-2 text-xs text-foreground">
                    <Paperclip className="h-3 w-3 text-muted-foreground" />
                    <span className="truncate">{answerFile.name}</span>
                    <button onClick={() => setAnswerFile(null)} className="text-muted-foreground hover:text-foreground">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}

                <div className="flex gap-2 items-center">
                  <button
                    onClick={() => answerFileRef.current?.click()}
                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    title="Attach file"
                  >
                    <Paperclip className="h-4 w-4" />
                  </button>
                  <Button
                    size="sm"
                    onClick={handleSubmitAnswer}
                    disabled={!answer.trim()}
                  >
                    Post Answer
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setShowAnswerForm(false); setAnswerFile(null); }}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button 
                variant={isAssignedToMe ? "default" : "outline"} 
                size="sm" 
                onClick={() => setShowAnswerForm(true)}
              >
                {isAssignedToMe ? "Answer Now" : "Answer Question"}
              </Button>
            )
          ) : (
            <p className="text-xs text-muted-foreground italic">Awaiting response...</p>
          )}
        </div>
      </div>
    </div>
  );
}
