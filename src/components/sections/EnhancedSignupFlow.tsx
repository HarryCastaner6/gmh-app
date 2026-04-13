import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Header } from "@/components/navigation/Header";
import { Crown, Star, Users, MapPin, DollarSign, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ProfileAvatar } from "@/components/ui/profile-avatar";


const EnhancedSignupFlow = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<'male' | 'female' | ''>('');
  const [isLoading, setIsLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const flow = searchParams.get('flow') || 'finder';


  const getFlowConfig = () => {
    switch (flow) {
      case 'finder':
        return {
          title: 'Start as Finder',
          description: 'Create your private profile and begin your growth journey',
          icon: Users,
          color: 'amber',
          badge: 'Free',
          bgGradient: 'from-amber-50 to-orange-50',
          borderColor: 'border-amber-200',
          iconBg: 'bg-amber-500',
          buttonColor: 'bg-amber-500 hover:bg-amber-600'
        };
      case 'mentor':
        return {
          title: 'Become a Mentor',
          description: 'Share your expertise with a verified public profile',
          icon: Users,
          color: 'blue',
          badge: 'Premium',
          bgGradient: 'from-blue-50 to-indigo-50',
          borderColor: 'border-blue-200',
          iconBg: 'bg-blue-500',
          buttonColor: 'bg-blue-500 hover:bg-blue-600'
        };
      case 'founding-member':
        return {
          title: 'Join as Partner',
          description: 'Exclusive lifetime access with VIP benefits',
          icon: Crown,
          color: 'gold',
          badge: 'Exclusive',
          bgGradient: 'from-gmh-amber/10 to-gmh-slate/5',
          borderColor: 'border-gmh-amber',
          iconBg: 'bg-gradient-to-br from-gmh-amber to-yellow-500',
          buttonColor: 'bg-gradient-to-r from-gmh-amber to-yellow-500 hover:from-gmh-amber/90'
        };
      case 'location-partner':
        return {
          title: 'Location Partner Application',
          description: 'Represent GMH in your region with exclusive rights',
          icon: MapPin,
          color: 'green',
          badge: 'Partnership',
          bgGradient: 'from-green-50 to-emerald-50',
          borderColor: 'border-green-200',
          iconBg: 'bg-green-500',
          buttonColor: 'bg-green-500 hover:bg-green-600'
        };
      default:
        return {
          title: 'Sign Up',
          description: 'Create your account to get started',
          icon: Users,
          color: 'blue',
          badge: 'Free',
          bgGradient: 'from-blue-50 to-indigo-50',
          borderColor: 'border-blue-200',
          iconBg: 'bg-blue-500',
          buttonColor: 'bg-blue-500 hover:bg-blue-600'
        };
    }
  };

  const config = getFlowConfig();
  const IconComponent = config.icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);
    

    const result = await signUp(email, password, { 
      full_name: fullName,
      signup_flow: flow,
      gender: gender || undefined
    });

    if (result.error) {
      toast.error(result.error.message);
    } else if (result.needsEmailConfirmation) {
      toast.success("Account created! Please check your email to verify your account before signing in.", {
        duration: 8000,
      });
      navigate("/login?message=verify-email");
    } else {
      toast.success("Account created! You're signed in.");
      
      // Save gender to profile if selected
      if (gender) {
        try {
          const { data: { user: currentUser } } = await supabase.auth.getUser();
          if (currentUser) {
            await supabase.from('profiles').update({ gender }).eq('id', currentUser.id);
          }
        } catch (err) {
          console.error('Failed to save gender:', err);
        }
      }
      
      // Navigate based on flow
      switch (flow) {
        case 'founding-member':
          navigate("/founding-member-flow");
          break;
        case 'mentor':
          navigate("/mentor-profile");
          break;
        case 'location-partner':
          navigate("/profile?setup=location-partner");
          break;
        default:
          navigate("/profile");
      }
    }
    setIsLoading(false);
  };


  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="min-h-screen flex items-center justify-center p-4">
        <Card className={`w-full max-w-md bg-gradient-to-br ${config.bgGradient} border-2 ${config.borderColor} shadow-elegant`}>
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className={`w-12 h-12 ${config.iconBg} rounded-full flex items-center justify-center shadow-lg`}>
                <IconComponent className="w-6 h-6 text-white" />
              </div>
              <Badge className={`${config.buttonColor.split(' ')[0]} text-white`}>
                {config.badge}
              </Badge>
            </div>
            <CardTitle className="text-2xl font-bold text-center text-gmh-slate">
              {config.title}
            </CardTitle>
            <CardDescription className="text-center mb-4 text-gmh-slate/80">
              {config.description}
            </CardDescription>
            
            {flow === 'founding-member' && (
              <div className="bg-gmh-amber/20 p-4 rounded-lg border border-gmh-amber/30 mb-4">
                <p className="text-gmh-slate text-center font-medium text-sm">
                  🎯 Exclusive lifetime membership with all Finder and Mentor benefits plus VIP status
                </p>
              </div>
            )}
            
            {flow !== 'founding-member' && (
              <div className="bg-white/50 p-4 rounded-lg border border-white/30 mb-4">
                <p className="text-gmh-slate text-center font-medium text-sm">
                  Everyone begins as a Finder. You can upgrade to Mentor or add additional benefits anytime after creating your account.
                </p>
              </div>
            )}
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="fullName" className="text-gmh-slate font-semibold">Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-gmh-slate font-semibold">Gender</Label>
                <RadioGroup 
                  value={gender} 
                  onValueChange={(val) => setGender(val as 'male' | 'female')}
                  className="flex gap-4 mt-2"
                >
                  <div className="flex-1">
                    <label 
                      className={cn(
                        "flex flex-col items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all",
                        gender === 'male' 
                          ? "border-blue-500 bg-blue-50" 
                          : "border-border hover:border-blue-300"
                      )}
                    >
                      <ProfileAvatar 
                        preferredGender="male" 
                        fullName={fullName || "Male"}
                        size="lg"
                      />
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="male" id="gender-male" />
                        <span className="text-sm font-medium">Male</span>
                      </div>
                    </label>
                  </div>
                  <div className="flex-1">
                    <label 
                      className={cn(
                        "flex flex-col items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all",
                        gender === 'female' 
                          ? "border-pink-500 bg-pink-50" 
                          : "border-border hover:border-pink-300"
                      )}
                    >
                      <ProfileAvatar 
                        preferredGender="female" 
                        fullName={fullName || "Female"}
                        size="lg"
                      />
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="female" id="gender-female" />
                        <span className="text-sm font-medium">Female</span>
                      </div>
                    </label>
                  </div>
                </RadioGroup>
              </div>
              <div>
                <Label htmlFor="email" className="text-gmh-slate font-semibold">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="password" className="text-gmh-slate font-semibold">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="confirmPassword" className="text-gmh-slate font-semibold">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <Button 
                type="submit" 
                className={`w-full ${config.buttonColor} text-white font-semibold py-3`}
                disabled={isLoading}
              >
                {isLoading ? "Creating Account..." : config.title}
              </Button>
            </form>
            
            <div className="mt-4 text-center">
              <p className="text-sm text-gmh-slate/70">
                Already have an account?{" "}
                <Link 
                  to="/login" 
                  className="text-gmh-slate font-semibold hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default EnhancedSignupFlow;