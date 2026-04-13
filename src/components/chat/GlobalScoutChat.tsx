import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Send, X, MessageCircle, Star, MapPin, ArrowRight, Wrench, Sparkles } from 'lucide-react';
import { getListings, type ServiceListing } from '@/lib/store';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  type: 'user' | 'scout';
  content: string;
  matches?: ServiceListing[];
  timestamp: Date;
}

// Simple keyword matching engine
function findMatches(query: string): ServiceListing[] {
  const q = query.toLowerCase();
  const listings = getListings().filter(l => l.status === 'active');

  // Category keywords mapping
  const categoryMap: Record<string, string[]> = {
    painting: ['paint', 'painter', 'painting', 'walls', 'ceiling', 'stain', 'color', 'interior', 'exterior', 'cabinet'],
    remodeling: ['remodel', 'renovation', 'kitchen', 'bathroom', 'basement', 'addition', 'cabinet', 'countertop', 'tile'],
    plumbing: ['plumb', 'plumber', 'plumbing', 'leak', 'drain', 'pipe', 'water heater', 'faucet', 'toilet', 'sewer', 'clog'],
    electrical: ['electric', 'electrician', 'wiring', 'outlet', 'panel', 'ceiling fan', 'light', 'switch', 'ev charger'],
    landscaping: ['landscape', 'landscaper', 'lawn', 'yard', 'tree', 'garden', 'patio', 'deck', 'irrigation', 'grass', 'mowing'],
    roofing: ['roof', 'roofer', 'shingle', 'gutter', 'leak', 'storm damage', 'skylight'],
    cleaning: ['clean', 'cleaner', 'cleaning', 'maid', 'deep clean', 'move out', 'carpet', 'window wash'],
    hvac: ['hvac', 'ac', 'air conditioning', 'heating', 'furnace', 'duct', 'thermostat', 'cooling', 'ventilation'],
  };

  // Score each listing
  const scored = listings.map(listing => {
    let score = 0;

    // Direct name match
    if (listing.business_name.toLowerCase().includes(q)) score += 10;

    // Category match
    if (listing.category.toLowerCase().includes(q)) score += 8;

    // Description match
    if (listing.description.toLowerCase().includes(q)) score += 3;

    // Location match
    if (listing.location.toLowerCase().includes(q)) score += 5;

    // Keyword-to-category matching
    for (const [category, keywords] of Object.entries(categoryMap)) {
      const matchesKeyword = keywords.some(kw => q.includes(kw));
      if (matchesKeyword && listing.category.toLowerCase() === category) {
        score += 8;
      }
    }

    // Boost verified and high-rated
    if (listing.verified) score += 1;
    if (listing.rating >= 4.8) score += 1;

    return { listing, score };
  });

  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(s => s.listing);
}

function getSmartResponse(query: string, matches: ServiceListing[]): string {
  const q = query.toLowerCase();

  if (matches.length === 0) {
    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      return "Hey there! I'm Scout, your GMH assistant. Tell me what kind of help you need — like \"I need a painter\" or \"my sink is leaking\" — and I'll find the best local pros for you.";
    }
    if (q.includes('how') && (q.includes('work') || q.includes('use'))) {
      return "It's simple! Just tell me what service you need (painting, plumbing, electrical, etc.) and I'll show you top-rated local pros. You can view their profiles, read reviews, and contact them directly — all free during our beta!";
    }
    if (q.includes('price') || q.includes('cost') || q.includes('free')) {
      return "Great news — GMH is completely free during our beta! Browse pros, view profiles, and contact them at no cost. When we launch officially, there'll be a small $2 connection fee for customers, and pros can choose between pay-per-lead ($5) or unlimited monthly ($49).";
    }
    return "I couldn't find an exact match for that, but try describing the service you need — like \"painter\", \"plumber\", \"remodeler\", or \"electrician\" — and I'll find the best pros near you!";
  }

  if (matches.length === 1) {
    return `I found a great match for you! **${matches[0].business_name}** is a top-rated ${matches[0].category.toLowerCase()} pro in ${matches[0].location} with a ${matches[0].rating} star rating. Check out their profile below:`;
  }

  return `I found ${matches.length} great pros that match what you're looking for. Here are my top recommendations:`;
}

export function GlobalScoutChat({ className = '' }: { className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleOpen = () => {
    setIsOpen(true);
    if (messages.length === 0) {
      setMessages([{
        id: 'welcome',
        type: 'scout',
        content: "Hi! I'm **Scout**, your GMH service matching assistant. Tell me what you need help with and I'll find the best local pros for you.\n\nTry something like:\n- \"I need a painter\"\n- \"My kitchen faucet is leaking\"\n- \"Looking for someone to remodel my bathroom\"",
        timestamp: new Date(),
      }]);
    }
  };

  const handleSend = () => {
    const query = input.trim();
    if (!query) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: query,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate a brief "thinking" delay
    setTimeout(() => {
      const matches = findMatches(query);
      const response = getSmartResponse(query, matches);

      const scoutMsg: Message = {
        id: `scout-${Date.now()}`,
        type: 'scout',
        content: response,
        matches: matches.length > 0 ? matches : undefined,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, scoutMsg]);
      setIsTyping(false);
    }, 600 + Math.random() * 800);
  };

  const quickActions = [
    "I need a painter",
    "Find me a plumber",
    "Kitchen remodel",
    "Electrician near me",
  ];

  return (
    <div className={cn("fixed z-50", className)}>
      {/* Floating button */}
      {!isOpen && (
        <button
          onClick={handleOpen}
          className="fixed bottom-5 right-5 w-14 h-14 rounded-full bg-gmh-emerald hover:bg-gmh-emerald-dark text-white shadow-lg hover:shadow-xl transition-all hover:scale-105 flex items-center justify-center"
        >
          <Sparkles className="w-6 h-6" />
        </button>
      )}

      {/* Chat panel */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 w-[380px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[calc(100vh-6rem)] bg-white rounded-2xl shadow-2xl border border-border flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="bg-gmh-slate px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gmh-emerald/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-gmh-emerald" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">Scout AI</h3>
                <p className="text-white/50 text-[10px]">Service matching assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.map((msg) => (
              <div key={msg.id}>
                <div className={cn(
                  "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                  msg.type === 'user'
                    ? "bg-gmh-emerald text-white ml-auto rounded-br-md"
                    : "bg-muted text-foreground rounded-bl-md"
                )}>
                  {/* Render bold text */}
                  {msg.content.split('\n').map((line, i) => (
                    <p key={i} className={i > 0 ? "mt-1.5" : ""}>
                      {line.split(/(\*\*.*?\*\*)/).map((part, j) =>
                        part.startsWith('**') && part.endsWith('**')
                          ? <strong key={j}>{part.slice(2, -2)}</strong>
                          : part
                      )}
                    </p>
                  ))}
                </div>

                {/* Pro match cards */}
                {msg.matches && msg.matches.length > 0 && (
                  <div className="mt-2 space-y-2 max-w-[90%]">
                    {msg.matches.map((pro) => (
                      <button
                        key={pro.id}
                        onClick={() => { navigate(`/circles/${pro.id}`); setIsOpen(false); }}
                        className="w-full bg-white border border-border rounded-xl p-3 text-left hover:shadow-md hover:border-gmh-emerald/50 transition-all group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-foreground text-sm truncate group-hover:text-gmh-emerald transition-colors">
                              {pro.business_name}
                            </h4>
                            <p className="text-xs text-muted-foreground">{pro.category}</p>
                          </div>
                          {pro.verified && (
                            <span className="text-[9px] bg-gmh-sky/10 text-gmh-sky px-1.5 py-0.5 rounded-full font-medium flex-shrink-0">
                              Verified
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                          {pro.rating > 0 && (
                            <span className="flex items-center gap-0.5">
                              <Star className="w-3 h-3 fill-gmh-amber text-gmh-amber" />
                              {pro.rating} ({pro.total_reviews})
                            </span>
                          )}
                          {pro.location && (
                            <span className="flex items-center gap-0.5">
                              <MapPin className="w-3 h-3" />{pro.location}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 mt-2 text-xs text-gmh-emerald font-medium">
                          View Profile <ArrowRight className="w-3 h-3" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="max-w-[60%] bg-muted rounded-2xl rounded-bl-md px-3.5 py-2.5">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick actions (only if few messages) */}
          {messages.length <= 1 && (
            <div className="px-4 pb-2 flex gap-2 flex-wrap">
              {quickActions.map((action) => (
                <button
                  key={action}
                  onClick={() => { setInput(action); setTimeout(() => { setInput(action); handleSendDirect(action); }, 50); }}
                  className="text-xs bg-gmh-emerald/10 text-gmh-emerald px-3 py-1.5 rounded-full hover:bg-gmh-emerald/20 transition-colors font-medium"
                >
                  {action}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-3 pb-3 pt-2 border-t flex-shrink-0">
            <div className="flex items-center gap-2 bg-muted rounded-full px-3 py-1.5">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Describe what you need..."
                className="flex-1 bg-transparent outline-none text-sm"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="w-8 h-8 rounded-full bg-gmh-emerald hover:bg-gmh-emerald-dark text-white flex items-center justify-center transition-colors disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Helper for quick actions
  function handleSendDirect(text: string) {
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const matches = findMatches(text);
      const response = getSmartResponse(text, matches);

      const scoutMsg: Message = {
        id: `scout-${Date.now()}`,
        type: 'scout',
        content: response,
        matches: matches.length > 0 ? matches : undefined,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, scoutMsg]);
      setIsTyping(false);
    }, 600 + Math.random() * 800);
  }
}
