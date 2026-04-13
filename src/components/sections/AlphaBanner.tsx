import { Sparkles } from "lucide-react";

export const AlphaBanner = () => {
  return (
    <div className="bg-gradient-to-r from-gmh-slate to-gmh-slate/90 border-b border-gmh-amber/30 py-2.5">
      <div className="w-full max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 text-gmh-amber" />
          <span className="font-semibold text-white text-sm">
            Beta Launch
          </span>
          <span className="text-xs text-white/70 hidden sm:inline">
            — Welcome to Get Myself Help! We're actively improving the platform.
          </span>
        </div>
      </div>
    </div>
  );
};
