export const TeamValues = () => {
  return (
    <section className="relative overflow-hidden">
      {/* Wave SVG transition from white to light blue */}
      <div className="w-full bg-background">
        <svg viewBox="0 0 1440 200" fill="none" className="w-full block" preserveAspectRatio="none" style={{ height: '120px' }}>
          <path 
            d="M0 80C240 140 480 180 720 150C960 120 1200 50 1440 90L1440 200L0 200Z" 
            fill="hsl(213 56% 93%)"
          />
          <path 
            d="M0 120C200 160 500 190 720 170C940 150 1200 80 1440 120L1440 200L0 200Z" 
            fill="hsl(220 40% 95%)"
          />
        </svg>
      </div>

      {/* Content on light blue background */}
      <div className="py-16 relative" style={{ background: 'linear-gradient(180deg, hsl(220 40% 95%) 0%, hsl(213 56% 93%) 30%, white 100%)' }}>
        {/* Decorative curved lines */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <svg className="absolute top-0 right-0 w-1/2 h-full opacity-15" viewBox="0 0 400 600" fill="none">
            <path d="M400 0 Q200 300 400 600" stroke="hsl(213 56% 80%)" strokeWidth="1.5" />
            <path d="M450 0 Q250 300 450 600" stroke="hsl(213 56% 80%)" strokeWidth="1" />
          </svg>
          <svg className="absolute top-0 left-0 w-1/3 h-full opacity-10" viewBox="0 0 400 600" fill="none">
            <path d="M0 0 Q200 300 0 600" stroke="hsl(213 56% 80%)" strokeWidth="1.5" />
            <path d="M-50 0 Q150 300 -50 600" stroke="hsl(213 56% 80%)" strokeWidth="1" />
          </svg>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-primary mb-12">
              Who We Are as a Team
            </h2>
            
            {/* Blue gradient pill */}
            <div className="inline-block bg-gradient-to-r from-[hsl(220,60%,45%)] via-[hsl(225,70%,50%)] to-[hsl(210,50%,55%)] rounded-2xl px-8 py-6 shadow-lg">
              <p className="text-primary-foreground text-lg md:text-xl font-medium leading-relaxed">
                Every decision we make is guided by one question:
                <br />
                <span className="font-bold">Does this serve humanity's highest good?</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};