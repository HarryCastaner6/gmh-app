import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Brain, 
  Send, 
  Sparkles, 
  User, 
  Lightbulb,
  Target,
  BookOpen,
  Users,
  MessageSquare,
  Star,
  ArrowRight,
  Zap,
  Heart,
  TrendingUp,
  Bot
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  actions?: Array<{
    label: string;
    action: string;
    icon?: typeof ArrowRight;
  }>;
}

interface EnhancedLuminaAIProps {
  className?: string;
  contextMode?: 'general' | 'onboarding' | 'matching' | 'mentorship';
  userProfile?: {
    name?: string;
    goals?: string[];
    industry?: string;
    experience?: string;
  };
}

const contextualPrompts = {
  general: [
    "How does AI matching work?",
    "Tell me about the platform features",
    "What makes FYM different?",
    "How do I get started?"
  ],
  onboarding: [
    "Help me set up my profile",
    "What information should I include?",
    "How do I define my goals?",
    "What are learning modalities?"
  ],
  matching: [
    "Find mentors for product management",
    "I need help with career transition",
    "Show me leadership mentors",
    "Match me based on personality"
  ],
  mentorship: [
    "How to prepare for my first session?",
    "What questions should I ask?",
    "How to track my progress?",
    "Setting mentorship goals"
  ]
};

const smartSuggestions = {
  profile: [
    "Complete your profile for better matches",
    "Add your career goals",
    "Upload a professional photo",
    "Take the personality assessment"
  ],
  matching: [
    "Try our advanced AI matching",
    "Browse mentors by expertise",
    "View compatibility scores",
    "Save interesting profiles"
  ],
  growth: [
    "Set SMART goals",
    "Track your progress",
    "Schedule regular check-ins",
    "Join community discussions"
  ]
};

export const EnhancedLuminaAI = ({ 
  className, 
  contextMode = 'general',
  userProfile
}: EnhancedLuminaAIProps) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1', 
      type: 'ai', 
      content: `Hi ${userProfile?.name || 'there'}! I'm Scout, your AI mentorship guide. I'm here to help you navigate your growth journey and connect with the perfect mentors. What would you like to explore today?`,
      timestamp: new Date(),
      suggestions: contextualPrompts[contextMode]
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [currentContext, setCurrentContext] = useState(contextMode);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateAIResponse = (userMessage: string): Message => {
    // Enhanced AI response logic based on context and user input
    const lowerMessage = userMessage.toLowerCase();
    
    let response = "";
    let suggestions: string[] = [];
    let actions: Message['actions'] = [];

    if (lowerMessage.includes('mentor') || lowerMessage.includes('matching')) {
      response = "I can help you find the perfect mentor! Our AI analyzes your goals, personality, learning style, and preferences to match you with mentors who have the right expertise and compatible communication styles. Would you like me to start the matching process or explain how it works?";
      suggestions = ["Start matching process", "Explain AI matching", "Browse mentor categories", "View success stories"];
      actions = [
        { label: "Find Mentors", action: "start-matching", icon: Target },
        { label: "View Profiles", action: "browse-mentors", icon: Users }
      ];
    } else if (lowerMessage.includes('goal') || lowerMessage.includes('career')) {
      response = "Setting clear goals is crucial for effective mentorship! I can help you define SMART goals, identify skill gaps, and create a personalized learning path. What specific career outcomes are you hoping to achieve?";
      suggestions = ["Help with goal setting", "Career transition advice", "Skill development plan", "Industry insights"];
      actions = [
        { label: "Goal Planning", action: "goal-planning", icon: Target },
        { label: "Career Path", action: "career-path", icon: TrendingUp }
      ];
    } else if (lowerMessage.includes('profile') || lowerMessage.includes('setup')) {
      response = "A complete profile helps me find better mentor matches for you! I recommend adding your career goals, industry experience, preferred learning style, and what you hope to gain from mentorship. Would you like me to guide you through the profile setup?";
      suggestions = smartSuggestions.profile;
      actions = [
        { label: "Complete Profile", action: "profile-setup", icon: User },
        { label: "Take Assessment", action: "assessment", icon: Brain }
      ];
    } else if (lowerMessage.includes('platform') || lowerMessage.includes('features')) {
      response = "GetMyselfHelp is an AI-powered platform that creates meaningful mentor-mentee connections! Key features include intelligent matching, video sessions, progress tracking, community forums, and personalized learning paths. What specific feature interests you most?";
      suggestions = ["AI matching details", "Session scheduling", "Progress tracking", "Community features"];
    } else {
      response = "I'm here to help with anything related to mentorship and your growth journey! I can assist with finding mentors, setting goals, preparing for sessions, or explaining platform features. What would you like to explore?";
      suggestions = contextualPrompts[currentContext];
    }

    return {
      id: Date.now().toString(),
      type: 'ai',
      content: response,
      timestamp: new Date(),
      suggestions,
      actions
    };
  };

  const handleSendMessage = (message: string) => {
    if (!message.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    // Simulate AI thinking time
    setTimeout(() => {
      const aiResponse = generateAIResponse(message);
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const handleActionClick = (action: string) => {
    // Handle specific actions
    console.log('Action clicked:', action);
    // This would integrate with your app's routing/navigation
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
    }
  };

  return (
    <Card className={cn("flex flex-col h-[600px] shadow-elegant", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-semibold text-foreground">Scout AI</span>
            <div className="flex items-center gap-2 mt-1">
              <Badge className="text-xs bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                <Sparkles className="w-3 h-3 mr-1" />
                Enhanced AI
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {currentContext.charAt(0).toUpperCase() + currentContext.slice(1)} Mode
              </Badge>
            </div>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages Area */}
        <ScrollArea className="flex-1 px-4">
          <div className="space-y-4 pb-4">
            {messages.map((message) => (
              <div key={message.id} className={cn("flex", message.type === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={cn(
                  "max-w-[80%] rounded-lg p-3",
                  message.type === 'user' 
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' 
                    : 'bg-muted text-foreground'
                )}>
                  <div className="flex items-start gap-2">
                    {message.type === 'ai' && (
                      <Bot className="w-4 h-4 mt-0.5 text-purple-600 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed">{message.content}</p>
                      
                      {/* AI Actions */}
                      {message.actions && message.actions.length > 0 && (
                        <div className="flex gap-2 mt-3">
                          {message.actions.map((action, idx) => (
                            <Button
                              key={idx}
                              size="sm"
                              variant="outline"
                              onClick={() => handleActionClick(action.action)}
                              className="text-xs"
                            >
                              {action.icon && <action.icon className="w-3 h-3 mr-1" />}
                              {action.label}
                            </Button>
                          ))}
                        </div>
                      )}
                      
                      {/* Quick Suggestions */}
                      {message.suggestions && message.suggestions.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs text-muted-foreground mb-2">Quick suggestions:</p>
                          <div className="flex flex-wrap gap-1">
                            {message.suggestions.map((suggestion, idx) => (
                              <Button
                                key={idx}
                                variant="ghost"
                                size="sm"
                                onClick={() => handleSuggestionClick(suggestion)}
                                className="text-xs h-7 px-2 bg-background/50 hover:bg-background"
                              >
                                {suggestion}
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg p-3 max-w-[80%]">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-purple-600" />
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        <Separator />

        {/* Smart Suggestions */}
        <div className="p-4 border-t bg-muted/30">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium text-foreground">Smart Suggestions</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {smartSuggestions[currentContext === 'general' ? 'profile' : 'matching'].slice(0, 3).map((suggestion, idx) => (
              <Button
                key={idx}
                variant="ghost"
                size="sm"
                onClick={() => handleSuggestionClick(suggestion)}
                className="text-xs h-7 px-2 bg-background/50 hover:bg-background"
              >
                <Star className="w-3 h-3 mr-1" />
                {suggestion}
              </Button>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about mentorship..."
              className="flex-1"
            />
            <Button 
              onClick={() => handleSendMessage(inputValue)}
              disabled={!inputValue.trim() || isTyping}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            Enhanced with contextual understanding and smart suggestions
          </p>
        </div>
      </CardContent>
    </Card>
  );
};