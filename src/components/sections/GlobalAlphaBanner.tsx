import { Button } from "@/components/ui/button";
import { useLocation } from "react-router-dom";
import { X, Sparkles } from "lucide-react";
import { useState } from "react";

export const GlobalAlphaBanner = () => {
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(true);

  const hiddenPaths = ['/admin', '/stripe-payment-test'];
  const shouldHide = hiddenPaths.some(path => location.pathname.startsWith(path));

  if (!isVisible || shouldHide) {
    return null;
  }

  return (
    <div className="bg-gmh-emerald border-b border-gmh-emerald-dark/30 py-2.5 sticky top-0 z-50 shadow-sm">
      <div className="w-full max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-center gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-white" />
            <span className="font-semibold text-white text-sm">
              Now Live
            </span>
            <span className="text-xs text-white/80 hidden sm:inline">
              — Welcome to Get Myself Help! Find trusted local service pros.
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsVisible(false)}
            className="text-white/70 hover:text-white hover:bg-white/10 p-1 h-auto"
            aria-label="Close banner"
          >
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
