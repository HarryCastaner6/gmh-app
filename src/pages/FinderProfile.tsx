import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { User, Mail, MapPin, Edit, ArrowRight } from "lucide-react";

export default function FinderProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Customer Profile</h1>
            <Button onClick={() => navigate("/profile/edit")} variant="outline" className="rounded-full">
              <Edit className="w-4 h-4 mr-1" />Edit
            </Button>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gmh-sky/10 flex items-center justify-center">
                  <User className="w-8 h-8 text-gmh-sky" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{user?.user_metadata?.full_name || "Your Name"}</h2>
                  <p className="text-muted-foreground text-sm">GMH Customer</p>
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-muted-foreground" />{user?.email || "Not set"}</div>
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-muted-foreground" /><span className="text-muted-foreground">Location not set</span></div>
              </div>
            </CardContent>
          </Card>

          <Button onClick={() => navigate("/directory")} className="w-full mt-6 bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full h-11 font-semibold">
            Find a Service Pro <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
