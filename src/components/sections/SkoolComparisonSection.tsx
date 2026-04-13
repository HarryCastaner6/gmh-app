import { Check, X, Clock, Zap } from "lucide-react";

export const SkoolComparisonSection = () => {
  return (
    <section className="py-16 md:py-24 bg-slate-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gmh-slate mb-4">
            Why GetMyselfHelp?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Different tools for different goals. Here&apos;s how we compare.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
          {/* Skool / LMS Column */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                <Clock className="h-6 w-6 text-slate-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gmh-slate">Other Platforms</h3>
                <p className="text-sm text-muted-foreground">Course-first approach</p>
              </div>
            </div>

            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-slate-500 text-xs">•</span>
                </div>
                <span className="text-slate-600">Designed around full course libraries and complex setups</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-slate-500 text-xs">•</span>
                </div>
                <span className="text-slate-600">Takes hours + content uploads to get started</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-slate-500 text-xs">•</span>
                </div>
                <span className="text-slate-600">Great if you already have full courses built</span>
              </li>
            </ul>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <p className="text-sm text-muted-foreground italic">
                Best for: Established course creators with existing content
              </p>
            </div>
          </div>

          {/* GetMyselfHelp Column */}
          <div className="bg-gradient-to-br from-gmh-slate to-gmh-slate/90 rounded-2xl p-6 md:p-8 border-2 border-gmh-amber/30 shadow-lg relative overflow-hidden">
            <div className="absolute top-4 right-4">
              <span className="bg-gmh-amber text-white text-xs font-bold px-3 py-1 rounded-full">
                RECOMMENDED
              </span>
            </div>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gmh-amber/20 rounded-xl flex items-center justify-center">
                <Zap className="h-6 w-6 text-gmh-amber" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">GetMyselfHelp</h3>
                <p className="text-sm text-white/70">Circles-first approach</p>
              </div>
            </div>

            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-gmh-amber/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="h-3 w-3 text-gmh-amber" />
                </div>
                <span className="text-white/90">Designed around circles (paid chat/mastermind groups)</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-gmh-amber/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="h-3 w-3 text-gmh-amber" />
                </div>
                <span className="text-white/90">Launch and monetize a circle in ~15 minutes</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-gmh-amber/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="h-3 w-3 text-gmh-amber" />
                </div>
                <span className="text-white/90">No course required – mentor via chat, calls, and simple resources</span>
              </li>
            </ul>

            <div className="mt-6 pt-6 border-t border-white/10">
              <p className="text-sm text-white/70 italic">
                Best for: Experts who want to start mentoring now
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
