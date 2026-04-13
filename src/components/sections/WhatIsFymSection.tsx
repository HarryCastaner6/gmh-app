import { Check } from "lucide-react";
export const WhatIsFymSection = () => {
  const features = ["AI Matching for aligned mentorship", "Dual Academies (Finder & Mentor)", "Marketplace for content & events", "Public Mentor Pages (no website needed)"];
  return <section className="py-20 bg-gradient-subtle">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          {/* Headline */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gmh-slate mb-8">
            The Marketplace for Mentorship Content: Knowledge Exchange, Services and Products
          </h2>
          
          {/* Body Text */}
          <p className="text-lg md:text-xl text-gmh-slate/80 max-w-4xl mx-auto leading-relaxed mb-12">GMH is a social matching platform, designed for real transformation through mentorship, wisdom-sharing, and purpose-driven connection — supported by ethical AI. Whether you're here to grow or to guide, this is where your journey begins.</p>
        </div>

        {/* Quick Features Grid */}
        <div className="max-w-3xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => <div key={index} className="flex items-center space-x-4 p-4 bg-white rounded-xl shadow-card hover:shadow-elegant transition-all duration-300">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-gmh-amber rounded-full flex items-center justify-center">
                    <Check className="w-5 h-5 text-white font-bold" />
                  </div>
                </div>
                <p className="text-gmh-slate font-medium text-lg">{feature}</p>
              </div>)}
          </div>
        </div>
      </div>
    </section>;
};