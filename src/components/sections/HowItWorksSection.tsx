import { UserPlus, Sparkles, GraduationCap } from "lucide-react";

export const HowItWorksSection = () => {
  const steps = [
    {
      icon: UserPlus,
      number: "01",
      title: "Create Your Customer Profile",
      description: "It's free and guided",
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      icon: Sparkles,
      number: "02", 
      title: "Let Scout Match You",
      description: "Our AI finds mentors who align with you",
      color: "text-gmh-amber",
      bgColor: "bg-yellow-50"
    },
    {
      icon: GraduationCap,
      number: "03",
      title: "Learn, Connect & Grow",
      description: "Through 1:1 sessions, courses, and tools",
      color: "text-green-600",
      bgColor: "bg-green-50"
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          {/* Headline */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gmh-slate mb-8">
            Personal Growth Made Simple
          </h2>
        </div>

        {/* Three Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <div key={index} className="text-center group">
                {/* Step Number & Icon */}
                <div className="relative mb-6">
                  <div className={`w-20 h-20 mx-auto ${step.bgColor} rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className={`w-10 h-10 ${step.color}`} />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-gmh-slate text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {step.number}
                  </div>
                </div>

                {/* Step Content */}
                <h3 className="text-xl md:text-2xl font-bold text-gmh-slate mb-3">
                  {step.title}
                </h3>
                <p className="text-gmh-slate/70 text-lg leading-relaxed">
                  {step.description}
                </p>

                {/* Connecting Line (except for last item) */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-10 left-1/2 transform translate-x-12 w-24 h-0.5 bg-border"></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Optional Swipe Preview Visual */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-card rounded-2xl p-8 shadow-card hover:shadow-elegant transition-all duration-300 max-w-2xl mx-auto">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="w-16 h-24 bg-gradient-gold rounded-xl flex items-center justify-center shadow-button">
                <div className="text-white text-center">
                  <div className="w-8 h-8 bg-white/20 rounded-full mx-auto mb-2"></div>
                  <div className="text-xs font-medium">Mentor</div>
                </div>
              </div>
              <div className="text-2xl">💫</div>
              <div className="w-16 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-elegant">
                <div className="text-white text-center">
                  <div className="w-8 h-8 bg-white/20 rounded-full mx-auto mb-2"></div>
                  <div className="text-xs font-medium">You</div>
                </div>
              </div>
            </div>
            <p className="text-gmh-slate/70 text-sm">
              Experience intelligent matching through our swipe interface
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};