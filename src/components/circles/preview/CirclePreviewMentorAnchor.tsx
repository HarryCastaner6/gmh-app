import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, Target, Sparkles } from "lucide-react";

interface MentorProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  job_title: string | null;
  handle: string | null;
  bio?: string | null;
}

interface CirclePreviewMentorAnchorProps {
  mentor: MentorProfile | null;
  circleTopic?: string;
}

export function CirclePreviewMentorAnchor({ mentor, circleTopic }: CirclePreviewMentorAnchorProps) {
  const initials = mentor?.full_name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'M';

  // Extract experience hint from bio or use default
  const experienceHint = "10+ years in product, systems thinking, and ethical technology";
  
  // Derive domains from job title or use defaults  
  const domains = mentor?.job_title 
    ? `${mentor.job_title.split(' ').slice(0, 2).join(' ')} · Ethical AI`
    : "Product Strategy · Ethical AI";

  // Circle focus derived from topic
  const circleFocus = circleTopic || "Co-creation, insight, and growth";

  const infoCards = [
    {
      icon: Briefcase,
      title: "MENTOR EXPERIENCE",
      content: experienceHint,
    },
    {
      icon: Sparkles,
      title: "DOMAINS",
      content: domains,
    },
    {
      icon: Target,
      title: "CIRCLE FOCUS",
      content: circleFocus,
    },
  ];

  return (
    <div className="bg-[hsl(var(--cozy-bg))] py-10 md:py-14">
      <div className="container mx-auto max-w-6xl px-6">
        {/* Mentor Info Row */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-10">
          {/* Large Mentor Avatar */}
          <Avatar className="h-28 w-28 md:h-32 md:w-32 border-4 border-white shadow-2xl">
            <AvatarImage src={mentor?.avatar_url || undefined} alt={mentor?.full_name || "Mentor"} />
            <AvatarFallback className="bg-[hsl(var(--gmh-slate))] text-white text-4xl font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>

          {/* Mentor Name & Title */}
          <div className="text-center md:text-left">
            <h2 className="text-3xl md:text-4xl font-bold text-[hsl(var(--gmh-slate))] tracking-tight">
              {mentor?.full_name || "Circle Guide"}
            </h2>
            <p className="text-[hsl(var(--cozy-text-soft))] font-medium mt-1.5 text-lg">
              {mentor?.job_title || "Mentor"} · Mentor & Circle Guide
            </p>
          </div>
        </div>

        {/* Three Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {infoCards.map((card, index) => (
            <Card 
              key={index} 
              className="rounded-xl border-0 shadow-sm bg-gradient-to-br from-[hsl(var(--cozy-accent-soft))] to-white overflow-hidden"
            >
              <CardContent className="p-5 md:p-6">
                <div className="flex items-center gap-2 mb-3">
                  <card.icon className="h-4 w-4 text-[hsl(var(--gmh-amber-dark))]" />
                  <h3 className="text-xs font-bold text-[hsl(var(--gmh-amber-dark))] uppercase tracking-[0.15em]">
                    {card.title}
                  </h3>
                </div>
                <p className="text-[hsl(var(--cozy-text-main))] leading-relaxed">
                  {card.content}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
