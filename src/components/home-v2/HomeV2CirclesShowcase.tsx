import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChevronRight, Paintbrush, Hammer, Wrench, Zap, Droplets, TreePine, Truck, Shield, Scissors, Flame } from "lucide-react";

const categories = [
  { icon: Paintbrush, label: "Painting", description: "Interior, exterior, and decorative painting", count: 45 },
  { icon: Hammer, label: "Remodeling", description: "Kitchen, bathroom, and whole-home remodels", count: 38 },
  { icon: Wrench, label: "Plumbing", description: "Repairs, installations, and emergency service", count: 62 },
  { icon: Zap, label: "Electrical", description: "Wiring, panel upgrades, and lighting", count: 41 },
  { icon: Droplets, label: "Cleaning", description: "Deep cleaning, move-out, and recurring service", count: 73 },
  { icon: TreePine, label: "Landscaping", description: "Design, maintenance, and hardscaping", count: 29 },
  { icon: Truck, label: "Moving", description: "Local moves, long distance, and packing", count: 22 },
  { icon: Shield, label: "Roofing", description: "Repairs, replacements, and inspections", count: 35 },
  { icon: Scissors, label: "Flooring", description: "Hardwood, tile, carpet, and vinyl", count: 27 },
  { icon: Flame, label: "HVAC", description: "Heating, cooling, and ventilation", count: 31 },
];

export const HomeV2CirclesShowcase = () => {
  const navigate = useNavigate();

  return (
    <section className="py-16 sm:py-20 bg-gmh-slate">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        <header className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-4">
            Browse by <span className="text-gmh-emerald">Category</span>
          </h2>
          <p className="text-white/60 text-lg max-w-2xl mx-auto">
            Whatever the job, we have vetted professionals ready to help.
          </p>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-12">
          {categories.map((cat) => (
            <button
              key={cat.label}
              onClick={() => navigate(`/directory?search=${encodeURIComponent(cat.label)}`)}
              className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-gmh-emerald/50 rounded-2xl p-5 text-center transition-all duration-300 hover:-translate-y-1 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-gmh-emerald/20 flex items-center justify-center mx-auto mb-3 group-hover:bg-gmh-emerald/30 transition-colors">
                <cat.icon className="w-6 h-6 text-gmh-emerald" />
              </div>
              <h3 className="text-white font-semibold text-sm mb-1">{cat.label}</h3>
              <p className="text-white/40 text-xs">{cat.count} pros</p>
            </button>
          ))}
        </div>

        <div className="text-center">
          <Button
            onClick={() => navigate("/directory")}
            className="bg-white hover:bg-white/90 text-gmh-slate font-semibold rounded-full px-8 py-3 h-auto text-base transition-all hover:scale-105"
          >
            View All Categories
            <ChevronRight className="w-5 h-5 ml-1" />
          </Button>
        </div>
      </div>
    </section>
  );
};
