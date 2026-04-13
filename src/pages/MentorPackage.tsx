import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Star, Zap } from "lucide-react";

const plans = [
  {
    name: "Monthly Pro",
    price: "$49",
    period: "/month",
    description: "Flat monthly fee. Unlimited leads. No per-job charges.",
    icon: Star,
    highlight: true,
    features: [
      "Unlimited leads per month",
      "Verified Pro badge on your profile",
      "Priority placement in search results",
      "Direct messaging with customers",
      "Analytics dashboard",
      "Cancel anytime",
    ],
    cta: "Start Monthly Plan",
  },
  {
    name: "Pay Per Lead",
    price: "$5",
    period: "/lead",
    description: "Only pay when a customer reaches out. No monthly commitment.",
    icon: Zap,
    highlight: false,
    features: [
      "No monthly fees",
      "Pay only for real leads",
      "Standard profile listing",
      "Direct messaging with customers",
      "Basic analytics",
      "Top up your balance anytime",
    ],
    cta: "Start Per-Lead Plan",
  },
];

export default function MentorPackage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pt-32 pb-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-14">
            <Badge className="bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/30 mb-4">
              Simple Pricing
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold text-gmh-slate mb-4">
              GMH Pro Plans
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Two straightforward plans for service professionals. Pick the one that fits how you work.
            </p>
          </div>

          {/* Plans Grid */}
          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto mb-16">
            {plans.map((plan, index) => (
              <Card
                key={index}
                className={`relative overflow-hidden ${
                  plan.highlight
                    ? "border-2 border-gmh-emerald shadow-lg"
                    : "border border-border"
                }`}
              >
                {plan.highlight && (
                  <div className="absolute top-0 left-0 right-0 bg-gmh-emerald text-white text-center text-xs font-bold py-1">
                    MOST POPULAR
                  </div>
                )}
                <CardContent className={`p-8 ${plan.highlight ? "pt-10" : ""}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        plan.highlight
                          ? "bg-gmh-emerald/10 text-gmh-emerald"
                          : "bg-gmh-sky/10 text-gmh-sky"
                      }`}
                    >
                      <plan.icon className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-bold text-gmh-slate">{plan.name}</h2>
                  </div>

                  <div className="mb-4">
                    <span className="text-4xl font-bold text-gmh-slate">{plan.price}</span>
                    <span className="text-gray-500 text-lg">{plan.period}</span>
                  </div>

                  <p className="text-gray-600 text-sm mb-6">{plan.description}</p>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <Check
                          className={`w-4 h-4 flex-shrink-0 ${
                            plan.highlight ? "text-gmh-emerald" : "text-gmh-sky"
                          }`}
                        />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() => navigate("/founding-member-registration")}
                    className={`w-full font-bold py-3 rounded-full ${
                      plan.highlight
                        ? "bg-gmh-emerald hover:bg-gmh-emerald/90 text-white"
                        : "bg-gmh-slate hover:bg-gmh-slate/90 text-white"
                    }`}
                  >
                    {plan.cta}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Founding Partner Callout */}
          <div className="text-center bg-gmh-amber/5 border border-gmh-amber/20 rounded-2xl p-8 max-w-2xl mx-auto">
            <Star className="w-8 h-8 text-gmh-amber mx-auto mb-3" />
            <h3 className="text-xl font-bold text-gmh-slate mb-2">
              Founding Partners pay nothing.
            </h3>
            <p className="text-gray-600 mb-4">
              The first wave of service pros get zero platform fees forever. Check if spots are still available.
            </p>
            <Button
              onClick={() => navigate("/founding-member-benefits")}
              variant="outline"
              className="border-gmh-amber text-gmh-amber hover:bg-gmh-amber hover:text-white rounded-full px-6"
            >
              See Founding Partner Benefits
            </Button>
          </div>
        </div>
      </main>

      <FooterSection />
    </div>
  );
}
