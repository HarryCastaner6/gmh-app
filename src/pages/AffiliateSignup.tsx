import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Header } from "@/components/navigation/Header";
import { DollarSign, TrendingUp, Users, Target, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const AffiliateSignup = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    website: "",
    socialMedia: "",
    experience: "",
    audience: "",
    marketingMethods: "",
    expectedReferrals: "",
    whyInterested: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Store affiliate application in database
      const { error } = await supabase.from('affiliate_applications').insert([{
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        website: formData.website,
        social_media: formData.socialMedia,
        experience: formData.experience,
        audience_size: formData.audience,
        marketing_methods: formData.marketingMethods,
        expected_referrals: formData.expectedReferrals,
        why_interested: formData.whyInterested,
        status: 'pending'
      }]);

      if (error) throw error;

      setSubmitted(true);
      toast.success("Application submitted successfully! We'll review and get back to you soon.");
    } catch (error) {
      console.error('Error submitting application:', error);
      toast.error("Failed to submit application. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        <main className="pt-32 pb-20">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="bg-white rounded-2xl shadow-elegant p-12">
              <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
              <h1 className="text-4xl font-bold text-purple-800 mb-4">Application Submitted! 🎉</h1>
              <p className="text-xl text-purple-700 mb-6">
                Thank you for your interest in our affiliate program.
              </p>
              <div className="bg-purple-50 rounded-xl p-6 mb-8">
                <h3 className="font-bold text-purple-800 mb-2">What's Next?</h3>
                <ul className="text-left text-purple-700 space-y-2">
                  <li>✅ Application received and under review</li>
                  <li>📧 You'll hear from us within 5-7 business days</li>
                  <li>🚀 If approved, you'll get dashboard access & materials</li>
                  <li>💰 Start earning commissions immediately after approval</li>
                </ul>
              </div>
              <Button 
                onClick={() => navigate('/')}
                className="bg-purple-500 hover:bg-purple-600 text-white text-lg px-8 py-3"
              >
                Return to Home
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="pt-32 md:pt-36 pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <DollarSign className="w-8 h-8 text-purple-500" />
              <Badge className="bg-purple-500 text-white text-lg px-4 py-2">
                Affiliate Program
              </Badge>
            </div>
            <h1 className="text-4xl font-bold text-gmh-slate mb-4">
              Join Our Affiliate Program
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Earn competitive commissions by referring others to Get Myself Help. 
              Help us build the future of mentorship while building your income.
            </p>
          </div>

          {/* Benefits */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
              <TrendingUp className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <h3 className="font-semibold text-purple-800">High Commissions</h3>
              <p className="text-sm text-purple-700">Up to 30% on referrals</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
              <Users className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <h3 className="font-semibold text-purple-800">Marketing Support</h3>
              <p className="text-sm text-purple-700">Materials & training provided</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
              <Target className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <h3 className="font-semibold text-purple-800">Performance Bonuses</h3>
              <p className="text-sm text-purple-700">Extra rewards for top performers</p>
            </div>
          </div>

          <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50 shadow-elegant">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-purple-800 text-center">
                Affiliate Application
              </CardTitle>
              <CardDescription className="text-center text-purple-700">
                Tell us about yourself and your audience to get started
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fullName" className="text-purple-800 font-semibold">
                      Full Name *
                    </Label>
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      placeholder="Enter your full name"
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-purple-800 font-semibold">
                      Email Address *
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="Enter your email"
                      required
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone" className="text-purple-800 font-semibold">
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="Enter your phone number"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="website" className="text-purple-800 font-semibold">
                      Website/Blog
                    </Label>
                    <Input
                      id="website"
                      value={formData.website}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      placeholder="https://yourwebsite.com"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="socialMedia" className="text-purple-800 font-semibold">
                    Social Media Profiles
                  </Label>
                  <Input
                    id="socialMedia"
                    value={formData.socialMedia}
                    onChange={(e) => handleInputChange('socialMedia', e.target.value)}
                    placeholder="LinkedIn, Twitter, Instagram, etc."
                    className="mt-1"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="experience" className="text-purple-800 font-semibold">
                      Affiliate Experience *
                    </Label>
                    <Select onValueChange={(value) => handleInputChange('experience', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select your experience level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner (0-1 years)</SelectItem>
                        <SelectItem value="intermediate">Intermediate (2-5 years)</SelectItem>
                        <SelectItem value="experienced">Experienced (5+ years)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="audience" className="text-purple-800 font-semibold">
                      Audience Size *
                    </Label>
                    <Select onValueChange={(value) => handleInputChange('audience', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select audience size" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="small">Small (Under 1K)</SelectItem>
                        <SelectItem value="medium">Medium (1K-10K)</SelectItem>
                        <SelectItem value="large">Large (10K-100K)</SelectItem>
                        <SelectItem value="huge">Huge (100K+)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="marketingMethods" className="text-purple-800 font-semibold">
                    Marketing Methods *
                  </Label>
                  <Textarea
                    id="marketingMethods"
                    value={formData.marketingMethods}
                    onChange={(e) => handleInputChange('marketingMethods', e.target.value)}
                    placeholder="How do you plan to promote FYM? (social media, email, content marketing, etc.)"
                    rows={3}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="expectedReferrals" className="text-purple-800 font-semibold">
                    Expected Monthly Referrals
                  </Label>
                  <Select onValueChange={(value) => handleInputChange('expectedReferrals', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Estimate your monthly referrals" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-5">1-5 referrals</SelectItem>
                      <SelectItem value="6-20">6-20 referrals</SelectItem>
                      <SelectItem value="21-50">21-50 referrals</SelectItem>
                      <SelectItem value="50+">50+ referrals</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="whyInterested" className="text-purple-800 font-semibold">
                    Why are you interested in promoting FYM? *
                  </Label>
                  <Textarea
                    id="whyInterested"
                    value={formData.whyInterested}
                    onChange={(e) => handleInputChange('whyInterested', e.target.value)}
                    placeholder="Tell us why you want to be part of our affiliate program..."
                    rows={4}
                    required
                    className="mt-1"
                  />
                </div>

                <Button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold py-3 text-lg"
                >
                  {isLoading ? "Submitting Application..." : "Apply to Affiliate Program"}
                </Button>
              </form>

              <div className="mt-6 p-4 bg-purple-100 rounded-lg">
                <p className="text-sm text-purple-800 text-center">
                  <strong>Next Steps:</strong> We'll review your application within 5-7 business days. 
                  If approved, you'll receive your affiliate dashboard access and marketing materials.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default AffiliateSignup;