export const HomeV2PathToProgress = () => {
  return (
    <section className="py-16 md:py-24 bg-muted/20 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/3 h-1/2 bg-gradient-to-bl from-gmh-amber/5 to-transparent pointer-events-none" />
      
      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        {/* Section Header */}
        <header className="text-center mb-12">
          <p className="text-gmh-amber font-medium text-xs uppercase tracking-[0.2em] mb-4">
            Your Journey
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gmh-slate mb-4 tracking-tight leading-[1.15]">
            Your Path to Progress <span className="text-gmh-amber">in Three Steps</span>
          </h2>
          <p className="text-lg text-gmh-slate/60 max-w-2xl mx-auto">
            Not a feed, marketplace, or place to perform. An ecosystem designed for meaningful progress, aligned connection, and growth that feels human.
          </p>
        </header>

        {/* Three Steps - Compact Cards */}
        <div className="grid md:grid-cols-3 gap-5 mb-12">
          {/* Step 01 */}
          <article className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 border border-gmh-slate/5 hover:border-gmh-amber/20">
            <span className="text-4xl md:text-5xl font-bold text-gmh-amber/20 group-hover:text-gmh-amber/35 transition-colors leading-none block mb-4">
              01
            </span>
            <h3 className="text-lg md:text-xl font-bold text-gmh-slate mb-3 tracking-tight">
              Find your people, naturally
            </h3>
            <p className="text-gmh-slate/60 text-sm leading-relaxed">
              Discover each other based on <span className="text-gmh-slate font-medium">values, direction, and intent</span> — not popularity or algorithms. Enter spaces that are curated, safe, and purpose-led.
            </p>
          </article>

          {/* Step 02 */}
          <article className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 border border-gmh-slate/5 hover:border-gmh-amber/20">
            <span className="text-4xl md:text-5xl font-bold text-gmh-amber/20 group-hover:text-gmh-amber/35 transition-colors leading-none block mb-4">
              02
            </span>
            <h3 className="text-lg md:text-xl font-bold text-gmh-slate mb-3 tracking-tight">
              Grow inside intentional Circles
            </h3>
            <p className="text-gmh-slate/60 text-sm leading-relaxed">
              Growth happens inside <span className="text-gmh-slate font-medium">clear, supportive containers</span>. Circles replace feeds with spaces where trust forms and progress is real.
            </p>
          </article>

          {/* Step 03 */}
          <article className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 border border-gmh-slate/5 hover:border-gmh-amber/20">
            <span className="text-4xl md:text-5xl font-bold text-gmh-amber/20 group-hover:text-gmh-amber/35 transition-colors leading-none block mb-4">
              03
            </span>
            <h3 className="text-lg md:text-xl font-bold text-gmh-slate mb-3 tracking-tight">
              Move forward your way
            </h3>
            <p className="text-gmh-slate/60 text-sm leading-relaxed">
              <span className="text-gmh-slate font-medium">Mentors:</span> Be discovered without performing. <span className="text-gmh-slate font-medium">Finders:</span> Connect with guidance that resonates with your path.
            </p>
          </article>
        </div>

        {/* Closing Promise */}
        <footer className="text-center bg-white rounded-2xl p-8 md:p-10 shadow-sm border border-gmh-slate/5 max-w-2xl mx-auto">
          <p className="text-gmh-amber text-xs font-semibold uppercase tracking-wider mb-4">The Shared Promise</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-gmh-slate/40 text-sm mb-5">
            <span>No cold algorithms</span>
            <span className="text-gmh-amber/40">·</span>
            <span>No meaningless scrolling</span>
            <span className="text-gmh-amber/40">·</span>
            <span>No pressure to perform</span>
          </div>
          <p className="text-xl md:text-2xl text-gmh-slate font-light">
            Just aligned people, intentional Circles, and progress that feels <span className="text-gmh-amber font-medium">natural</span>.
          </p>
        </footer>
      </div>
    </section>
  );
};
