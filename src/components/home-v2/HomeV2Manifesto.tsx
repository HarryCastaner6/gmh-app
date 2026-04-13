export const HomeV2Manifesto = () => {
  return (
    <section className="pt-8 md:pt-12 pb-16 md:pb-24 bg-gradient-to-b from-background to-muted/20 relative overflow-hidden">
      <div className="absolute top-1/4 left-0 w-64 h-64 bg-gmh-amber/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        
        {/* Our Why - Compact Header */}
        <header className="text-center mb-12">
          <p className="text-gmh-amber font-medium text-xs uppercase tracking-[0.2em] mb-4">
            Our Why
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gmh-slate mb-5 tracking-tight">
            Why We're Here
          </h2>
          <p className="text-xl md:text-2xl text-gmh-slate/60 leading-relaxed mb-3 font-light max-w-2xl mx-auto">
            Get Myself Help is not just another network. It is a <span className="text-gmh-amber font-semibold">remembering</span>.
          </p>
          <p className="text-gmh-slate/50 max-w-xl mx-auto">
            A remembering that the right guidance comes through resonance — not noise, popularity, or performance.
          </p>
        </header>

        {/* Philosophy + Mission - Side by Side */}
        <div className="grid md:grid-cols-2 gap-5 mb-10">
          {/* Philosophy */}
          <div className="bg-gradient-to-br from-muted to-muted/50 rounded-2xl p-6 md:p-8 border border-gmh-amber/15">
            <p className="text-gmh-amber font-medium text-xs uppercase tracking-wider mb-4">Our Philosophy</p>
            <p className="text-xl md:text-2xl text-gmh-slate mb-4 font-light">
              Growth is not transactional. <span className="font-medium">It's relational.</span>
            </p>
            <p className="text-gmh-slate/50 leading-relaxed mb-4">
              It unfolds through trust, reflection, belonging, and right timing.
            </p>
            <p className="text-gmh-slate font-medium">
              This is why we're building a better <span className="text-gmh-amber">Cozy Web</span>.
            </p>
          </div>

          {/* Mission */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-gmh-slate/5 shadow-sm">
            <p className="text-gmh-amber font-medium text-xs uppercase tracking-wider mb-4">Our Mission</p>
            <p className="text-xl md:text-2xl text-gmh-slate mb-4 font-light">
              To create a <span className="font-medium">living ecosystem</span> for mentorship.
            </p>
            <p className="text-gmh-slate/50 leading-relaxed">
              One that helps people find the right guidance at the right moment — and grow in a way that feels true to who they are becoming.
            </p>
          </div>
        </div>

        {/* Our Promise - Full Width */}
        <footer className="bg-white rounded-2xl p-8 md:p-10 border border-gmh-slate/5 shadow-sm text-center">
          <p className="text-gmh-amber font-medium text-xs uppercase tracking-wider mb-6">Our Promise as a Team</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-gmh-slate/60 mb-6">
            <span>Technology that serves human consciousness</span>
            <span className="text-gmh-amber/40 hidden md:inline">·</span>
            <span>Ethics over exploitation</span>
            <span className="text-gmh-amber/40 hidden md:inline">·</span>
            <span>Belonging over performance</span>
          </div>
          <p className="text-lg md:text-xl text-gmh-slate leading-relaxed mb-6 max-w-2xl mx-auto">
            Get Myself Help exists to support your <span className="font-bold text-gmh-amber">"I AM"</span> — evolving around your journey, never shaping you into something you're not.
          </p>
          <p className="text-xl md:text-2xl font-light text-gmh-slate italic">
            "When guidance is aligned, growth unfolds naturally — <span className="font-medium not-italic">and feels like home.</span>"
          </p>
        </footer>
      </div>
    </section>
  );
};
