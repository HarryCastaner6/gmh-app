import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/navigation/Header";
import { Crown, Star, Lock, Eye, EyeOff, Check } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const FoundingMemberPasswordSetup = () => {
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();
  
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (!sessionId) {
      toast.error("Invalid session");
      navigate('/');
      return;
    }
    
    // Fetch user info from session
    fetchSessionInfo();
  }, [sessionId]);

  const fetchSessionInfo = async () => {
    try {
      // Call edge function to get session details
      const { data, error } = await supabase.functions.invoke('get-founding-member-session', {
        body: { session_id: sessionId }
      });

      if (error) throw error;
      
      setUserEmail(data.email);
      setUserName(data.name);
    } catch (error) {
      console.error('Error fetching session:', error);
      toast.error("Unable to load session information");
    }
  };

  const validatePassword = (pwd: string) => {
    if (pwd.length < 8) {
      return "Password must be at least 8 characters";
    }
    if (!/[A-Z]/.test(pwd)) {
      return "Password must contain at least one uppercase letter";
    }
    if (!/[a-z]/.test(pwd)) {
      return "Password must contain at least one lowercase letter";
    }
    if (!/[0-9]/.test(pwd)) {
      return "Password must contain at least one number";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate passwords
    const passwordError = validatePassword(password);
    if (passwordError) {
      toast.error(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      console.log('Creating partner account for:', userEmail);
      
      // Call edge function to create account with password
      const { data, error } = await supabase.functions.invoke('create-founding-member-account', {
        body: { 
          session_id: sessionId,
          password: password 
        }
      });

      if (error) {
        console.error('Account creation edge function error:', error);
        throw error;
      }

      console.log('Account created successfully, signing in user');
      toast.success("Account created! Signing you in...");
      
      // Sign in the user
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: userEmail,
        password: password
      });

      if (signInError) {
        console.error('Sign in error:', signInError);
        throw new Error(`Sign in failed: ${signInError.message}`);
      }

      console.log('Sign in successful, redirecting to payment setup');
      toast.success("Welcome! Setting up your payment details...");
      
      // Wait a moment for auth state to update, then redirect
      setTimeout(() => {
        navigate('/affiliate-payment-setup');
      }, 1000);
      
    } catch (error: any) {
      console.error('Account creation error:', error);
      toast.error(error.message || "Failed to create account. Please contact support at support@getmyselfhelp.com");
    } finally {
      setIsLoading(false);
    }
  };

  const passwordStrength = (pwd: string) => {
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/[a-z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[^A-Za-z0-9]/.test(pwd)) strength++;
    return strength;
  };

  const getStrengthColor = (strength: number) => {
    if (strength <= 1) return "bg-red-500";
    if (strength <= 2) return "bg-orange-500";
    if (strength <= 3) return "bg-yellow-500";
    return "bg-green-500";
  };

  const getStrengthText = (strength: number) => {
    if (strength <= 1) return "Weak";
    if (strength <= 2) return "Fair";
    if (strength <= 3) return "Good";
    return "Strong";
  };

  const strength = passwordStrength(password);

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="min-h-screen pt-32 md:pt-36 pb-16 px-4 flex items-center justify-center">
        <Card className="max-w-2xl w-full mx-auto shadow-elegant border-border">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Crown className="w-10 h-10 text-gmh-amber" />
              <Star className="w-10 h-10 text-gmh-amber" />
            </div>
            <Badge variant="secondary" className="bg-gmh-amber text-white border-gmh-amber mb-4 mx-auto">
              PAYMENT SUCCESSFUL
            </Badge>
            <CardTitle className="text-3xl font-bold text-gmh-slate">
              Create Your Account
            </CardTitle>
            <CardDescription className="text-lg">
              Welcome, {userName}! Set up your password to access your partnership
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Display */}
              <div className="space-y-2">
                <Label className="text-gmh-slate font-medium">Email Address</Label>
                <div className="bg-muted border border-border rounded-lg px-4 py-3 text-gmh-slate">
                  {userEmail}
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gmh-slate font-medium">
                  Create Password *
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-muted border-border pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gmh-slate/60 hover:text-gmh-slate"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                
                {password && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all ${getStrengthColor(strength)}`}
                          style={{ width: `${(strength / 5) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gmh-slate">
                        {getStrengthText(strength)}
                      </span>
                    </div>
                    
                    <div className="text-sm space-y-1">
                      <div className={`flex items-center gap-2 ${password.length >= 8 ? 'text-green-600' : 'text-gray-500'}`}>
                        <Check className="w-4 h-4" />
                        <span>At least 8 characters</span>
                      </div>
                      <div className={`flex items-center gap-2 ${/[A-Z]/.test(password) ? 'text-green-600' : 'text-gray-500'}`}>
                        <Check className="w-4 h-4" />
                        <span>One uppercase letter</span>
                      </div>
                      <div className={`flex items-center gap-2 ${/[a-z]/.test(password) ? 'text-green-600' : 'text-gray-500'}`}>
                        <Check className="w-4 h-4" />
                        <span>One lowercase letter</span>
                      </div>
                      <div className={`flex items-center gap-2 ${/[0-9]/.test(password) ? 'text-green-600' : 'text-gray-500'}`}>
                        <Check className="w-4 h-4" />
                        <span>One number</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-gmh-slate font-medium">
                  Confirm Password *
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-muted border-border pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gmh-slate/60 hover:text-gmh-slate"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-sm text-red-600">Passwords do not match</p>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <Button 
                  type="submit" 
                  disabled={isLoading || !password || !confirmPassword || password !== confirmPassword}
                  className="w-full h-12 text-lg font-semibold bg-gradient-gold hover:shadow-gold transition-all"
                >
                  <Lock className="w-5 h-5 mr-2" />
                  {isLoading ? "Creating Account..." : "Create Account & Continue"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default FoundingMemberPasswordSetup;
