import { useEffect, useState } from "react";
import { Search, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModeSwitchOverlayProps {
  fromMode: "mentor" | "finder";
  toMode: "mentor" | "finder";
  onSwitch?: () => void;
  onComplete: () => void;
}

export function ModeSwitchOverlay({ fromMode, toMode, onSwitch, onComplete }: ModeSwitchOverlayProps) {
  const [phase, setPhase] = useState<"enter" | "switch" | "exit">("enter");

  useEffect(() => {
    // Phase 1: Fade in (300ms)
    const switchTimer = setTimeout(() => {
      setPhase("switch");
      onSwitch?.();
    }, 350);
    // Phase 2: Show new mode (800ms)
    const exitTimer = setTimeout(() => setPhase("exit"), 1200);
    // Phase 3: Fade out and complete
    const completeTimer = setTimeout(() => onComplete(), 1600);

    return () => {
      clearTimeout(switchTimer);
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete, onSwitch]);

  const isToFinder = toMode === "finder";

  return (
    <div
      className={cn(
        "fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-300",
        phase === "enter" && "opacity-100",
        phase === "switch" && "opacity-100",
        phase === "exit" && "opacity-0"
      )}
    >
      {/* Background */}
      <div
        className={cn(
          "absolute inset-0 transition-colors duration-500",
          phase === "enter"
            ? (fromMode === "mentor" ? "bg-gmh-slate" : "bg-gmh-amber")
            : (isToFinder ? "bg-gmh-amber" : "bg-gmh-slate")
        )}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 text-white">
        {/* Icon transition */}
        <div className="relative w-20 h-20">
          {/* From icon - fades out */}
          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center transition-all duration-500",
              phase === "enter"
                ? "opacity-100 scale-100"
                : "opacity-0 scale-75"
            )}
          >
            {fromMode === "mentor" ? (
              <GraduationCap className="w-16 h-16" />
            ) : (
              <Search className="w-16 h-16" />
            )}
          </div>

          {/* To icon - fades in */}
          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center transition-all duration-500 delay-200",
              phase === "enter"
                ? "opacity-0 scale-150"
                : "opacity-100 scale-100"
            )}
          >
            {toMode === "mentor" ? (
              <GraduationCap className="w-16 h-16" />
            ) : (
              <Search className="w-16 h-16" />
            )}
          </div>
        </div>

        {/* Label */}
        <div
          className={cn(
            "text-center transition-all duration-500",
            phase === "enter" ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
          )}
        >
          <p className="text-lg font-semibold opacity-80">Switching to</p>
          <h2 className="text-3xl font-bold mt-1">
            {isToFinder ? "Customer Mode" : "Pro Mode"}
          </h2>
        </div>
      </div>
    </div>
  );
}
