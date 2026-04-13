import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Link2, Mail, Send, CheckCircle, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const AffiliateLinkRequest = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      // Use backend function to avoid RLS issues and ensure affiliate setup
      const { data: finderData, error: finderError } = await supabase.functions.invoke('affiliate-link-finder', {
        body: { email },
      });

      if (finderError) {
        console.error('Affiliate link finder error:', finderError);
        const message = (finderError as any)?.message || 'Unable to fetch affiliate info.';
        toast.error(message);
        setIsLoading(false);
        return;
      }

      const { affiliate_link, full_name, referral_code } = (finderData || {}) as {
        affiliate_link: string;
        full_name?: string;
        referral_code: string;
      };

      if (!affiliate_link || !referral_code) {
        toast.error('Could not generate affiliate link. Please contact support.');
        setIsLoading(false);
        return;
      }

      // Trigger GoHighLevel webhook with affiliate link
      const { error: webhookError } = await supabase.functions.invoke('send-affiliate-link-webhook', {
        body: {
          email,
          name: full_name,
          affiliate_link,
        },
      });

      if (webhookError) {
        console.error('Affiliate webhook error:', webhookError);
        // Non-blocking: proceed to email even if webhook fails
      }

      // Send email with affiliate link
      const { error: emailError } = await supabase.functions.invoke('send-affiliate-link', {
        body: {
          email,
          name: full_name,
          affiliate_link,
          referral_code,
        },
      });

      if (emailError) {
        console.error('Email error:', emailError);
        toast.success("Here's your affiliate link (email send failed):");
        toast.info(affiliate_link);
      } else {
        toast.success('Your affiliate link has been sent to your email!');
      }

      setIsSubmitted(true);
    } catch (error: any) {
      console.error('Affiliate link request error:', error);
      toast.error(error.message || 'Failed to send affiliate link. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex flex-col">
      <Header />
      
      <main className="flex-1 pt-32 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-elegant border-border">
            <CardHeader className="text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Link2 className="w-12 h-12 text-gmh-amber" />
              </div>
              <CardTitle className="text-3xl font-bold text-gmh-slate">
                Get Your Affiliate Link
              </CardTitle>
              <CardDescription className="text-lg">
                Enter your email to receive your personalized affiliate link
              </CardDescription>
            </CardHeader>

            <CardContent>
              {!isSubmitted ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gmh-slate font-medium">
                      Email Address *
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gmh-slate/50" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="your.email@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="bg-muted border-border pl-10"
                        required
                      />
                    </div>
                    <p className="text-sm text-gmh-slate/60">
                      We'll send your unique affiliate link to this email address
                    </p>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gmh-slate mb-2">How it works:</h4>
                    <ul className="space-y-2 text-sm text-gmh-slate/80">
                      <li className="flex items-start gap-2">
                        <span className="text-gmh-amber font-bold">1.</span>
                        Enter your email address (must be registered with Get Myself Help)
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-gmh-amber font-bold">2.</span>
                        Receive your personalized affiliate link via email
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-gmh-amber font-bold">3.</span>
                        Share your link and earn commissions on referrals
                      </li>
                    </ul>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={isLoading || !email}
                    className="w-full h-12 text-lg font-semibold bg-gradient-gold hover:shadow-gold transition-all"
                  >
                    <Send className="w-5 h-5 mr-2" />
                    {isLoading ? "Sending..." : "Send My Affiliate Link"}
                  </Button>
                </form>
              ) : (
                <div className="text-center py-8 space-y-4">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                  <h3 className="text-2xl font-bold text-gmh-slate">Check Your Email!</h3>
                  <p className="text-gmh-slate/70">
                    We've sent your affiliate link to <strong>{email}</strong>
                  </p>
                  <p className="text-sm text-gmh-slate/60">
                    Didn't receive it? Check your spam folder or try again in a few minutes.
                  </p>
                  <Button 
                    onClick={() => {
                      setIsSubmitted(false);
                      setEmail("");
                    }}
                    variant="outline"
                    className="border-gmh-amber text-gmh-slate hover:bg-gmh-amber/10"
                  >
                    Send Another Link
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* CTA for new affiliates */}
          <div className="mt-8 text-center p-6 bg-muted/50 rounded-xl border border-border">
            <UserPlus className="w-10 h-10 text-gmh-amber mx-auto mb-3" />
            <h3 className="text-xl font-semibold text-gmh-slate mb-2">
              Want to become an affiliate?
            </h3>
            <p className="text-gmh-slate/70 mb-4">
              Register on Get Myself Help to get started with our affiliate program
            </p>
            <Button 
              asChild
              className="bg-gradient-gold hover:shadow-gold transition-all"
            >
              <Link to="/signup">
                Register on FYM Here
              </Link>
            </Button>
          </div>
        </div>
      </main>

      <FooterSection />
    </div>
  );
};

export default AffiliateLinkRequest;
