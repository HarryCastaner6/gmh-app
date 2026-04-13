import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { EnhancedRSVPForm } from "@/components/alpha/EnhancedRSVPForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, MapPin, Users, Star } from "lucide-react";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const Sept16RSVP = () => {
  const [rsvpSuccess, setRsvpSuccess] = useState(false);
  const [positionInLine, setPositionInLine] = useState<number | null>(null);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    // Track referral if ref parameter exists
    const ref = searchParams.get('ref');
    if (ref) {
      console.log('RSVP page loaded with referral:', ref);
      // Store in session/local storage for form submission
      sessionStorage.setItem('fym_referral', ref);
      localStorage.setItem('fym_referral', ref);
    }
  }, [searchParams]);

  const handleRSVPSuccess = async (data: { positionInLine?: number }) => {
    setRsvpSuccess(true);
    setPositionInLine(data.positionInLine || null);
    
    // Track conversion if referral exists
    const ref = searchParams.get('ref') || sessionStorage.getItem('fym_referral') || localStorage.getItem('fym_referral');
    if (ref) {
      try {
        await supabase.functions.invoke('track-affiliate-conversion', {
          body: {
            referralCode: ref,
            conversionType: 'rsvp',
            conversionValue: 0 // No monetary value for RSVP
          }
        });
        console.log('Conversion tracked for referral:', ref);
      } catch (error) {
        console.error('Failed to track conversion:', error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-32 pb-12 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-gmh-slate/95 to-black/90"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight mb-8">
            FIND YOUR MENTOR
          </h1>
          <p className="text-xl text-muted mb-6">
            Reserve Your Spot - Join the Revolution
          </p>
          <div className="text-gmh-amber text-lg font-semibold">
            🎪 Secure Your Access Today 🎪
          </div>
        </div>
      </section>

      <main className="pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Event Details - Left Column */}
            <div className="lg:col-span-1">
              <Card className="border-2 border-gmh-amber/20 shadow-elegant sticky top-8">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-gmh-slate flex items-center">
                    <Calendar className="w-6 h-6 text-gmh-amber mr-2" />
                    Event Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  
                  <div className="bg-gradient-to-r from-gmh-slate to-gmh-slate-light text-white p-6 rounded-xl">
                    <h3 className="text-xl font-bold mb-4">Join Get Myself Help</h3>
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <Calendar className="w-5 h-5 text-gmh-amber mr-3" />
                        <span>Early Access Available</span>
                      </div>
                      <div className="flex items-center">
                        <MapPin className="w-5 h-5 text-gmh-amber mr-3" />
                        <span>Virtual Platform</span>
                      </div>
                      <div className="flex items-center">
                        <Users className="w-5 h-5 text-gmh-amber mr-3" />
                        <span>Exclusive Community Access</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-gmh-slate mb-3">What You'll Get:</h4>
                    <ul className="space-y-2 text-gmh-slate/80">
                      <li className="flex items-start">
                        <Star className="text-gmh-amber mr-2 mt-0.5 w-4 h-4" />
                        Priority access to the platform
                      </li>
                      <li className="flex items-start">
                        <Star className="text-gmh-amber mr-2 mt-0.5 w-4 h-4" />
                        Connect with verified mentors
                      </li>
                      <li className="flex items-start">
                        <Star className="text-gmh-amber mr-2 mt-0.5 w-4 h-4" />
                        Founding member benefits
                      </li>
                      <li className="flex items-start">
                        <Star className="text-gmh-amber mr-2 mt-0.5 w-4 h-4" />
                        Exclusive community access
                      </li>
                      <li className="flex items-start">
                        <Star className="text-gmh-amber mr-2 mt-0.5 w-4 h-4" />
                        Early feature announcements
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* RSVP Form - Right Column */}
            <div className="lg:col-span-2">
              <EnhancedRSVPForm onSuccess={handleRSVPSuccess} />
            </div>
          </div>
        </div>
      </main>

      <FooterSection />
    </div>
  );
};

export default Sept16RSVP;