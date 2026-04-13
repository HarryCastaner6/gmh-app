import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { Check, ClipboardCheck, ChevronRight, Shield, Star } from "lucide-react";

export default function OnboardingAlmostReady() {
  const navigate = useNavigate();

  const handleComplete = () => {
    navigate("/profile");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100/60 via-blue-50/40 to-blue-100/60">
      <Header />

      <main className="min-h-screen flex items-center justify-center px-3 py-4 pt-32 md:pt-36">
        <div className="w-full max-w-md bg-white/95 backdrop-blur-sm rounded-2xl border border-white/60 shadow-xl p-5 md:p-8 text-center">
          {/* Green checkmark with outer glow ring */}
          <div className="flex justify-center mb-5">
            <div className="relative w-[70px] h-[70px] flex items-center justify-center">
              {/* Soft outer glow */}
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'radial-gradient(circle, hsla(142, 60%, 55%, 0.18) 50%, hsla(142, 60%, 55%, 0.06) 70%, transparent 80%)',
                }}
              />
              {/* Green circle */}
              <div
                className="w-[68px] h-[68px] rounded-full flex items-center justify-center relative z-10"
                style={{
                  background: 'linear-gradient(160deg, hsl(142, 58%, 55%), hsl(142, 58%, 42%))',
                  boxShadow: '0 6px 20px hsla(142, 60%, 45%, 0.3)',
                }}
              >
                <Check className="w-8 h-8 text-white" strokeWidth={3.5} />
              </div>
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-2xl md:text-[28px] font-black text-gmh-slate font-nunito mb-2 leading-tight">
            Your Finder profile is almost ready
          </h1>
          <p className="text-muted-foreground text-sm mb-8">
            Just one more step to finish setting up your Finder profile.
          </p>

          {/* CTA card */}
          <div className="bg-white/80 rounded-xl border border-border/40 shadow-sm p-5 mb-2">
            <button
              onClick={handleComplete}
              className="w-full flex items-center gap-3 rounded-xl px-5 py-4 text-left font-bold text-lg text-gmh-slate transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
              style={{
                background: 'linear-gradient(135deg, hsl(43, 74%, 58%), hsl(43, 74%, 45%))',
              }}
            >
              <ClipboardCheck className="w-6 h-6 text-gmh-slate/60 shrink-0" />
              <span className="flex-1">Complete Your Profile</span>
              <ChevronRight className="w-5 h-5 text-gmh-slate/60 shrink-0" />
            </button>

            <div className="border-t border-border/30 mt-5 pt-4 flex items-start gap-3 text-left">
              {/* Shield badge icon */}
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 mt-0.5 relative"
                style={{
                  background: 'linear-gradient(145deg, hsl(230, 60%, 30%), hsl(230, 60%, 22%))',
                  boxShadow: '0 2px 8px hsla(230, 60%, 25%, 0.3)',
                }}
              >
                <Shield className="w-5 h-5 text-yellow-400" fill="hsl(43, 74%, 55%)" />
                <Star className="w-2.5 h-2.5 text-yellow-400 absolute" fill="hsl(43, 74%, 55%)" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -45%)' }} />
              </div>
              <div>
                <p className="text-sm font-bold text-gmh-slate">
                  Complete your Finder profile first.
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  Once finished, you'll be able to continue and even set up your Mentor profile.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
