import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserCircle, Camera, DollarSign, ArrowRight, CheckCircle } from "lucide-react";

export default function MentorWelcome() {
  const navigate = useNavigate();

  const nextSteps = [
    {
      icon: UserCircle,
      title: "Complete Your Profile",
      description: "Add your bio, service areas, and experience so customers know what you offer.",
      cta: "Edit Profile",
      route: "/mentor-profile",
      color: "bg-gmh-emerald/10 text-gmh-emerald",
    },
    {
      icon: Camera,
      title: "Add Photos of Your Work",
      description: "Upload photos of past projects or your workspace. Profiles with photos get 3x more leads.",
      cta: "Upload Photos",
      route: "/mentor-profile",
      color: "bg-gmh-sky/10 text-gmh-sky",
    },
    {
      icon: DollarSign,
      title: "Set Your Pricing",
      description: "Choose hourly rates, flat fees, or custom quotes. You control what you charge.",
      cta: "Set Pricing",
      route: "/pricing",
      color: "bg-gmh-amber/10 text-gmh-amber",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gmh-emerald/5 via-gmh-sky/5 to-white">
      <Header />

      <main className="pt-32 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Hero */}
          <div className="text-center mb-12">
            <Badge className="bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/30 mb-4">
              You are in
            </Badge>
            <h1 className="text-3xl md:text-5xl font-bold text-gmh-slate mb-3">
              Welcome, Pro!
            </h1>
            <p className="text-xl md:text-2xl font-semibold text-gmh-emerald mb-2">
              Your service profile is live on Get Myself Help.
            </p>
            <p className="text-gray-600 text-base max-w-xl mx-auto">
              Customers can now find you. Complete the steps below to make sure your profile stands out and starts generating leads.
            </p>
          </div>

          {/* Next Steps Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {nextSteps.map((step, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow border-border/50">
                <CardContent className="pt-8 pb-6 px-6 flex flex-col items-center text-center h-full">
                  <div className={`w-14 h-14 rounded-full ${step.color} flex items-center justify-center mb-5`}>
                    <step.icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-gmh-slate mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-600 mb-6 flex-1">{step.description}</p>
                  <Button
                    className="w-full bg-gmh-slate hover:bg-gmh-slate/90 text-white font-semibold"
                    onClick={() => navigate(step.route)}
                  >
                    {step.cta}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Quick Checklist */}
          <Card className="border-gmh-emerald/20 bg-gmh-emerald/5">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-gmh-slate mb-4">Quick Checklist</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  "Profile photo uploaded",
                  "Bio and service description written",
                  "Service area / location set",
                  "Pricing or rate added",
                  "At least 2 work photos uploaded",
                  "Contact preferences configured",
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-gmh-emerald/40" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <FooterSection />
    </div>
  );
}
