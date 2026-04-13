import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { Users, Crown, ArrowRight, Clock, Star } from "lucide-react";
export const AlphaRegistrationSection = () => {
  const navigate = useNavigate();
  const handleRSVP = () => {
    // Preserve ref parameter if it exists
    const urlParams = new URLSearchParams(window.location.search);
    const ref = urlParams.get('ref') || sessionStorage.getItem('fym_referral') || localStorage.getItem('fym_referral');
    
    if (ref) {
      navigate(`/events?ref=${encodeURIComponent(ref)}`);
    } else {
      navigate("/events");
    }
    
    // Scroll to top after navigation
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return <section className="py-20 bg-gradient-to-br from-background to-muted/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="mb-4">
            <Badge variant="secondary" className="bg-gmh-amber text-white text-lg px-4 py-2">
              ALPHA PHASE
            </Badge>
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Pre-Register for Launch Access
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto mb-8">
            We've entered the Alpha Phase! Alpha Launch (Sept 24th) was successful. Pre-register now to secure your spot when full registration opens.
          </p>


          {/* Circles Coming Soon Highlight - FEATURED AT TOP */}
          <div className="mb-12 mt-8">
            <Card className="relative border-2 border-gmh-amber shadow-2xl overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gmh-amber/10 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-gmh-amber/10 rounded-full blur-3xl" />
              <CardHeader className="text-center pb-4 relative">
                <div className="flex justify-center mb-4">
                  <Badge className="bg-gmh-amber text-white animate-pulse text-lg px-6 py-2">
                    🔥 COMING SOON
                  </Badge>
                </div>
                <CardTitle className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                  Introducing GMH Services™
                </CardTitle>
                <CardDescription className="text-lg max-w-3xl mx-auto">
                  Join intimate learning communities led by expert guides. Master new skills through our revolutionary three-pillar approach: Ask, Learn, and Meet.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center relative">
                <div className="grid md:grid-cols-3 gap-6 mb-6">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="text-2xl mb-2">💬</div>
                    <h4 className="font-semibold mb-1">Ask</h4>
                    <p className="text-sm text-muted-foreground">Direct Q&A with your guide</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="text-2xl mb-2">📚</div>
                    <h4 className="font-semibold mb-1">Learn</h4>
                    <p className="text-sm text-muted-foreground">Curated content & resources</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="text-2xl mb-2">🤝</div>
                    <h4 className="font-semibold mb-1">Meet</h4>
                    <p className="text-sm text-muted-foreground">Monthly live gatherings</p>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground mb-4">
                  Small groups • Expert guides • $5-12/month • Limited spots per Circle
                </div>
                <Button 
                  onClick={() => navigate('/circles')} 
                  size="lg" 
                  className="bg-gmh-amber hover:bg-gmh-amber/90 text-white px-8 py-3 text-lg font-bold"
                >
                  Explore Services →
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Welcome Message */}
          <div className="text-center mt-8 mb-8">
            <h3 className="text-2xl font-bold text-gmh-slate mb-4">
              🌟 Welcome to ALPHA Phase
            </h3>
            <p className="text-gmh-slate/80 mb-6 max-w-2xl mx-auto">
              Alpha Launch was a success! We're now in the Alpha Phase - building impact together. Pre-register now to secure priority access when full registration opens.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button onClick={handleRSVP} size="lg" className="bg-gmh-amber hover:bg-gmh-amber/90 text-white px-8 py-3 text-lg font-bold shadow-lg">
                🎯 Pre-Register for Launch
              </Button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {/* Finder Card */}
          <Card className="relative border-2 shadow-elegant hover:shadow-2xl transition-all duration-300 group">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <Badge className="bg-gmh-amber text-white">FREEMIUM</Badge>
              </div>
              <CardTitle className="text-2xl font-bold">Customer Profile</CardTitle>
              <CardDescription>
                Private profile + Help Center access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">Private profile for discreet growth</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">Access to GMH Help Center™</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">AI-powered mentor matching</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">Scout AI personal guide</span>
                </div>
              </div>
              <Button onClick={handleRSVP} className="w-full mt-6 bg-gmh-amber hover:bg-gmh-amber/90 text-white" size="lg">
                RSVP to Pre-Register
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Priority access at launch - January 2026
              </p>
            </CardContent>
          </Card>

          {/* Mentor Card */}
          <Card className="relative border-2 shadow-elegant hover:shadow-2xl transition-all duration-300 group">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <Badge className="bg-gmh-amber text-white">FREEMIUM</Badge>
              </div>
              <CardTitle className="text-2xl font-bold">Business Profile</CardTitle>
              <CardDescription>
                Public profile + Business Resources access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">Verified public mentor profile</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">Access to GMH Business Resources™</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">Marketplace for sessions & courses</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">Revenue sharing opportunities</span>
                </div>
              </div>
              <Button onClick={handleRSVP} className="w-full mt-6 bg-gmh-amber hover:bg-gmh-amber/90 text-white" size="lg">
                RSVP to Pre-Register
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Priority access at launch - January 2026
              </p>
            </CardContent>
          </Card>

          {/* Partner Card */}
          <Card className="relative border-2 shadow-elegant hover:shadow-2xl transition-all duration-300 group">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <Badge className="bg-gmh-amber text-white animate-pulse">LIFETIME MEMBERSHIP</Badge>
              </div>
              <CardTitle className="text-2xl font-bold">Partner</CardTitle>
              <CardDescription>
                Invite-only • Limited to first 100 members
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gmh-amber/10 rounded-lg p-3 mb-4">
                <p className="text-sm font-bold text-center">
                  Only 100 Spots Available!
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">Legacy Status - Lifetime recognition as a pioneer</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">Priority Access - Early features + cultural influence
                </span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">Credibility - Trusted leader from day one</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm">Movement Impact - Co-create a global shift</span>
                </div>
              </div>
              <Button onClick={handleRSVP} className="w-full mt-6 bg-gmh-amber hover:bg-gmh-amber/90 text-white" size="lg">
                RSVP to Pre-Register
                <Crown className="w-4 h-4 ml-2" />
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Invitation required • Priority at launch
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Launch Notice */}
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            <strong>Note:</strong> We're currently in ALPHA Phase. Pre-register now for priority access and exclusive launch benefits.
          </p>
        </div>
      </div>
    </section>;
};