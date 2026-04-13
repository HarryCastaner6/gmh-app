import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { User, Mail, Phone, MapPin, Edit, Star, Briefcase } from "lucide-react";

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">My Profile</h1>
            <Button onClick={() => navigate("/profile/edit")} variant="outline" className="rounded-full">
              <Edit className="w-4 h-4 mr-1" />Edit Profile
            </Button>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 rounded-2xl bg-gmh-emerald/10 flex items-center justify-center">
                  <User className="w-10 h-10 text-gmh-emerald" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{user?.user_metadata?.full_name || user?.email || "Your Name"}</h2>
                  <p className="text-muted-foreground text-sm">Customer Account</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span>{user?.email || "email@example.com"}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Not set</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Not set</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <Card className="text-center p-4">
              <p className="text-2xl font-extrabold text-gmh-emerald">0</p>
              <p className="text-xs text-muted-foreground">Bookings</p>
            </Card>
            <Card className="text-center p-4">
              <p className="text-2xl font-extrabold text-gmh-sky">0</p>
              <p className="text-xs text-muted-foreground">Reviews Left</p>
            </Card>
            <Card className="text-center p-4">
              <p className="text-2xl font-extrabold text-gmh-amber">0</p>
              <p className="text-xs text-muted-foreground">Pros Saved</p>
            </Card>
          </div>

          <div className="mt-6">
            <Button onClick={() => navigate("/directory")} className="w-full bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full h-11 font-semibold">
              Find a Service Pro
            </Button>
          </div>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
