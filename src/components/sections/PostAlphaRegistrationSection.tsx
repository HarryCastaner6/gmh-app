import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { Users, Crown, MapPin, Star, ArrowRight, DollarSign, Globe } from "lucide-react";


export const PostAlphaRegistrationSection = () => {
  const navigate = useNavigate();

  const handleFinderSignup = () => {
    navigate("/signup?flow=finder");
  };

  const handleMentorSignup = () => {
    navigate("/signup?flow=mentor");
  };

  const handleFoundingMemberSignup = () => {
    navigate("/signup?flow=founding-member");
  };

  const handleLocationPartnerSignup = () => {
    navigate("/signup?flow=location-partner");
  };

  const handleAffiliateSignup = () => {
    navigate("/affiliate-signup");
  };

  return (
    <section className="py-20 bg-gradient-to-br from-background to-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Choose Your Path with Get Myself Help
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto">
            Join our community with the membership that fits your goals. Each path offers unique benefits and opportunities for growth.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-8 mb-12">
          {/* Finder Card */}
          <Card className="relative border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 shadow-elegant hover:shadow-2xl transition-all duration-300 group">
            <div className="absolute top-4 right-4">
              <Badge className="bg-amber-500 text-white">Free</Badge>
            </div>
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-amber-800">Finder</CardTitle>
              <CardDescription className="text-amber-700">
                Private profile + Help Center
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500" />
                  <span className="text-sm text-amber-800">Private profile for discreet growth</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500" />
                  <span className="text-sm text-amber-800">AI-powered mentor matching</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500" />
                  <span className="text-sm text-amber-800">Help Center access</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500" />
                  <span className="text-sm text-amber-800">Scout AI guidance</span>
                </div>
              </div>
              <Button 
                onClick={handleFinderSignup}
                className="w-full mt-6 bg-amber-500 hover:bg-amber-600 text-white"
                size="lg"
              >
                Start as Finder
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Mentor Card */}
          <Card className="relative border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-elegant hover:shadow-2xl transition-all duration-300 group">
            <div className="absolute top-4 right-4">
              <Badge className="bg-blue-500 text-white">Premium</Badge>
            </div>
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-blue-800">Mentor</CardTitle>
              <CardDescription className="text-blue-700">
                Public profile + Business Resources
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-blue-800">Verified public profile</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-blue-800">Business Resources access</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-blue-800">Sessions & courses marketplace</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-blue-800">Revenue sharing</span>
                </div>
              </div>
              <Button 
                onClick={handleMentorSignup}
                className="w-full mt-6 bg-blue-500 hover:bg-blue-600 text-white"
                size="lg"
              >
                Become a Mentor
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Partner Card */}
          <Card className="relative border-2 border-gmh-amber bg-gradient-to-br from-gmh-amber/10 to-gmh-slate/5 shadow-elegant hover:shadow-2xl transition-all duration-300 group overflow-hidden lg:col-span-1 md:col-span-2">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gmh-amber via-yellow-400 to-gmh-amber"></div>
            <div className="absolute top-4 right-4">
              <Badge className="bg-gmh-amber text-white">Exclusive</Badge>
            </div>
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-gmh-amber to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg">
                <Crown className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-gmh-slate">Partner</CardTitle>
              <CardDescription className="text-gmh-slate/80 font-medium">
                All benefits + VIP status • $1,497 introductory / $2,997 standard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm text-gmh-slate">All Finder + Mentor features</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm text-gmh-slate">Lifetime platform access</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm text-gmh-slate">VIP Inner Circle status</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm text-gmh-slate">Public founding badge</span>
                </div>
              </div>
              <Button 
                onClick={handleFoundingMemberSignup}
                className="w-full mt-6 bg-gradient-to-r from-gmh-amber to-yellow-500 hover:from-gmh-amber/90 hover:to-yellow-500/90 text-white font-bold shadow-lg"
                size="lg"
              >
                Join Partners
                <Crown className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Additional Opportunities */}
        <div className="grid md:grid-cols-2 gap-8 mt-12">
          {/* Location Partner Card */}
          <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 shadow-elegant hover:shadow-xl transition-all duration-300">
            <CardHeader className="text-center pb-4">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-xl font-bold text-green-800">Location Partner</CardTitle>
              <CardDescription className="text-green-700">
                Represent GMH in your region
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm text-green-800">
                <p>• Exclusive regional representation</p>
                <p>• Local community building</p>
                <p>• Territory protection</p>
                <p>• Enhanced revenue sharing</p>
              </div>
              <Button 
                onClick={handleLocationPartnerSignup}
                className="w-full bg-green-500 hover:bg-green-600 text-white"
              >
                Apply as Location Partner
                <Globe className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Affiliate Card */}
          <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50 shadow-elegant hover:shadow-xl transition-all duration-300">
            <CardHeader className="text-center pb-4">
              <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-xl font-bold text-purple-800">Affiliate Partner</CardTitle>
              <CardDescription className="text-purple-700">
                Earn by referring others
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm text-purple-800">
                <p>• Earn commissions on referrals</p>
                <p>• Custom tracking links</p>
                <p>• Marketing materials provided</p>
                <p>• Performance bonuses</p>
              </div>
              <Button 
                onClick={handleAffiliateSignup}
                className="w-full bg-purple-500 hover:bg-purple-600 text-white"
              >
                Join Affiliate Program
                <DollarSign className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Scalability Notice */}
        <div className="mt-12 text-center bg-gradient-to-r from-muted/50 to-muted/30 rounded-lg p-6">
          <p className="text-sm text-muted-foreground">
            <strong>Growing with You:</strong> Start with any path and upgrade anytime. 
            Finder can become Mentor, Members can add Location Partner rights, and everyone can participate in our affiliate program.
          </p>
        </div>
      </div>
    </section>
  );
};