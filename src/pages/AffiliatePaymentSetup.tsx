import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/navigation/Header";
import { Crown, Star, DollarSign, CreditCard, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const AffiliatePaymentSetup = () => {
  const [paymentMethod, setPaymentMethod] = useState("");
  const [accountDetails, setAccountDetails] = useState({
    paypal_email: "",
    bank_account_name: "",
    bank_account_number: "",
    bank_routing_number: "",
    bank_name: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      console.log('Saving affiliate payment details');
      
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("Please log in to continue");
        navigate('/login');
        return;
      }

      console.log('User authenticated, updating payment details for user:', user.id);

      // Update user profile with payment details
      const { error } = await supabase
        .from('profiles')
        .update({
          // Store payment details in a structured format
          // In production, these should be encrypted
          pap_affiliate_id: JSON.stringify({
            payment_method: paymentMethod,
            details: accountDetails,
            setup_completed_at: new Date().toISOString()
          })
        })
        .eq('id', user.id);

      if (error) {
        console.error('Database update error:', error);
        throw error;
      }

      console.log('Payment details saved successfully, redirecting to affiliate dashboard');
      toast.success("Payment details saved! Redirecting to your affiliate dashboard...");
      
      setTimeout(() => {
        navigate('/affiliate');
      }, 1500);
      
    } catch (error: any) {
      console.error('Payment setup error:', error);
      toast.error(error.message || "Failed to save payment details");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="min-h-screen pt-32 md:pt-36 pb-16 px-4 flex items-center justify-center">
        <Card className="max-w-2xl w-full mx-auto shadow-elegant border-border">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Crown className="w-10 h-10 text-gmh-amber" />
              <DollarSign className="w-10 h-10 text-gmh-amber" />
            </div>
            <Badge variant="secondary" className="bg-gmh-amber text-white border-gmh-amber mb-4 mx-auto">
              AFFILIATE PAYMENT SETUP
            </Badge>
            <CardTitle className="text-3xl font-bold text-gmh-slate">
              Set Up Your Payment Details
            </CardTitle>
            <CardDescription className="text-lg">
              Add your payment information to receive your affiliate commissions
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Payment Method Selection */}
              <div className="space-y-2">
                <Label htmlFor="payment-method" className="text-gmh-slate font-medium">
                  Preferred Payment Method *
                </Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod} required>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paypal">PayPal</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="check">Check (Mail)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* PayPal Details */}
              {paymentMethod === "paypal" && (
                <div className="space-y-2">
                  <Label htmlFor="paypal-email" className="text-gmh-slate font-medium">
                    PayPal Email Address *
                  </Label>
                  <Input
                    id="paypal-email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={accountDetails.paypal_email}
                    onChange={(e) => setAccountDetails({ ...accountDetails, paypal_email: e.target.value })}
                    className="bg-muted border-border"
                    required
                  />
                </div>
              )}

              {/* Bank Transfer Details */}
              {paymentMethod === "bank_transfer" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="account-name" className="text-gmh-slate font-medium">
                      Account Holder Name *
                    </Label>
                    <Input
                      id="account-name"
                      type="text"
                      placeholder="Full name on account"
                      value={accountDetails.bank_account_name}
                      onChange={(e) => setAccountDetails({ ...accountDetails, bank_account_name: e.target.value })}
                      className="bg-muted border-border"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="account-number" className="text-gmh-slate font-medium">
                      Account Number *
                    </Label>
                    <Input
                      id="account-number"
                      type="text"
                      placeholder="Account number"
                      value={accountDetails.bank_account_number}
                      onChange={(e) => setAccountDetails({ ...accountDetails, bank_account_number: e.target.value })}
                      className="bg-muted border-border"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="routing-number" className="text-gmh-slate font-medium">
                      Routing Number *
                    </Label>
                    <Input
                      id="routing-number"
                      type="text"
                      placeholder="Routing number"
                      value={accountDetails.bank_routing_number}
                      onChange={(e) => setAccountDetails({ ...accountDetails, bank_routing_number: e.target.value })}
                      className="bg-muted border-border"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bank-name" className="text-gmh-slate font-medium">
                      Bank Name *
                    </Label>
                    <Input
                      id="bank-name"
                      type="text"
                      placeholder="Name of your bank"
                      value={accountDetails.bank_name}
                      onChange={(e) => setAccountDetails({ ...accountDetails, bank_name: e.target.value })}
                      className="bg-muted border-border"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Check Details */}
              {paymentMethod === "check" && (
                <div className="bg-gmh-amber/10 rounded-lg p-4 border border-gmh-amber/20">
                  <p className="text-sm text-gmh-slate">
                    Check payments will be mailed to the address on file in your profile. 
                    Please ensure your profile address is up to date.
                  </p>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-4 flex gap-4">
                <Button 
                  type="submit" 
                  disabled={isLoading || !paymentMethod}
                  className="flex-1 h-12 text-lg font-semibold bg-gradient-gold hover:shadow-gold transition-all"
                >
                  <CreditCard className="w-5 h-5 mr-2" />
                  {isLoading ? "Saving..." : "Save & Continue"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/affiliate')}
                  className="border-gmh-slate text-gmh-slate"
                >
                  Skip for Now
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AffiliatePaymentSetup;
