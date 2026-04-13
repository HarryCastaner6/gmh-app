import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Sparkles, CheckCircle2, Loader2, Wand2, ChevronDown, ChevronUp } from 'lucide-react';
import { ScoutIcon } from '@/components/ui/scout-icon';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ScoutMentorProfileBuilderProps {
  userName: string;
  userId: string;
  currentProfile?: any;
  verificationData?: any;
  onProfileGenerated: (data: {
    bio?: string;
    job_title?: string;
    company?: string;
    intention_statement?: string;
    why_mentor?: string;
    expertise_areas?: string[];
    mentorship_approach?: string;
  }) => void;
  onClose: () => void;
}

export function ScoutMentorProfileBuilder({
  userName,
  userId,
  currentProfile,
  verificationData,
  onProfileGenerated,
  onClose,
}: ScoutMentorProfileBuilderProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showFilledFields, setShowFilledFields] = useState(false);
  const [extractedData, setExtractedData] = useState<Record<string, string | string[]>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Add welcome message on mount
  useEffect(() => {
    if (messages.length === 0) {
      const existingBio = verificationData?.bio || currentProfile?.bio || '';
      const existingJobTitle = verificationData?.job_title || currentProfile?.job_title || '';
      
      let welcomeContent = `Hi ${userName}! 👋 I'm Scout, your AI assistant. I'm here to help enhance your mentor profile and make it stand out.`;
      
      if (existingBio || existingJobTitle) {
        welcomeContent += `\n\nI see you already have some profile information. Tell me more about your mentoring journey – what unique experiences or insights do you bring? What transformations have you helped others achieve?`;
      } else {
        welcomeContent += `\n\nLet's make your profile compelling! Tell me about your professional journey – what do you do, what are you passionate about, and what kind of mentees would you love to help?`;
      }

      const welcomeMessage: Message = {
        id: 'welcome',
        type: 'assistant',
        content: welcomeContent,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
      setTimeout(() => inputRef.current?.focus(), 500);
    }
  }, [userName, verificationData, currentProfile]);

  const getFilledFields = () => {
    const fields: { label: string; value: string }[] = [];
    if (extractedData.bio) fields.push({ label: 'Bio', value: String(extractedData.bio).substring(0, 50) + '...' });
    if (extractedData.job_title) fields.push({ label: 'Title', value: String(extractedData.job_title) });
    if (extractedData.company) fields.push({ label: 'Company', value: String(extractedData.company) });
    if (extractedData.intention_statement) fields.push({ label: 'Intention', value: String(extractedData.intention_statement).substring(0, 40) + '...' });
    if (extractedData.why_mentor) fields.push({ label: 'Why Mentor', value: String(extractedData.why_mentor).substring(0, 40) + '...' });
    if (Array.isArray(extractedData.expertise_areas) && extractedData.expertise_areas.length > 0) {
      fields.push({ label: 'Expertise', value: extractedData.expertise_areas.slice(0, 3).join(', ') });
    }
    if (extractedData.mentorship_approach) fields.push({ label: 'Approach', value: String(extractedData.mentorship_approach).substring(0, 40) + '...' });
    return fields;
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isTyping) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const { data, error } = await supabase.functions.invoke('mentor-profile-builder', {
        body: {
          userMessage: inputMessage.trim(),
          conversation: messages.map(m => ({ type: m.type, content: m.content })),
          currentProfile: {
            ...currentProfile,
            ...verificationData,
          },
          userId: user?.id
        }
      });

      if (error) throw error;

      // Apply extracted data
      if (data.extractedData && Object.keys(data.extractedData).length > 0) {
        setExtractedData(prev => ({ ...prev, ...data.extractedData }));
      }

      // Update progress
      if (typeof data.progress === 'number') {
        setProgress(data.progress);
      }

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        type: 'assistant',
        content: data.message,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error in mentor profile builder:', error);
      toast.error("Having trouble processing that. Let's try again!");
      
      const fallbackMessage: Message = {
        id: `assistant-${Date.now()}`,
        type: 'assistant',
        content: "I had a small hiccup! Could you tell me more about your expertise and what kind of impact you want to make as a mentor?",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, fallbackMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleApplyChanges = () => {
    if (Object.keys(extractedData).length > 0) {
      onProfileGenerated({
        bio: extractedData.bio as string,
        job_title: extractedData.job_title as string,
        company: extractedData.company as string,
        intention_statement: extractedData.intention_statement as string,
        why_mentor: extractedData.why_mentor as string,
        expertise_areas: extractedData.expertise_areas as string[],
        mentorship_approach: extractedData.mentorship_approach as string,
      });
      toast.success('Profile updated with AI-generated content!');
      onClose();
    }
  };

  const quickPrompts = [
    "I specialize in leadership coaching",
    "I've mentored 50+ professionals",
    "I help with career transitions",
    "I focus on entrepreneurship"
  ];

  const filledFields = getFilledFields();

  return (
    <div className="flex flex-col h-full max-h-[80vh]">
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-primary/10 via-gmh-amber/10 to-primary/10 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <ScoutIcon size="md" animated={true} />
            <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-gmh-amber animate-pulse" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              Business Profile Builder
              <Badge variant="secondary" className="text-xs bg-gmh-amber/20 text-gmh-amber border-gmh-amber/30">
                <Wand2 className="w-3 h-3 mr-1" />
                AI-Powered
              </Badge>
            </h3>
            <p className="text-xs text-muted-foreground">Enhance your mentor profile through conversation</p>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Profile Enhancement Progress</span>
            <span className="font-medium text-foreground">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Filled Fields Summary */}
      {filledFields.length > 0 && (
        <div className="px-4 py-2 bg-muted/30 border-b border-border flex-shrink-0">
          <button
            onClick={() => setShowFilledFields(!showFilledFields)}
            className="flex items-center justify-between w-full text-sm"
          >
            <span className="flex items-center gap-2 text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              {filledFields.length} enhancement{filledFields.length !== 1 ? 's' : ''} ready
            </span>
            {showFilledFields ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {showFilledFields && (
            <div className="mt-2 flex flex-wrap gap-2">
              {filledFields.map((field, i) => (
                <Badge key={i} variant="outline" className="text-xs bg-background">
                  <span className="font-medium text-foreground">{field.label}:</span>
                  <span className="ml-1 text-muted-foreground truncate max-w-[150px]">{field.value}</span>
                </Badge>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Messages Area */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex",
                message.type === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              <div
                className={cn(
                  "max-w-[85%] p-3 rounded-2xl shadow-sm",
                  message.type === 'user'
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-muted text-foreground rounded-bl-md"
                )}
              >
                {message.type === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2">
                    <ScoutIcon size="sm" />
                    <span className="text-xs font-medium text-muted-foreground">Scout</span>
                  </div>
                )}
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-muted p-3 rounded-2xl rounded-bl-md">
                <div className="flex items-center gap-2">
                  <ScoutIcon size="sm" />
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" />
                    <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:0.1s]" />
                    <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:0.2s]" />
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Quick Prompts */}
      {messages.length <= 2 && (
        <div className="px-4 py-2 border-t border-border bg-muted/20 flex-shrink-0">
          <p className="text-xs text-muted-foreground mb-2">Quick start:</p>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt, i) => (
              <Badge
                key={i}
                variant="outline"
                className="cursor-pointer hover:bg-primary/10 transition-colors text-xs"
                onClick={() => {
                  setInputMessage(prompt);
                  inputRef.current?.focus();
                }}
              >
                {prompt}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 border-t border-border bg-background flex-shrink-0">
        {filledFields.length > 0 && (
          <div className="mb-3">
            <Button
              onClick={handleApplyChanges}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Apply {filledFields.length} Enhancement{filledFields.length !== 1 ? 's' : ''} to Profile
            </Button>
          </div>
        )}
        
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Tell me about your mentoring expertise..."
            className="flex-1"
            disabled={isTyping}
          />
          <Button
            onClick={sendMessage}
            disabled={!inputMessage.trim() || isTyping}
            size="icon"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Press Enter to send • I'll help enhance your mentor profile
        </p>
      </div>
    </div>
  );
}
