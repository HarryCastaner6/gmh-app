export function CirclePreviewWaveTransition() {
  return (
    <div className="relative -mt-1">
      <svg 
        viewBox="0 0 1440 120" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        preserveAspectRatio="none"
      >
        <path 
          d="M0 120L48 108C96 96 192 72 288 60C384 48 480 48 576 54C672 60 768 72 864 78C960 84 1056 84 1152 78C1248 72 1344 60 1392 54L1440 48V0H1392C1344 0 1248 0 1152 0C1056 0 960 0 864 0C768 0 672 0 576 0C480 0 384 0 288 0C192 0 96 0 48 0H0V120Z"
          className="fill-[hsl(var(--gmh-slate))]"
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-8 bg-[hsl(var(--cozy-bg))]" />
    </div>
  );
}
