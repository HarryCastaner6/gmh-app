import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle, BookOpen, Eye, Video, CheckCircle, Heart, Users, Compass, Shield } from "lucide-react";

interface CirclePreviewContentBlocksProps {
  welcomeMessage?: string | null;
  mentorName?: string | null;
}

export function CirclePreviewContentBlocks({ welcomeMessage, mentorName }: CirclePreviewContentBlocksProps) {
  const outcomes = [
    "Feel less alone with your questions",
    "Regain clarity and direction in a noisy world",
    "Discover the next aligned step without overwhelm",
    "Build momentum through steady, human pacing",
  ];

  const features = [
    { icon: MessageCircle, title: "Guided prompts", description: "Thoughtful questions to spark reflection" },
    { icon: BookOpen, title: "Curated threads", description: "Meaningful discussions, not noise" },
    { icon: Eye, title: "Early previews", description: "First access to new resources" },
    { icon: Video, title: "Live touchpoints", description: "Occasional real-time gatherings" },
  ];

  const whoThisIsFor = [
    "Finders who want clarity more than motivation",
    "People who value ethics, privacy, and real conversation",
    "Builders and thinkers who prefer calm over chaos",
  ];

  const standards = [
    "Respectful, human communication",
    "No selling, spamming, or extraction behavior",
    "Clear boundaries around advice and responsibility",
    "No pressure to participate beyond personal comfort",
  ];

  const defaultMentorMessage = "You do not need to have everything figured out to be here. This Circle exists so you can explore and grow at a pace that respects your life and your nervous system.";

  return (
    <div className="space-y-6">
      {/* Block 1: Outcomes */}
      <Card className="rounded-2xl border-0 shadow-lg overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-[hsl(var(--gmh-amber))] to-[hsl(var(--gmh-amber-light))]" />
        <CardContent className="p-6 md:p-8">
          <h3 className="text-sm font-bold text-[hsl(var(--gmh-amber-dark))] uppercase tracking-[0.15em] mb-5">
            Outcomes
          </h3>
          <ul className="space-y-3">
            {outcomes.map((outcome, index) => (
              <li key={index} className="flex items-start gap-3 text-[hsl(var(--cozy-text-main))]">
                <CheckCircle className="h-5 w-5 text-[hsl(var(--gmh-amber))] mt-0.5 flex-shrink-0" />
                <span className="leading-relaxed">{outcome}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Block 2: What's Included - Feature Grid */}
      <Card className="rounded-2xl border-0 shadow-lg overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-[hsl(var(--gmh-slate))] to-[hsl(237,89%,31%)]" />
        <CardContent className="p-6 md:p-8">
          <h3 className="text-sm font-bold text-[hsl(var(--gmh-amber-dark))] uppercase tracking-[0.15em] mb-5">
            What's Included
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="p-4 rounded-xl bg-[hsl(var(--cozy-bg))] border border-[hsl(var(--cozy-border-soft))]"
              >
                <feature.icon className="h-6 w-6 text-[hsl(var(--gmh-slate))] mb-2" />
                <h4 className="font-semibold text-[hsl(var(--cozy-text-main))] text-sm">{feature.title}</h4>
                <p className="text-xs text-[hsl(var(--cozy-text-soft))] mt-0.5">{feature.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Block 3: Who This Is For */}
      <Card className="rounded-2xl border-0 shadow-lg overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-[hsl(var(--border))] to-white" />
        <CardContent className="p-6 md:p-8">
          <h3 className="text-sm font-bold text-[hsl(var(--gmh-amber-dark))] uppercase tracking-[0.15em] mb-5">
            Who This Is For
          </h3>
          <ul className="space-y-3">
            {whoThisIsFor.map((item, index) => (
              <li key={index} className="flex items-start gap-3 text-[hsl(var(--cozy-text-main))]">
                <Heart className="h-5 w-5 text-[hsl(var(--gmh-amber))] mt-0.5 flex-shrink-0" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Block 4: Code of Conduct */}
      <Card className="rounded-2xl border-0 shadow-lg overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-emerald-400 to-emerald-500" />
        <CardContent className="p-6 md:p-8">
          <h3 className="text-sm font-bold text-[hsl(var(--gmh-amber-dark))] uppercase tracking-[0.15em] mb-5">
            Code of Conduct
          </h3>
          <ul className="space-y-3">
            {standards.map((standard, index) => (
              <li key={index} className="flex items-start gap-3 text-[hsl(var(--cozy-text-main))]">
                <Shield className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                <span className="leading-relaxed">{standard}</span>
              </li>
            ))}
          </ul>
          <a 
            href="/ethics-charter" 
            className="inline-block mt-4 text-sm text-[hsl(var(--gmh-slate))] underline underline-offset-2 hover:text-[hsl(var(--gmh-amber))] transition-colors"
          >
            View Ethics and Safety Charter
          </a>
        </CardContent>
      </Card>

      {/* Block 5: Mentor Message */}
      <Card className="rounded-2xl border-0 shadow-lg overflow-hidden bg-gradient-to-br from-[hsl(var(--cozy-accent-soft))] to-white">
        <CardContent className="p-6 md:p-8">
          <h3 className="text-sm font-bold text-[hsl(var(--gmh-amber-dark))] uppercase tracking-[0.15em] mb-5">
            Mentor Message
          </h3>
          <blockquote className="text-[hsl(var(--cozy-text-main))] italic leading-relaxed text-lg">
            "{welcomeMessage || defaultMentorMessage}"
          </blockquote>
          {mentorName && (
            <p className="mt-4 text-sm font-semibold text-[hsl(var(--gmh-slate))]">
              — {mentorName}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
