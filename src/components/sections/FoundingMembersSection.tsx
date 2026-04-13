import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowDown } from "lucide-react";

export const FoundingMembersSection = () => {
  const navigate = useNavigate();

  return (
    <section className="py-20 bg-gradient-to-br from-gmh-slate via-blue-800 to-gmh-slate relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Revenue Goal Header */}
        <div className="text-center mb-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20 max-w-4xl mx-auto">
            <h2 className="text-5xl lg:text-6xl font-bold text-white mb-4">
              Partnership Cap
            </h2>
            <p className="text-xl text-white/90 leading-relaxed">
              Capping partnership at just under 10k max to ensure exclusivity and community quality.
            </p>
          </div>
        </div>

        {/* Arrow Divider */}
        <div className="text-center mb-8">
          <ArrowDown className="w-8 h-8 text-gmh-amber mx-auto" />
        </div>

        {/* Partner Revenue Sharing */}
        <div className="text-center mb-16">
          <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-12 border border-white/20 max-w-6xl mx-auto">
            <h3 className="text-5xl lg:text-6xl font-bold text-white mb-6">
              $9M+ Paid Back to Partners
            </h3>
            <p className="text-xl text-white/90 mb-12 leading-relaxed max-w-4xl mx-auto">
              Through our Partner Referral Program, early adopters and affiliates share in the success. Your growth = our growth.
            </p>

            {/* Partner Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
              {/* Partners */}
              <div className="bg-gradient-to-r from-gmh-amber/20 to-orange-500/20 backdrop-blur-sm rounded-2xl p-8 border border-gmh-amber/30">
                <h4 className="text-2xl font-bold text-white mb-4">Partners</h4>
                <p className="text-xl text-white/90 leading-relaxed">
                  ~ $6.1M back (Tier 1: 20% + Tier 2: 10%)
                </p>
              </div>

              {/* Regular Affiliates */}
              <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur-sm rounded-2xl p-8 border border-blue-500/30">
                <h4 className="text-2xl font-bold text-white mb-4">Regular Affiliates</h4>
                <p className="text-xl text-white/90 leading-relaxed">
                  ~ $3.0M back (Tier 1: 10% + Tier 2: 5%)
                </p>
              </div>
            </div>

            <p className="text-2xl font-bold text-white">
              Total community payout projection: $9,113,400.
            </p>
          </div>
        </div>

        {/* Fortune 5000 Model */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-orange-900/40 to-yellow-900/40 backdrop-blur-sm rounded-3xl p-12 border border-gmh-amber/30 max-w-6xl mx-auto">
            <h3 className="text-4xl lg:text-5xl font-bold text-white mb-6">
              A Fortune 5000 Revenue Model
            </h3>
            <p className="text-xl text-white/90 mb-12 leading-relaxed max-w-4xl mx-auto">
              It's a win-win ecosystem where our revenue is your revenue. Together, we self-fund, grow stronger, and remain free from outside controlling entities.
            </p>

            <Button
              onClick={() => navigate("/founding-member-registration")}
              className="bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate px-12 py-6 text-xl font-bold rounded-full min-w-[400px] shadow-2xl"
            >
              Join the Movement – Secure Your Partnership
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};