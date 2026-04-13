import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/navigation/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, ArrowRight, Wrench, MapPin, Camera } from 'lucide-react';
import { toast } from 'sonner';

export default function MentorOnboardingNew() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const steps = [
    { num: 1, label: "Business Info" },
    { num: 2, label: "Service Details" },
    { num: 3, label: "Portfolio" },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Progress */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {steps.map((s) => (
              <div key={s.num} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= s.num ? 'bg-gmh-emerald text-white' : 'bg-muted text-muted-foreground'}`}>
                  {step > s.num ? <CheckCircle className="w-4 h-4" /> : s.num}
                </div>
                <span className={`text-sm hidden sm:inline ${step >= s.num ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>{s.label}</span>
                {s.num < 3 && <div className={`w-8 h-0.5 ${step > s.num ? 'bg-gmh-emerald' : 'bg-muted'}`} />}
              </div>
            ))}
          </div>

          {step === 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Wrench className="w-5 h-5 text-gmh-emerald" />Business Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div><label className="text-sm font-medium mb-2 block">Business Name</label><Input placeholder="e.g. Martinez Painting Co." /></div>
                <div><label className="text-sm font-medium mb-2 block">Your Name</label><Input placeholder="Full name" /></div>
                <div><label className="text-sm font-medium mb-2 block">Phone Number</label><Input placeholder="(555) 000-0000" /></div>
                <div><label className="text-sm font-medium mb-2 block">Email</label><Input type="email" placeholder="you@business.com" /></div>
                <Button onClick={() => setStep(2)} className="w-full bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full h-11 font-semibold">
                  Next: Service Details <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </CardContent>
            </Card>
          )}

          {step === 2 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><MapPin className="w-5 h-5 text-gmh-emerald" />Service Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div><label className="text-sm font-medium mb-2 block">Primary Service</label><Input placeholder="e.g. Painting, Plumbing, Remodeling" /></div>
                <div><label className="text-sm font-medium mb-2 block">Description</label><Textarea rows={4} placeholder="Describe your services, specialties, and experience..." /></div>
                <div><label className="text-sm font-medium mb-2 block">Service Area</label><Input placeholder="e.g. Austin, TX and surrounding areas" /></div>
                <div><label className="text-sm font-medium mb-2 block">Years of Experience</label><Input type="number" placeholder="e.g. 10" /></div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(1)} className="flex-1 rounded-full h-11">Back</Button>
                  <Button onClick={() => setStep(3)} className="flex-1 bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full h-11 font-semibold">
                    Next: Portfolio <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 3 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Camera className="w-5 h-5 text-gmh-emerald" />Portfolio Photos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">Upload photos of your past work to attract customers. You can add more later.</p>
                <div className="grid grid-cols-3 gap-3">
                  {[1,2,3,4,5,6].map((n) => (
                    <div key={n} className="aspect-square border-2 border-dashed border-border rounded-xl flex items-center justify-center cursor-pointer hover:border-gmh-emerald/50 transition-colors">
                      <Camera className="w-6 h-6 text-muted-foreground" />
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(2)} className="flex-1 rounded-full h-11">Back</Button>
                  <Button onClick={() => { toast.success("Profile created! Welcome to GMH."); navigate("/dashboard/mentor"); }} className="flex-1 bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full h-11 font-semibold">
                    Complete Setup <CheckCircle className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
