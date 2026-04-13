import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEventRSVP } from "@/hooks/useEventRSVP";
import { CheckCircle, Calendar, Users } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const FYMAccessRSVP = () => {
  const { createRSVP, loading } = useEventRSVP();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    email: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.full_name || !formData.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in your name and email address.",
        variant: "destructive"
      });
      return;
    }

    const success = await createRSVP({
      event_id: "fym-platform-access-sept16",
      email: formData.email,
      full_name: formData.full_name,
      additional_info: "RSVP – Sept 24"
    });

    if (success) {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        <main className="pt-32 pb-20">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="bg-white rounded-2xl shadow-elegant p-12">
              <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
              <h1 className="text-4xl font-bold text-gmh-slate mb-4">You're All Set! 🎉</h1>
              <p className="text-xl text-gmh-slate/80 mb-6">
                You'll receive access to Get Myself Help on November 9th.
              </p>
              <div className="bg-muted rounded-xl p-6 mb-8">
                <h3 className="font-bold text-gmh-slate mb-2">What's Next?</h3>
                <ul className="text-left text-gmh-slate/80 space-y-2">
                  <li>✅ You're registered for early access</li>
                  <li>📅 Platform access begins November 9th, 2025</li>
                  <li>📬 Login details will be sent to {formData.email}</li>
                  <li>🚀 Start your mentorship journey on launch day!</li>
                </ul>
              </div>
              <Button 
                variant="navy"
                onClick={() => window.location.href = '/'}
                className="text-lg px-8 py-3"
              >
                Return to Home
              </Button>
            </div>
          </div>
        </main>
        <FooterSection />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-32 pb-12 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-gmh-slate/95 to-black/90"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight">
              FREE ACCESS
            </h1>
          </div>
          <p className="text-xl text-muted mb-6">
            Get Free Access to Get Myself Help Platform
          </p>
          <div className="text-gmh-amber text-lg font-semibold">
            🚀 Starting November 9, 2025 🚀
          </div>
        </div>
      </section>

      <main className="pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Platform Details */}
            <Card className="border-2 border-gmh-amber/20 shadow-elegant">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-gmh-slate flex items-center">
                  <Calendar className="w-6 h-6 text-gmh-amber mr-2" />
                  Platform Access
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-gradient-to-r from-gmh-slate to-gmh-slate-light text-white p-6 rounded-xl">
                  <h3 className="text-2xl font-bold mb-4">Get Myself Help</h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <Calendar className="w-5 h-5 text-gmh-amber mr-3" />
                      <span>Launch Date: November 9, 2025</span>
                    </div>
                    <div className="flex items-center">
                      <Users className="w-5 h-5 text-gmh-amber mr-3" />
                      <span>Free Early Access for RSVP Members</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-gmh-slate mb-3">What You'll Get:</h4>
                  <ul className="space-y-2 text-gmh-slate/80">
                    <li className="flex items-start">
                      <span className="text-gmh-amber mr-2">⚡</span>
                      Full access to Get Myself Help platform
                    </li>
                    <li className="flex items-start">
                      <span className="text-gmh-amber mr-2">⚡</span>
                      AI-powered mentor matching system
                    </li>
                    <li className="flex items-start">
                      <span className="text-gmh-amber mr-2">⚡</span>
                      Connect with verified industry mentors
                    </li>
                    <li className="flex items-start">
                      <span className="text-gmh-amber mr-2">⚡</span>
                      Access to exclusive learning resources
                    </li>
                    <li className="flex items-start">
                      <span className="text-gmh-amber mr-2">⚡</span>
                      Early member community privileges
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* RSVP Form */}
            <Card className="border-2 border-gmh-slate/20 shadow-elegant">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-gmh-slate">
                  Get Free Access
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-gmh-slate font-semibold">
                      Full Name *
                    </Label>
                    <Input
                      id="name"
                      value={formData.full_name}
                      onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                      placeholder="Enter your full name"
                      className="mt-1"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="email" className="text-gmh-slate font-semibold">
                      Email Address *
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="Enter your email address"
                      className="mt-1"
                      required
                    />
                  </div>
                  
                  <Button 
                    type="submit"
                    disabled={loading}
                    className="w-full text-lg py-3"
                    variant="gold-glow"
                    size="lg"
                  >
                    {loading ? "Processing..." : "🚀 Get Free Access"}
                  </Button>
                </form>

                <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-gmh-slate/70 text-center">
                    By signing up, you'll receive free access to Get Myself Help starting November 9th. 
                    We respect your privacy and won't spam you.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <FooterSection />
    </div>
  );
};

export default FYMAccessRSVP;