import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '@/components/navigation/Header';
import { FooterSection } from '@/components/sections/FooterSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Star, MapPin, Phone, Mail, Shield, Clock, CheckCircle } from 'lucide-react';

export default function UserWebsite() {
  const { username } = useParams();
  const navigate = useNavigate();

  const businessName = username ? username.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : "Service Pro";

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[72px]">
        {/* Hero Banner */}
        <div className="bg-gradient-to-br from-gmh-slate to-gmh-slate-light py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center text-3xl font-bold text-gmh-slate mx-auto mb-4">
              {businessName[0]}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2">{businessName}</h1>
            <div className="flex items-center justify-center gap-2 mb-4">
              <Badge className="bg-gmh-sky/20 text-gmh-sky border-gmh-sky/30"><Shield className="w-3 h-3 mr-1" />Verified Pro</Badge>
            </div>
            <div className="flex flex-wrap justify-center gap-4 text-white/70 text-sm">
              <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-gmh-amber text-gmh-amber" />4.8 (65 reviews)</span>
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />Austin, TX</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" />Responds in ~1 hour</span>
            </div>
            <Button onClick={() => navigate(`/circles/connection-payment`)} className="mt-6 bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full px-8 font-semibold">
              Get a Free Quote
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-8">
              <div>
                <h2 className="text-xl font-bold mb-3">About Us</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We are a professional service company dedicated to delivering high-quality work at fair prices.
                  With years of experience, we pride ourselves on customer satisfaction, attention to detail, and reliability.
                </p>
              </div>

              <div>
                <h2 className="text-xl font-bold mb-3">Our Work</h2>
                <div className="grid grid-cols-2 gap-3">
                  {[1,2,3,4].map(n => (
                    <div key={n} className="aspect-video bg-muted rounded-xl flex items-center justify-center text-muted-foreground text-sm">
                      Project Photo {n}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold mb-3">Customer Reviews</h2>
                <div className="space-y-3">
                  {[
                    { name: "Sarah M.", text: "Excellent work! Very professional and on time.", rating: 5 },
                    { name: "Mike R.", text: "Fair pricing and great communication throughout.", rating: 5 },
                    { name: "Lisa K.", text: "Would definitely hire again. Quality results.", rating: 4 },
                  ].map((r, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <div className="flex gap-0.5 mb-2">{Array.from({length: r.rating}).map((_, s) => <Star key={s} className="w-3.5 h-3.5 fill-gmh-amber text-gmh-amber" />)}</div>
                        <p className="text-sm text-foreground/80 mb-1">{r.text}</p>
                        <p className="text-xs text-muted-foreground">— {r.name}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <Card className="sticky top-24">
                <CardContent className="p-5 space-y-4">
                  <h3 className="font-bold">Quick Info</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-gmh-emerald" />Licensed & Insured</div>
                    <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-gmh-emerald" />Free Estimates</div>
                    <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-gmh-emerald" />Satisfaction Guaranteed</div>
                  </div>
                  <Button className="w-full bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full font-semibold">
                    Contact — $2
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
