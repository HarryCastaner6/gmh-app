import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Check, Star, Crown, Users, Award } from "lucide-react";

export const BecomeFoundingMemberSection = () => {
  const navigate = useNavigate();

  const foundersReceive = [
    "Lifetime recognition",
    "Exclusive early access to new features", 
    "A front-row seat in a global community of visionaries and change-makers"
  ];

  const youllEnjoy = [
    "Exclusive recognition and Badge and official certificate",
    "Built-in monetization pathways",
    "Revenue-sharing rewards reserved only for our earliest adopters"
  ];

  const detailedBenefits = [
    {
      number: "1",
      title: "Exclusive Legacy Status",
      description: "Partners get lifetime recognition as the pioneers who helped launch the world's first Conscious AI Matching Platform. That \"early adopter prestige\" sets them apart forever in the community.",
      icon: Crown
    },
    {
      number: "2", 
      title: "Early Access to Features",
      description: "You'll experience new features before public release, everything from AI matching enhancements to marketplace tools, positioning them ahead of the curve.",
      icon: Star
    },
    {
      number: "3",
      title: "Visibility + Influence", 
      description: "Partners join a curated circle of visionaries, thought leaders, and changemakers, shaping the culture of GMH (not just participating in it).",
      icon: Star
    },
    {
      number: "4",
      title: "Community Credibility",
      description: "You will be positioned as a trusted leader who invested in the movement from the beginning, which carries weight with both Finders and Mentors.",
      icon: Award
    },
    {
      number: "5", 
      title: "Movement-Building Role",
      description: "It's not just a membership, it's entry into a global shift in mentorship culture. You'll be seen as a co-creator in a platform that blends wisdom, technology, and consciousness.",
      icon: Users
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-background to-muted/30">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Become a Partner
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-4xl mx-auto mb-8">
            Step into history with us. As a Partner of Get Myself Help, you're not just joining a platform, you're shaping a movement bigger than yourself. Partnership gives you prestige, perks, and profit...
          </p>
        </div>

        {/* Founders Receive Section */}
        <div className="bg-card rounded-3xl p-8 shadow-elegant border border-border/50 mb-8">
          <h3 className="text-2xl font-bold text-foreground mb-6">Founders receive...</h3>
          <div className="space-y-4">
            {foundersReceive.map((benefit, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">
                  <Check className="w-5 h-5 text-primary" />
                </div>
                <p className="text-foreground leading-relaxed">{benefit}</p>
              </div>
            ))}
          </div>
        </div>

        {/* You'll Enjoy Section */}
        <div className="bg-card rounded-3xl p-8 shadow-elegant border border-border/50 mb-8">
          <h3 className="text-2xl font-bold text-foreground mb-6">You'll enjoy:</h3>
          <div className="space-y-4">
            {youllEnjoy.map((benefit, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">
                  <Check className="w-5 h-5 text-primary" />
                </div>
                <p className="text-foreground leading-relaxed">{benefit}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action Text */}
        <div className="text-center mb-12">
          <p className="text-xl text-foreground leading-relaxed font-medium">
            Your wisdom. Your influence. Your legacy.<br />
            This is your moment to thrive as a Partner.
          </p>
        </div>

        {/* Detailed Benefits */}
        <div className="mb-12">
          <h3 className="text-3xl font-bold text-foreground mb-8 text-center">
            Benefits of Becoming a Partner
          </h3>
          <div className="space-y-6">
            {detailedBenefits.map((benefit) => (
              <div key={benefit.number} className="bg-card rounded-2xl p-6 shadow-elegant border border-border/50">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <benefit.icon className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-foreground mb-2">
                      {benefit.number}. {benefit.title}
                    </h4>
                    <p className="text-muted-foreground leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center mb-8">
          <div className="bg-gmh-amber/10 border border-gmh-amber/30 rounded-lg p-4 mb-4">
            <p className="text-gmh-slate font-semibold text-lg">
              ALPHA Phase: Full Launch November 9th, 2025
            </p>
            <p className="text-gmh-slate/80 text-sm">
              Pre-register now to secure your partnership and be first in line when registration opens!
            </p>
          </div>
          <p className="text-2xl font-bold text-foreground mb-2">
            Partnership: $997
          </p>
          <p className="text-muted-foreground">
            (Full registration opens November 9th)
          </p>
        </div>

        <div className="text-center">
          <Button
            onClick={() => {
              const urlParams = new URLSearchParams(window.location.search);
              const ref = urlParams.get('ref') || sessionStorage.getItem('fym_referral') || localStorage.getItem('fym_referral');
              
              if (ref) {
                navigate(`/events/alpha-launch?ref=${encodeURIComponent(ref)}`);
              } else {
                navigate("/events/alpha-launch");
              }
            }}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-12 py-6 text-xl font-bold rounded-full min-w-[300px] shadow-2xl"
          >
            Pre-Register for Launch
          </Button>
        </div>
      </div>
    </section>
  );
};