import { useState } from "react";

export const AboutHero = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className="pt-16 md:pt-20 pb-0 bg-background relative overflow-hidden">
      <div className="container mx-auto px-4 max-w-3xl relative z-10 pb-16">
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-primary mb-6 text-center">
          What is Get Myself Help?
        </h1>

        <div className="relative">
          <div className="space-y-3 text-base md:text-lg text-primary">
            <p className="font-semibold">
              A marketplace built to connect people with trusted, local service professionals — quickly and affordably.
            </p>

            <p className="opacity-80">
              Get Myself Help isn't another directory full of ads.
              <br />
              It's a platform designed for <strong>real connections</strong> between people who need help and the pros who deliver it.
            </p>

            <p className={isExpanded ? "opacity-80" : "opacity-35"}>
              We believe finding a reliable painter, plumber, or remodeler shouldn't be a gamble.
            </p>

            {isExpanded && (
              <div className="space-y-3 animate-fade-in">
                <p className="opacity-80">
                  It should be simple. You search for what you need, browse verified professionals
                  with real reviews, and connect directly — no middlemen, no runaround.
                </p>
                <p className="opacity-70">
                  For service professionals, GMH is the easiest way to grow your business.
                  Get listed, get found by customers in your area, and only pay for results —
                  not empty clicks.
                </p>
              </div>
            )}

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="font-semibold text-primary hover:text-accent transition-colors"
            >
              {isExpanded ? "Read less" : "Read more"}
            </button>
          </div>

          {!isExpanded && (
            <div
              className="absolute bottom-8 left-0 right-0 h-16 pointer-events-none"
              style={{
                background: 'linear-gradient(to bottom, transparent 0%, hsl(0 0% 100%) 100%)'
              }}
            />
          )}
        </div>
      </div>
    </section>
  );
};
