import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { Shield, Upload, CheckCircle, ArrowRight } from "lucide-react";

export default function MentorVerification() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gmh-emerald/10 flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-gmh-emerald" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-2">Verify Your Business</h1>
            <p className="text-muted-foreground">Get a verified badge to build trust with customers.</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Business Verification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-sm font-medium mb-2 block">Business License Number</label>
                <Input placeholder="Enter your business license number" />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Insurance Certificate</label>
                <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Upload your insurance certificate (PDF or image)</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Government ID</label>
                <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Upload a government-issued ID for identity verification</p>
                </div>
              </div>

              <div className="bg-gmh-emerald/5 rounded-xl p-4 border border-gmh-emerald/20">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-gmh-emerald mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Benefits of Verification</p>
                    <ul className="text-sm text-muted-foreground mt-1 space-y-1">
                      <li>Verified badge on your profile</li>
                      <li>Higher placement in search results</li>
                      <li>Increased customer trust and conversion</li>
                    </ul>
                  </div>
                </div>
              </div>

              <Button className="w-full bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full h-12 font-semibold">
                Submit for Verification
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
