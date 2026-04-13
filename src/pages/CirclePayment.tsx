import { Header } from "@/components/navigation/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate, useParams } from "react-router-dom";
import { CreditCard, Shield, CheckCircle, ArrowLeft } from "lucide-react";

export default function CirclePayment() {
  const navigate = useNavigate();
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>

          <Card>
            <CardHeader className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-gmh-emerald/10 flex items-center justify-center mx-auto mb-3">
                <CreditCard className="w-7 h-7 text-gmh-emerald" />
              </div>
              <CardTitle>Connect with This Pro</CardTitle>
              <p className="text-muted-foreground text-sm mt-1">Pay a small connection fee to get direct contact info</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted rounded-xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Connection Fee</span>
                  <span className="text-2xl font-extrabold text-gmh-emerald">FREE</span>
                </div>
                <p className="text-xs text-muted-foreground">Free during beta! Get direct contact info instantly.</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-gmh-emerald mt-0.5" />
                  <span>Get phone number and email instantly</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-gmh-emerald mt-0.5" />
                  <span>Send a direct message about your project</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <Shield className="w-4 h-4 text-gmh-emerald mt-0.5" />
                  <span>Money-back guarantee if pro doesn't respond within 48h</span>
                </div>
              </div>

              <Button className="w-full bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full h-12 font-semibold text-base">
                Connect Now — Free
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                Free during beta. No payment required.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
