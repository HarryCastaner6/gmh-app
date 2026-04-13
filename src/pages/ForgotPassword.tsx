import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Mail, Clock } from "lucide-react";

const COOLDOWN_SECONDS = 60; // 1 minute cooldown between requests

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const { toast } = useToast();

  // Check for existing cooldown on mount
  useEffect(() => {
    const lastAttempt = localStorage.getItem('password_reset_last_attempt');
    if (lastAttempt) {
      const elapsed = Math.floor((Date.now() - parseInt(lastAttempt)) / 1000);
      const remaining = COOLDOWN_SECONDS - elapsed;
      if (remaining > 0) {
        setCooldownRemaining(remaining);
      }
    }
  }, []);

  // Countdown timer
  useEffect(() => {
    if (cooldownRemaining > 0) {
      const timer = setTimeout(() => {
        setCooldownRemaining(cooldownRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldownRemaining]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check cooldown
    if (cooldownRemaining > 0) {
      toast({
        variant: "destructive",
        title: "Please wait",
        description: `You can request another reset in ${cooldownRemaining} seconds.`,
      });
      return;
    }

    setIsLoading(true);

    try {
      // Set cooldown immediately to prevent rapid retries
      localStorage.setItem('password_reset_last_attempt', Date.now().toString());
      setCooldownRemaining(COOLDOWN_SECONDS);

      // Use our custom edge function that generates the link and sends via Gmail SMTP
      const { data, error } = await supabase.functions.invoke('generate-password-reset', {
        body: {
          email,
          redirectTo: 'https://getmyselfhelp.com/reset-password',
        }
      });

      // Handle errors - for non-2xx responses, supabase returns error with context
      if (error) {
        let errorBody: { error?: string } | null = null;
        
        // Try to parse the error response body from error.context
        try {
          if (error.context && typeof error.context.json === 'function') {
            errorBody = await error.context.json();
          }
        } catch (e) {
          // Could not parse error body
        }
        
        // Check if this is an "account not found" error
        const errorMessage = errorBody?.error || error.message || '';
        if (errorMessage.includes('No account found') || errorMessage.includes('not found') || errorMessage.includes('user_not_found')) {
          localStorage.removeItem('password_reset_last_attempt');
          setCooldownRemaining(0);
          
          toast({
            variant: "destructive",
            title: "Account not found",
            description: "No account found with this email address. Please check your email or create a new account.",
          });
          return;
        }
        
        // Handle rate limit specifically
        if (errorMessage.toLowerCase().includes('rate limit') || 
            errorMessage.toLowerCase().includes('too many requests')) {
          toast({
            variant: "destructive",
            title: "Too many requests",
            description: "Please wait a few minutes before trying again.",
          });
          setCooldownRemaining(300);
          localStorage.setItem('password_reset_last_attempt', (Date.now() + 240000).toString());
          return;
        }
        
        throw new Error(errorBody?.error || error.message || 'Failed to send reset email');
      }

      // Handle any error in data (shouldn't happen for success responses)
      if (data?.error) {
        throw new Error(data.error);
      }

      setIsSubmitted(true);
      toast({
        title: "Reset link sent",
        description: "Check your email for a password reset link. It should arrive within 1-2 minutes.",
      });
    } catch (error: any) {
      // Reset cooldown on non-rate-limit errors so user can try again
      if (!error.message?.toLowerCase().includes('rate limit')) {
        localStorage.removeItem('password_reset_last_attempt');
        setCooldownRemaining(0);
      }
      
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to send reset email. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const canSubmit = cooldownRemaining === 0 && !isLoading && email.length > 0;

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <Card className="shadow-card border-border">
            <CardHeader className="space-y-1 text-center">
              <CardTitle className="text-2xl font-bold text-gmh-slate">
                Forgot Password?
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Enter your email address and we'll send you a link to reset your password
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!isSubmitted ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gmh-slate font-medium">
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12 bg-muted border-border"
                    />
                  </div>

                  {cooldownRemaining > 0 && (
                    <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
                      <Clock className="h-4 w-4 flex-shrink-0" />
                      <span>Please wait {cooldownRemaining} seconds before requesting another reset.</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="hero"
                    size="lg"
                    className="w-full"
                    disabled={!canSubmit}
                  >
                    {isLoading ? "Sending..." : cooldownRemaining > 0 ? `Wait ${cooldownRemaining}s` : "Send Reset Link"}
                  </Button>

                  <div className="text-center">
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 text-gmh-amber hover:text-gmh-amber-dark text-sm font-medium"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Login
                    </Link>
                  </div>
                </form>
              ) : (
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-gmh-amber/10 rounded-full flex items-center justify-center mx-auto">
                    <Mail className="w-8 h-8 text-gmh-amber" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gmh-slate mb-2">
                      Check your email
                    </h3>
                    <p className="text-muted-foreground mb-2">
                      We've sent a password reset link to <strong>{email}</strong>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      It should arrive within 1-2 minutes. Check your spam folder if you don't see it.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Button
                      variant="hero"
                      size="lg"
                      className="w-full"
                      onClick={() => window.open('https://mail.google.com', '_blank')}
                    >
                      Open Email
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full"
                      onClick={() => {
                        setIsSubmitted(false);
                        setEmail("");
                      }}
                      disabled={cooldownRemaining > 0}
                    >
                      {cooldownRemaining > 0 ? `Resend in ${cooldownRemaining}s` : "Try a different email"}
                    </Button>
                    <Link to="/login">
                      <Button variant="ghost" size="lg" className="w-full">
                        Back to Login
                      </Button>
                    </Link>
                  </div>
                  
                  <div className="pt-4 border-t border-border">
                    <p className="text-sm text-muted-foreground">
                      Still having trouble?{" "}
                      <Link to="/contact" className="text-gmh-amber hover:underline">
                        Contact Support
                      </Link>
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <FooterSection />
    </div>
  );
}
