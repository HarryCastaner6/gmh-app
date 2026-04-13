import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/navigation/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Wrench, Search, ArrowRight, Briefcase, User, CheckCircle } from "lucide-react";

export default function OnboardingExplainer() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <Header />
      <div className="container mx-auto px-4 pt-28 md:pt-32 pb-12 max-w-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gmh-emerald/10 flex items-center justify-center mx-auto mb-4">
            <Wrench className="w-8 h-8 text-gmh-emerald" />
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-foreground mb-2">
            Welcome to GMH
          </h1>
          <p className="text-muted-foreground text-lg">
            How would you like to use the platform?
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {/* Customer Card */}
          <Card
            className="cursor-pointer border-2 border-transparent hover:border-gmh-sky/50 hover:shadow-lg transition-all group"
            onClick={() => navigate("/signup?role=customer")}
          >
            <CardContent className="p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gmh-sky/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-gmh-sky/20 transition-colors">
                <Search className="w-7 h-7 text-gmh-sky" />
              </div>
              <h2 className="text-lg font-bold text-foreground mb-2">I Need Help</h2>
              <p className="text-muted-foreground text-sm mb-4">
                Find trusted local service pros for painting, plumbing, remodeling, and more.
              </p>
              <ul className="text-left space-y-2 text-sm mb-4">
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-gmh-sky flex-shrink-0" />Browse verified local pros</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-gmh-sky flex-shrink-0" />Read real reviews</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-gmh-sky flex-shrink-0" />Connect directly — free for now</li>
              </ul>
              <Button className="w-full bg-gmh-sky hover:bg-gmh-sky-dark text-white rounded-full font-semibold">
                Sign Up as Customer
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </CardContent>
          </Card>

          {/* Service Pro Card */}
          <Card
            className="cursor-pointer border-2 border-transparent hover:border-gmh-emerald/50 hover:shadow-lg transition-all group"
            onClick={() => navigate("/signup?role=pro")}
          >
            <CardContent className="p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gmh-emerald/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-gmh-emerald/20 transition-colors">
                <Briefcase className="w-7 h-7 text-gmh-emerald" />
              </div>
              <h2 className="text-lg font-bold text-foreground mb-2">I'm a Service Pro</h2>
              <p className="text-muted-foreground text-sm mb-4">
                List your business and get found by customers looking for your services.
              </p>
              <ul className="text-left space-y-2 text-sm mb-4">
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-gmh-emerald flex-shrink-0" />Create your business profile</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-gmh-emerald flex-shrink-0" />Get leads from local customers</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-gmh-emerald flex-shrink-0" />Free during beta — no fees</li>
              </ul>
              <Button className="w-full bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full font-semibold">
                List Your Business
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </CardContent>
          </Card>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <button onClick={() => navigate("/login")} className="text-gmh-emerald font-medium hover:underline">
            Log in
          </button>
        </p>
      </div>
    </div>
  );
}
