import { PlusCircle, Share2, MessageSquare, Sparkles } from "lucide-react";

export const CirclesHowItWorksSection = () => {
  const steps = [
    {
      icon: PlusCircle,
      number: "1",
      title: "Create your circle",
      description: "Name your circle, choose who it's for, and set your price (or keep it free).",
      color: "text-gmh-amber",
      bgColor: "bg-gmh-amber/10",
      borderColor: "border-gmh-amber/20"
    },
    {
      icon: Share2,
      number: "2", 
      title: "Invite people",
      description: "Share your invite link with your audience, clients, or community on social, email, or DMs.",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-100"
    },
    {
      icon: MessageSquare,
      number: "3",
      title: "Start mentoring in minutes",
      description: "Use Conversation (chat) and Forum (threads) to answer questions and share resources – no full course required.",
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-100"
    },
    {
      icon: Sparkles,
      number: "4",
      title: "Let AI help",
      description: "Scout resurfaces past answers and suggests relevant mentors as your circle grows.",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-100"
    }
  ];

  return (
    <section id="how-circles-work" className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gmh-slate mb-4">
            How Circles Work
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            From idea to monetization in 4 simple steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <div 
                key={index} 
                className={`relative bg-white rounded-2xl p-6 border-2 ${step.borderColor} hover:shadow-lg transition-all duration-300 group`}
              >
                {/* Step Number */}
                <div className="absolute -top-3 -left-3 w-8 h-8 bg-gmh-slate text-white rounded-full flex items-center justify-center text-sm font-bold shadow-md">
                  {step.number}
                </div>

                {/* Icon */}
                <div className={`w-14 h-14 ${step.bgColor} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <IconComponent className={`w-7 h-7 ${step.color}`} />
                </div>

                {/* Content */}
                <h3 className="text-lg font-bold text-gmh-slate mb-2">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>

                {/* Connector Line (desktop only) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 w-8 border-t-2 border-dashed border-slate-200"></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Video Embed Placeholder */}
        <div className="mt-12 md:mt-16 max-w-3xl mx-auto">
          <div className="bg-slate-100 rounded-2xl aspect-video flex items-center justify-center border-2 border-dashed border-slate-200">
            <div className="text-center p-8">
              <div className="w-16 h-16 bg-gmh-slate/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gmh-slate" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </div>
              <p className="text-muted-foreground font-medium">
                Teaser video: Create → Monetize → Chat
              </p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Coming soon
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
