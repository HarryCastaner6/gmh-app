import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/contexts/ProfileContext";
import { toast } from "sonner";
import { Header } from "@/components/navigation/Header";
import { Eye, EyeOff, ArrowLeft, Wrench, Briefcase, Search } from "lucide-react";
import { PasswordStrengthMeter, isPasswordValid } from "@/components/auth/PasswordStrengthMeter";

const Signup = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { signUp } = useAuth();
  const { setProfileType } = useProfile();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const role = searchParams.get("role") || "customer";
  const isPro = role === "pro";
  const fullNameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fullNameRef.current?.focus();
  }, []);

  const passwordsMatch = password === confirmPassword;
  const passwordMeetsRequirements = isPasswordValid(password);
  const canSubmit =
    fullName.trim() &&
    email.trim() &&
    passwordMeetsRequirements &&
    passwordsMatch &&
    (!isPro || businessName.trim()) &&
    !isLoading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!passwordMeetsRequirements) {
      toast.error("Password doesn't meet the requirements");
      return;
    }
    if (!passwordsMatch) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);

    const metadata: Record<string, any> = {
      full_name: fullName,
      account_type: isPro ? "mentor" : "finder",
      is_mentor: isPro,
      signup_intent: isPro ? "pro" : "customer",
    };

    if (isPro) {
      metadata.business_name = businessName;
      metadata.service_type = serviceType;
    }

    const result = await signUp(email, password, metadata);

    if (result.error) {
      toast.error(result.error.message);
      setIsLoading(false);
    } else {
      if (isPro) {
        setProfileType("mentor");
        toast.success("Account created! Let's set up your business profile.");
        navigate("/mentor-onboarding-new");
      } else {
        setProfileType("finder");
        toast.success("Account created! Welcome to GMH.");
        navigate("/directory");
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <Header />

      <main className="min-h-screen flex items-center justify-center p-4 pt-24">
        <div className="w-full max-w-md bg-white rounded-2xl border border-border shadow-lg p-8 md:p-10">
          {/* Role indicator */}
          <div className="flex justify-center mb-6">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${isPro ? "bg-gmh-emerald/10" : "bg-gmh-sky/10"}`}>
              {isPro ? (
                <Briefcase className="w-7 h-7 text-gmh-emerald" />
              ) : (
                <Search className="w-7 h-7 text-gmh-sky" />
              )}
            </div>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground mb-2">
              {isPro ? "List Your Business" : "Create Your Account"}
            </h1>
            <p className="text-muted-foreground">
              {isPro
                ? "Get found by local customers looking for your services."
                : "Find trusted local service professionals."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="fullName" className="text-sm font-semibold">
                Your Full Name
              </Label>
              <Input
                ref={fullNameRef}
                id="fullName"
                placeholder="John Smith"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>

            {isPro && (
              <>
                <div>
                  <Label htmlFor="businessName" className="text-sm font-semibold">
                    Business Name
                  </Label>
                  <Input
                    id="businessName"
                    placeholder="e.g. Martinez Painting Co."
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                    className="mt-1.5 h-11 rounded-xl"
                  />
                </div>
                <div>
                  <Label htmlFor="serviceType" className="text-sm font-semibold">
                    Primary Service
                  </Label>
                  <select
                    id="serviceType"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="mt-1.5 w-full h-11 rounded-xl border border-border bg-background px-3 text-sm"
                  >
                    <option value="">Select your service...</option>
                    <option value="painting">Painting</option>
                    <option value="plumbing">Plumbing</option>
                    <option value="electrical">Electrical</option>
                    <option value="remodeling">Remodeling</option>
                    <option value="landscaping">Landscaping</option>
                    <option value="roofing">Roofing</option>
                    <option value="cleaning">Cleaning</option>
                    <option value="hvac">HVAC</option>
                    <option value="flooring">Flooring</option>
                    <option value="moving">Moving</option>
                    <option value="handyman">Handyman</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <Label htmlFor="email" className="text-sm font-semibold">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-sm font-semibold">
                Password
              </Label>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  className="h-11 rounded-xl pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <PasswordStrengthMeter password={password} />
            </div>

            <div>
              <Label htmlFor="confirmPassword" className="text-sm font-semibold">
                Confirm Password
              </Label>
              <div className="relative mt-1.5">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className={`h-11 rounded-xl pr-10 ${confirmPassword && !passwordsMatch ? "border-destructive" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {confirmPassword && !passwordsMatch && (
                <p className="text-xs text-destructive mt-1">Passwords do not match</p>
              )}
            </div>

            <Button
              type="submit"
              className={`w-full h-12 rounded-xl font-bold text-base text-white ${isPro ? "bg-gmh-emerald hover:bg-gmh-emerald-dark" : "bg-gmh-sky hover:bg-gmh-sky-dark"}`}
              disabled={!canSubmit}
            >
              {isLoading
                ? "Creating Account..."
                : isPro
                ? "Create Business Account"
                : "Create Account"}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Free during beta — no fees or charges
            </p>
          </form>

          <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between">
            <button
              onClick={() => navigate("/get-started")}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <p className="text-sm text-muted-foreground">
              Have an account?{" "}
              <Link to="/login" className="text-gmh-emerald font-medium hover:underline">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Signup;
