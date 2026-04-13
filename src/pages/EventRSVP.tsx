import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEventRSVP } from "@/hooks/useEventRSVP";
import { MapPin, Clock, Calendar, Users, QrCode, Link2, Share2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

// Event data structure with proper routing and tracking
const eventData = {
  // Alpha Launch Event
  "alpha-launch-sept24": {
    id: "alpha-launch-sept24",
    title: "Alpha Launch",
    date: "September 24, 2024",
    time: "8:00 PM EST", 
    location: "Virtual Event",
    attendeeLimit: 100,
    description: "Join us for the exclusive Alpha Launch of Get Myself Help - the revolutionary social community platform connecting wisdom seekers with experienced guides.",
    highlights: ["Exclusive First Look", "Live Q&A", "Partner Benefits", "Network with Early Adopters"],
    isHighlighted: true,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/alpha-launch-sept24"
  },
  
  // Introductory Calls
  "intro-oct15": {
    id: "intro-oct15",
    title: "Get Myself Help Introductory Call",
    date: "Oct 15, 2025",
    time: "7:00 PM EST",
    location: "Virtual Event",
    attendeeLimit: 100,
    description: "Discover the FYM movement and how to become a Partner.",
    highlights: ["Platform Overview", "Vision & Mission", "Partnership"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/intro-oct15"
  },
  "intro-oct22": {
    id: "intro-oct22",
    title: "Get Myself Help Introductory Call",
    date: "Oct 22, 2025",
    time: "7:00 PM EST",
    location: "Virtual Event",
    attendeeLimit: 100,
    description: "Discover the FYM movement and how to become a Partner.",
    highlights: ["Platform Demo", "Success Stories", "Q&A Session"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/intro-oct22",
    webhookUrl: "https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/KNO2dCe89zthhlinr2aB"
  },
  "intro-oct29": {
    id: "intro-oct29",
    title: "Get Myself Help Introductory Call (Halloween Edition)",
    date: "Oct 29, 2025",
    time: "2:00 PM EST",
    location: "Virtual Event",
    attendeeLimit: 100,
    description: "Unlock Your Potential - The Real Treat! Special Halloween-themed engagement.",
    highlights: ["Halloween Theme", "Platform Insights", "Community Fun"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/intro-oct29"
  },
  "intro-nov5": {
    id: "intro-nov5",
    title: "Get Myself Help Introductory Call",
    date: "Nov 5, 2025",
    time: "2:00 PM EST",
    location: "Virtual Event",
    attendeeLimit: 100,
    description: "Discover the FYM movement and how to become a Partner.",
    highlights: ["Platform Overview", "EU Community Focus", "Networking"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/intro-nov5"
  },
  "intro-nov11": {
    id: "intro-nov11",
    title: "Get Myself Help Introductory Call - Global Announcement Event",
    date: "Nov 11, 2025",
    time: "2:00 PM EST",
    location: "Virtual Event (Global)",
    attendeeLimit: 150,
    description: "Celebration of the Alpha Phase milestone, showcasing Partners, success stories, and official pre-launch announcement.",
    highlights: ["Alpha Milestone", "Partners Showcase", "Success Stories", "Pre-Launch Announcement"],
    isHighlighted: true,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/intro-nov11"
  },

  // Partner Calls
  "fm-oct16": {
    id: "fm-oct16",
    title: "Get Myself Help Partner Call",
    date: "Oct 16, 2025",
    time: "7:00 PM EST",
    location: "Virtual Event (Partners Only)",
    attendeeLimit: 100,
    description: "Private call for Partners to collaborate and invite new Finders and Mentors.",
    highlights: ["Member Activation", "Growth Strategies", "Platform Updates"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/oct-16-event-banner.jpeg",
    zoomLink: "https://zoom.us/j/fm-oct16"
  },
  "fm-oct23": {
    id: "fm-oct23",
    title: "Get Myself Help Partner Call",
    date: "Oct 23, 2025",
    time: "7:00 PM EST",
    location: "Virtual Event (Partners Only)",
    attendeeLimit: 100,
    description: "Private call for Partners to collaborate and invite new Finders and Mentors.",
    highlights: ["Community Updates", "Member Insights", "Collaborative Planning"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/fm-oct23",
    webhookUrl: "https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/rbhxMTaI7EnDXrbZEUoy"
  },
  "fm-oct30": {
    id: "fm-oct30",
    title: "Get Myself Help Partner Call",
    date: "Oct 30, 2025",
    time: "2:00 PM EST",
    location: "Virtual Event (Partners Only)",
    attendeeLimit: 100,
    description: "Private call for Partners to collaborate and invite new Finders and Mentors.",
    highlights: ["Strategic Updates", "Member Feedback", "Future Planning"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/fm-oct30"
  },
  "fm-nov3": {
    id: "fm-nov3",
    title: "Get Myself Help Partner Call",
    date: "Nov 3, 2025",
    time: "2:00 PM EST",
    location: "Virtual Event (Partners Only)",
    attendeeLimit: 100,
    description: "Private call for Partners to collaborate and invite new Finders and Mentors.",
    highlights: ["Progress Updates", "Member Collaboration", "Vision Alignment"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/fm-nov3"
  },
  "fm-nov7": {
    id: "fm-nov7",
    title: "Get Myself Help Partner Call (Final Momentum Rally)",
    date: "Nov 7, 2025",
    time: "7:00 PM EST",
    location: "Virtual Event (Partners Only)",
    attendeeLimit: 100,
    description: "Private call for Partners to collaborate and invite new Finders and Mentors. Final momentum rally before the grand finale.",
    highlights: ["Final Rally", "Momentum Building", "Last Push"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/fm-nov7"
  },


  // Community Tour Events (2025)
  "community-showcase-sept30": {
    id: "community-showcase-sept30",
    title: "Community Showcase",
    date: "September 30, 2025",
    time: "8:00 PM EST",
    location: "Virtual Event",
    attendeeLimit: 100,
    description: "Experience the power of community as we showcase early mentor-mentee success stories and reveal upcoming platform enhancements.",
    highlights: ["Success Stories", "Community Features", "Platform Updates", "Interactive Demos"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/community-showcase-header.png",
    zoomLink: "https://zoom.us/j/community-showcase-sept30",
    webhookUrl: "https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/06212abf-659a-427c-a1dc-7d3e83c79eb1"
  },
  "alpha-presentation-sept30": {
    id: "alpha-presentation-sept30",
    title: "Community Showcase",
    date: "September 30, 2025",
    time: "8:00 PM EST",
    location: "Virtual Event",
    attendeeLimit: 100,
    description: "Experience the power of community as we showcase early mentor-mentee success stories and reveal upcoming platform enhancements.",
    highlights: ["Success Stories", "Community Features", "Platform Updates", "Interactive Demos"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/community-showcase-header.png",
    zoomLink: "https://zoom.us/j/community-showcase-sept30",
    webhookUrl: "https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/06212abf-659a-427c-a1dc-7d3e83c79eb1"
  },
  "european-deep-dive": {
    id: "european-deep-dive", 
    title: "European Deep Dive",
    date: "September 30, 2025",
    time: "3:00 PM CET",
    location: "Virtual Event",
    attendeeLimit: 75,
    description: "Deep dive session specifically for our European community members to explore Get Myself Help's social platform features and community-building opportunities.",
    highlights: ["European Community Focus", "Timezone-Friendly", "Cultural Mentorship Discussion", "Regional Networking"],
    isHighlighted: false, 
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/european-deep-dive"
  },
  "german-unity-day-special": {
    id: "german-unity-day-special",
    title: "German Unity Day Special",
    date: "October 3, 2025",
    time: "7:00 PM CET",
    location: "Virtual Event",
    attendeeLimit: 100,
    description: "Join us for a special German Unity Day celebration as we explore mentorship opportunities and community building in the German-speaking region.",
    highlights: ["German Community Focus", "Unity Day Celebration", "Regional Mentorship", "Networking Opportunities"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/german-unity-day-special",
    webhookUrl: "https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/72efa66d-1845-44b1-88ba-ade177dd4dfb"
  },
  "growth-innovation": {
    id: "growth-innovation",
    title: "Growth & Innovation",
    date: "October 15, 2025",
    time: "6:00 PM EST",
    location: "Virtual Event",
    attendeeLimit: 100,
    description: "Explore cutting-edge strategies for personal and professional growth through innovative mentorship approaches and community-driven learning experiences.",
    highlights: ["Innovation Strategies", "Growth Mindset", "Future-Forward Mentorship", "Strategic Networking"],
    isHighlighted: false,
    imageUrl: "/lovable-uploads/growth-innovation-header.png",
    zoomLink: "https://zoom.us/j/growth-innovation",
    webhookUrl: "https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/e1c914a0-8125-4165-9406-bc9b68b0b4c8"
  },
  "alpha-tour-finale": {
    id: "alpha-tour-finale",
    title: "Alpha Tour Finale",
    date: "October 31, 2025",
    time: "8:00 PM EST",
    location: "Virtual Event",
    attendeeLimit: 150,
    description: "Join us for the grand finale of our Alpha Tour as we celebrate our community achievements and unveil exciting new features for the future.",
    highlights: ["Community Celebration", "Feature Reveals", "Success Stories", "Future Vision"],
    isHighlighted: true,
    imageUrl: "/lovable-uploads/6e2c6f7e-4fe5-45f8-8682-b6658562fa35.png",
    zoomLink: "https://zoom.us/j/alpha-tour-finale",
    webhookUrl: "https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/b68c23eb-9bf1-4eaa-8d31-cbffb19ffa14"
  }
};

const EventRSVP = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { createRSVP, loading } = useEventRSVP();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    additional_info: ""
  });

  // Capture referral code from URL on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const refParam = urlParams.get('ref');
    
    if (refParam) {
      console.log('📎 Captured referral code from URL:', refParam);
      setReferralCode(refParam);
      sessionStorage.setItem('fym_referral_code', refParam);
      localStorage.setItem('fym_referral_code', refParam);
      
      toast({
        title: "Referral Tracked! 🎉",
        description: "You're registering through a special referral link.",
      });
    } else {
      // Check storage for existing referral
      const storedRef = sessionStorage.getItem('fym_referral_code') || localStorage.getItem('fym_referral_code');
      if (storedRef) {
        setReferralCode(storedRef);
      }
    }
  }, []);

  const event = eventId ? eventData[eventId as keyof typeof eventData] : null;

  useEffect(() => {
    if (!event) {
      navigate('/events');
    }
  }, [event, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.full_name || !formData.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in your name and email address.",
        variant: "destructive"
      });
      return;
    }

    if (!event) return;

    const success = await createRSVP({
      event_id: event.id,
      email: formData.email,
      full_name: formData.full_name,
      phone: formData.phone,
      additional_info: formData.additional_info,
      webhookUrl: (event as any).webhookUrl
    });

    if (success) {
      // Link to affiliate referral if present
      if (referralCode) {
        console.log('🔗 Linking RSVP to referral:', referralCode);
        try {
          await supabase.functions.invoke('manage-alpha-access', {
            body: {
              action: 'add-to-waitlist',
              email: formData.email,
              fullName: formData.full_name,
              referralCode: referralCode
            }
          });
        } catch (error) {
          console.error('Error linking referral:', error);
        }
      }

      setSubmitted(true);
      toast({
        title: "RSVP Confirmed!",
        description: "Check your email for event details and access information.",
      });
    }
  };

  const generateQRCode = (url: string, size: number = 200) => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}`;
  };

  const shareableUrl = `https://getmyselfhelp.com/events/${eventId}`;
  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareableUrl);
    toast({
      title: "Link Copied!",
      description: "Event link has been copied to your clipboard.",
    });
  };

  if (!event) {
    return null;
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        <div className="pt-40 pb-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card className="border-2 border-gmh-amber shadow-gold-glow">
              <CardContent className="p-8 md:p-12 text-center">
                <div className="text-6xl mb-6">🎉</div>
                <h1 className="text-3xl md:text-4xl font-bold text-gmh-slate mb-4">
                  You're All Set!
                </h1>
                <p className="text-lg text-muted-foreground mb-6">
                  Your RSVP for <strong>{event.title}</strong> has been confirmed.
                </p>
                <div className="bg-muted/20 rounded-lg p-6 mb-8">
                  <h3 className="text-xl font-semibold text-gmh-slate mb-4">Event Details</h3>
                  <div className="space-y-2 text-left">
                    <div className="flex items-center">
                      <Calendar className="w-5 h-5 text-gmh-amber mr-3" />
                      <span>{event.date}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-5 h-5 text-gmh-amber mr-3" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin className="w-5 h-5 text-gmh-amber mr-3" />
                      <span>{event.location}</span>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground mb-8">
                  We'll send you event access details, Zoom link, and reminders via email.
                </p>
                <Button 
                  onClick={() => navigate('/')}
                  variant="gold-glow"
                  size="lg"
                >
                  Return to Home
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
        <FooterSection />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-40 pb-12 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-gmh-slate/95 to-black/90"></div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            {event.title}
          </h1>
          <p className="text-xl text-muted mb-4">{event.date}</p>
          {event.isHighlighted && (
            <span className="bg-gmh-amber text-black px-4 py-2 rounded-full text-sm font-bold">
              ⚡ HEADLINER EVENT
            </span>
          )}
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Event Details Card */}
            <Card className="overflow-hidden">
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold text-gmh-slate mb-4">Event Details</h2>
                  
                  <div className="space-y-4 mb-6">
                    <div className="flex items-center">
                      <Calendar className="w-5 h-5 text-gmh-amber mr-3" />
                      <span className="font-semibold">{event.date}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-5 h-5 text-gmh-amber mr-3" />
                      <span className="font-semibold">{event.time}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin className="w-5 h-5 text-gmh-amber mr-3" />
                      <span className="font-semibold">{event.location}</span>
                    </div>
                    <div className="flex items-center">
                      <Users className="w-5 h-5 text-gmh-amber mr-3" />
                      <span className="font-semibold">Limited to {event.attendeeLimit} attendees</span>
                    </div>
                  </div>

                  <p className="text-muted-foreground mb-6">{event.description}</p>
                  
                  <div className="space-y-2 mb-6">
                    <h3 className="font-semibold text-gmh-slate">What to Expect:</h3>
                    {event.highlights.map((highlight, index) => (
                      <div key={index} className="flex items-center">
                        <div className="w-2 h-2 bg-gmh-amber rounded-full mr-3"></div>
                        <span className="text-sm">{highlight}</span>
                      </div>
                    ))}
                  </div>

                  {/* Share Section */}
                  <div className="border-t pt-6">
                    <h3 className="font-semibold text-gmh-slate mb-4 flex items-center">
                      <Share2 className="w-4 h-4 mr-2" />
                      Share This Event
                    </h3>
                    
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                      <div className="flex-1">
                        <div className="flex">
                          <Input 
                            value={shareableUrl} 
                            readOnly 
                            className="rounded-r-none"
                          />
                          <Button 
                            onClick={copyToClipboard}
                            variant="outline"
                            className="rounded-l-none border-l-0"
                          >
                            <Link2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-center">
                        <div className="text-xs text-muted-foreground mb-1">QR Code</div>
                        <img 
                          src={generateQRCode(shareableUrl, 80)} 
                          alt="Event QR Code"
                          className="w-16 h-16 border rounded"
                        />
                      </div>
                    </div>
                  </div>
              </CardContent>
            </Card>

            {/* RSVP Form Card */}
            <Card className="border-2 border-gmh-amber/30">
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold text-gmh-slate mb-6">Reserve Your Spot</h2>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      required
                      value={formData.full_name}
                      onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                      placeholder="Enter your full name"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="Enter your email address"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Phone (Optional)</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="Enter your phone number"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="additional">Questions or Comments (Optional)</Label>
                    <Textarea
                      id="additional"
                      value={formData.additional_info}
                      onChange={(e) => setFormData({...formData, additional_info: e.target.value})}
                      placeholder="Any questions or special requests?"
                      rows={3}
                    />
                  </div>
                  
                  <Button 
                    type="submit"
                    disabled={loading}
                    className="w-full"
                    variant="gold-glow"
                    size="lg"
                  >
                    {loading ? "Processing..." : "🎟️ Confirm RSVP"}
                  </Button>
                </form>

                <div className="mt-6 p-4 bg-muted/10 rounded-lg">
                  <p className="text-sm text-muted-foreground text-center">
                    By registering, you'll receive event updates, Zoom access information, and community invites. 
                    We respect your privacy and won't spam you.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <FooterSection />
    </div>
  );
};

export default EventRSVP;