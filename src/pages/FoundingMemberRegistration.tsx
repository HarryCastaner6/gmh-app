import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/navigation/Header";
import { Crown, Star, Mail, User, Calendar, Check } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface RegistrationData {
  fullName: string;
  email: string;
  phone: string;
  interestedServices: string[];
  referredBy: string;
}

const FoundingMemberRegistration = () => {
  const [formData, setFormData] = useState<RegistrationData>({
    fullName: '',
    email: '',
    phone: '',
    interestedServices: [],
    referredBy: ''
  });
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [referrerName, setReferrerName] = useState<string>('');

  useEffect(() => {
    const fetchReferrerName = async (email: string) => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('email', email)
          .maybeSingle();
        
        if (!error && data?.full_name) {
          setReferrerName(data.full_name);
          setFormData(prev => ({ ...prev, referredBy: data.full_name }));
        } else {
          setReferrerName(email); // Fallback to email if name not found
          setFormData(prev => ({ ...prev, referredBy: email }));
        }
      } catch (error) {
        console.error('Error fetching referrer name:', error);
        setReferrerName(email);
        setFormData(prev => ({ ...prev, referredBy: email }));
      }
    };

    // Capture referral code from URL
    const refParam = searchParams.get('ref');
    if (refParam) {
      console.log('📎 Captured partner referral code:', refParam);
      setReferralCode(refParam);
      fetchReferrerName(refParam);
      sessionStorage.setItem('fym_founding_referral_code', refParam);
      localStorage.setItem('fym_founding_referral_code', refParam);
      
      toast.success("Referral tracked! You're signing up through a special referral link.");
    } else {
      // Check storage for existing referral
      const storedRef = sessionStorage.getItem('fym_founding_referral_code') || localStorage.getItem('fym_founding_referral_code');
      if (storedRef) {
        setReferralCode(storedRef);
        fetchReferrerName(storedRef);
      }
    }
  }, [searchParams]);

  const services = [
    'Mentorship Platform Access',
    'VIP Inner Circle Membership',
    'Affiliate Program Benefits',
    'Event & Course Hosting Credits',
    'Priority Support & Features'
  ];

  const toggleService = (service: string) => {
    setFormData(prev => ({
      ...prev,
      interestedServices: prev.interestedServices.includes(service)
        ? prev.interestedServices.filter(s => s !== service)
        : [...prev.interestedServices, service]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('Founding member form submitted', { 
      name: formData.fullName, 
      email: formData.email,
      hasReferral: !!referralCode 
    });
    
    // Enhanced validation
    if (!formData.fullName.trim() || !formData.email.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }

    // Create checkout session with referral code
    try {
      toast.loading("Creating secure checkout session...");
      
      console.log('Calling create-founding-member-checkout edge function');
      
      const { data, error } = await supabase.functions.invoke('create-founding-member-checkout', {
        body: {
          userInfo: formData,
          referralCode: referralCode
        }
      });

      if (error) {
        console.error('Edge function error:', error);
        throw error;
      }

      console.log('Checkout session created successfully:', data);

      if (data?.url) {
        console.log('Redirecting to Stripe checkout:', data.url);
        toast.success('Redirecting to secure payment...');
        
        // Redirect to Stripe checkout
        setTimeout(() => {
          window.location.href = data.url;
        }, 500);
      } else {
        console.error('No checkout URL returned from edge function');
        toast.error('Failed to create checkout session - no URL returned');
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Failed to initiate checkout. Please try again or contact support.');
    }
  };


  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="min-h-screen pt-32 lg:pt-36 pb-16 px-4">
        <div className="max-w-3xl mx-auto">
          <Card className="shadow-elegant border-border">
            <CardHeader className="text-center pb-6">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Crown className="w-10 h-10 text-gmh-amber" />
                <Star className="w-10 h-10 text-gmh-amber" />
              </div>
                <Badge variant="secondary" className="bg-gmh-amber/20 text-gmh-amber border-gmh-amber/40 mb-4">
                EXCLUSIVE OPPORTUNITY - Opens September 24th
              </Badge>
              <CardTitle className="text-3xl font-bold text-gmh-slate mb-2">
                Register for Partnership
              </CardTitle>
              <CardDescription className="text-lg">
                Join as a Partner for $1,497 (introductory price) - exclusive lifetime benefits and priority access.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-8">
                
                {/* Contact Information */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-gmh-amber/10 p-2 rounded-lg">
                      <User className="w-6 h-6 text-gmh-amber" />
                    </div>
                    <h3 className="text-xl font-semibold text-gmh-slate">Contact Information</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="fullName" className="text-gmh-slate font-medium">Full Name *</Label>
                      <Input
                        id="fullName"
                        placeholder="Enter your full name"
                        value={formData.fullName}
                        onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                        className="bg-muted border-border"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="email" className="text-gmh-slate font-medium">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your.email@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="bg-muted border-border"
                        required
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <Label htmlFor="phone" className="text-gmh-slate font-medium">Phone Number (Optional)</Label>
                      <Input
                        id="phone"
                        placeholder="+1 (555) 123-4567"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="bg-muted border-border"
                      />
                    </div>

                    {referralCode && (
                      <div className="md:col-span-2">
                        <Label htmlFor="referredBy" className="text-gmh-slate font-medium">Referred By</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            id="referredBy"
                            value={formData.referredBy}
                            readOnly
                            className="bg-green-50 border-green-200 text-green-800 font-medium"
                          />
                          <Badge className="bg-green-500 text-white">
                            <Check className="w-3 h-3 mr-1" />
                            Tracked
                          </Badge>
                        </div>
                        <p className="text-xs text-green-600 mt-1">
                          ✓ This referral will be credited to the referring member
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Interested Services */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-gmh-amber/10 p-2 rounded-lg">
                      <Star className="w-6 h-6 text-gmh-amber" />
                    </div>
                    <h3 className="text-xl font-semibold text-gmh-slate">Areas of Interest (Optional)</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {services.map((service) => (
                      <div 
                        key={service} 
                        onClick={() => toggleService(service)}
                        className={`p-4 rounded-xl cursor-pointer transition-all border ${
                          formData.interestedServices.includes(service)
                            ? 'bg-gmh-amber/10 border-gmh-amber/30'
                            : 'bg-muted border-border hover:border-gmh-amber/20'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-4 rounded border-2 ${
                            formData.interestedServices.includes(service)
                              ? 'bg-gmh-amber border-gmh-amber'
                              : 'border-gray-300'
                          }`}>
                            {formData.interestedServices.includes(service) && (
                              <Check className="w-3 h-3 text-white ml-0.5 mt-0.5" />
                            )}
                          </div>
                          <span className="text-sm font-medium text-gmh-slate">{service}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-6 border-t border-border">
                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg font-semibold bg-gradient-gold hover:shadow-gold transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <Crown className="w-5 h-5" />
                      Pay $1,497 - Become Partner
                    </div>
                  </Button>

                  <p className="text-center text-sm text-muted-foreground mt-4">
                    Secure payment processed by Stripe. Your partnership will be activated immediately after payment.
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default FoundingMemberRegistration;