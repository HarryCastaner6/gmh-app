import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Star, Shield, Phone, Mail, ArrowLeft, Clock, CheckCircle } from "lucide-react";

export default function MentorPublicHandle() {
  const { handle } = useParams();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Search
          </Button>

          <Card className="overflow-hidden">
            <div className="h-40 bg-gradient-to-br from-gmh-slate to-gmh-slate-light" />
            <CardContent className="px-6 pb-6 -mt-12">
              <div className="w-24 h-24 rounded-2xl bg-white border-4 border-white shadow-lg flex items-center justify-center text-2xl font-bold text-gmh-slate mb-4">
                {(handle || "P")[0].toUpperCase()}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-2xl font-extrabold text-foreground">{handle || "Service Pro"}</h1>
                    <Badge className="bg-gmh-sky/10 text-gmh-sky border-gmh-sky/30"><Shield className="w-3 h-3 mr-1" />Verified</Badge>
                  </div>
                  <p className="text-muted-foreground mb-3">Professional Service Provider</p>
                  <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-gmh-amber text-gmh-amber" />4.9 (87 reviews)</span>
                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />Austin, TX</span>
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" />Responds in ~2 hours</span>
                  </div>
                </div>

                <Button className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full px-6 font-semibold">
                  Contact This Pro — $2
                </Button>
              </div>

              <div className="mt-8">
                <h2 className="text-lg font-bold mb-3">About</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Professional service provider with years of experience delivering quality work.
                  Dedicated to customer satisfaction and transparent pricing. Licensed and insured.
                </p>
              </div>

              <div className="mt-8">
                <h2 className="text-lg font-bold mb-3">Reviews</h2>
                <div className="space-y-4">
                  {["Great work, very professional!", "Showed up on time and did excellent work.", "Fair pricing and quality results."].map((review, i) => (
                    <div key={i} className="p-4 bg-muted/50 rounded-xl">
                      <div className="flex gap-0.5 mb-2">{[1,2,3,4,5].map(s => <Star key={s} className="w-3.5 h-3.5 fill-gmh-amber text-gmh-amber" />)}</div>
                      <p className="text-sm text-foreground/80">{review}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
