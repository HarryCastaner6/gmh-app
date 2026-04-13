import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowDown } from "lucide-react";

export const PartnerRevenueSection = () => {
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
              $40M+ Paid Back to Partners
            </h3>
            <p className="text-xl text-white/90 mb-12 leading-relaxed max-w-4xl mx-auto">
              Through our Partner Referral Program, early adopters and affiliates share in the success. Your growth = our growth.
            </p>

            {/* Partner Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
              {/* Partners */}
              <div className="bg-gradient-to-r from-gmh-amber/20 to-orange-500/20 backdrop-blur-sm rounded-2xl p-8 border border-gmh-amber/30">
                <h4 className="text-2xl font-bold text-white mb-4">Partners</h4>
                <div className="text-4xl font-bold text-gmh-amber mb-4">~ $24M+ back</div>
                <p className="text-white/90 text-lg">
                  (Tier 1: 20% + Tier 2: 10%)
                </p>
              </div>

              {/* Regular Affiliates */}
              <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur-sm rounded-2xl p-8 border border-blue-500/30">
                <h4 className="text-2xl font-bold text-white mb-4">Regular Affiliates</h4>
                <div className="text-4xl font-bold text-blue-300 mb-4">~ $16M+ back</div>
                <p className="text-white/90 text-lg">
                  (Tier 1: 10% + Tier 2: 5%)
                </p>
              </div>
            </div>

            {/* Total Community Payout */}
            <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-2xl p-6 border border-green-500/30 max-w-2xl mx-auto mb-8">
              <p className="text-xl text-white font-semibold">
                Total community payout projection: <span className="text-green-300 text-2xl font-bold">$40,000,000+</span>
              </p>
            </div>
          </div>
        </div>

        {/* Fortune 5000 Revenue Model */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-orange-500/20 to-yellow-500/20 backdrop-blur-sm rounded-3xl p-8 border border-orange-500/30">
            <h4 className="text-3xl font-bold text-white mb-4">
              A Fortune 5000 Revenue Model
            </h4>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              It's a win-win ecosystem where our revenue is your revenue. Together, we self-fund, grow stronger, 
              and remain free from outside controlling entities.
            </p>
            
            <div className="text-center">
              <Button
                onClick={() => navigate('/founding-member-registration')}
                className="bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate px-12 py-6 text-xl font-bold rounded-full shadow-2xl transform hover:scale-105 transition-all duration-300"
              >
                Join the Movement — Secure Your Partnership
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};