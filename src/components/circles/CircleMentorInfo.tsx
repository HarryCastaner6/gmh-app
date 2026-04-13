import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  Crown, 
  Shield, 
  Linkedin, 
  Mail, 
  Loader2, 
  Sparkles, 
  Star,
  CheckCircle,
  BookOpen,
  TrendingUp,
  Users,
  ExternalLink,
  Quote
} from "lucide-react";
import { CozyBody, CozyCard } from "./CozyCircleShell";
import { useNavigate } from "react-router-dom";

interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  mentor_avatar_url: string | null;
  bio: string | null;
  linkedin_url: string | null;
  job_title: string | null;
  company: string | null;
  is_partner: boolean;
  mentor_verification_status: string | null;
  total_mentees: number | null;
  created_at: string;
}

interface CouncilMember {
  id: string;
  role: string;
  profile: Profile;
}

interface Circle {
  id: string;
  name: string;
  topic: string;
  description: string | null;
  price_cents: number;
  visibility: string | null;
  tier: string | null;
}

interface CircleMentorInfoProps {
  circleId: string;
  guideId: string | null;
  circleName?: string;
}

export function CircleMentorInfo({ circleId, guideId, circleName }: CircleMentorInfoProps) {
  const [guide, setGuide] = useState<Profile | null>(null);
  const [mentorData, setMentorData] = useState<{
    job_title?: string;
    company?: string;
    expertise_areas?: string[];
    mentorship_approach?: string;
    why_mentor?: string;
    linkedin_url?: string;
  } | null>(null);
  const [councilMembers, setCouncilMembers] = useState<CouncilMember[]>([]);
  const [otherCircles, setOtherCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMentorInfo();
  }, [circleId, guideId]);

  const fetchMentorInfo = async () => {
    try {
      if (guideId) {
        // Fetch guide profile with more fields
        const { data: guideData, error: guideError } = await supabase
          .from("profiles")
          .select(`
            id,
            full_name, 
            avatar_url,
            mentor_avatar_url,
            bio, 
            linkedin_url,
            job_title,
            company,
            is_partner,
            mentor_verification_status,
            total_mentees,
            created_at
          `)
          .eq("id", guideId)
          .single();

        if (guideError) throw guideError;
        setGuide(guideData);

        // Fetch mentor verification data for richer profile info
        const { data: verificationData } = await supabase
          .from("mentor_verification_requests")
          .select("job_title, company, expertise_areas, mentorship_approach, why_mentor, linkedin_url")
          .eq("user_id", guideId)
          .in("status", ["approved", "pending", "draft"])
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        
        if (verificationData) {
          setMentorData(verificationData);
        }

        // Fetch other circles by this mentor
        const { data: circlesData, error: circlesError } = await supabase
          .from("circles")
          .select("id, name, topic, description, price_cents, visibility, tier")
          .eq("guide_id", guideId)
          .neq("id", circleId)
          .eq("is_active", true)
          .limit(3);

        if (!circlesError && circlesData) {
          setOtherCircles(circlesData);
        }
      }

      // Fetch council members with their profiles
      const { data: councilData, error: councilError } = await supabase
        .from("council_members")
        .select(`
          id,
          role,
          user_id
        `)
        .eq("circle_id", circleId);

      if (!councilError && councilData && councilData.length > 0) {
        // Fetch profiles for council members
        const userIds = councilData.map(c => c.user_id);
        const { data: profilesData } = await supabase
          .from("profiles")
          .select(`
            id,
            full_name,
            avatar_url,
            bio,
            linkedin_url,
            job_title,
            company,
            is_partner,
            mentor_verification_status,
            total_mentees,
            created_at
          `)
          .in("id", userIds);

        if (profilesData) {
          const membersWithProfiles = councilData.map(council => ({
            id: council.id,
            role: council.role || "Council Member",
            profile: profilesData.find(p => p.id === council.user_id) as Profile
          })).filter(m => m.profile);
          
          setCouncilMembers(membersWithProfiles);
        }
      }
    } catch (error) {
      console.error("Error fetching mentor info:", error);
      toast.error("Failed to load mentor information");
    } finally {
      setLoading(false);
    }
  };

  const getYearsOfExperience = (createdAt: string) => {
    const years = Math.floor((Date.now() - new Date(createdAt).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
    return years < 1 ? "New" : `${years}+ years`;
  };

  const getRoleDescription = (role: string) => {
    const descriptions: Record<string, { area: string; desc: string }> = {
      "Impact & Communications Council": { 
        area: "Messaging · Community trust", 
        desc: "Helps ensure our language stays clear, ethical, and impact-driven." 
      },
      "Product & UX Council": { 
        area: "Product · Experience", 
        desc: "Ensures the Circle stays simple, intuitive, and aligned with the roadmap." 
      },
      "Consciousness & Care Council": { 
        area: "Consciousness · Mentor care", 
        desc: "Protects the emotional tone of this Circle and how we care for each other." 
      },
      "default": { 
        area: "Advisory · Support", 
        desc: "Supporting this Circle's mission and members." 
      }
    };
    return descriptions[role] || descriptions["default"];
  };

  if (loading) {
    return (
      <CozyBody>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin mr-2 text-muted-foreground" />
          <span className="text-muted-foreground">Loading mentor info...</span>
        </div>
      </CozyBody>
    );
  }

  return (
    <CozyBody className="space-y-6">
      {/* Mentor Hero Section - Book Cover Style */}
      {guide && (
        <CozyCard className="overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-6">
            {/* Left: Mentor Text Content */}
            <div className="flex flex-col justify-center gap-3 p-2">
              <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground font-medium">
                Mentor
              </span>
              
              <h2 className="text-2xl md:text-3xl font-bold text-gmh-slate">
                {guide.full_name}
              </h2>
              
              {/* Job title / company - prioritize mentor verification data */}
              {(mentorData?.job_title || mentorData?.company || guide.job_title || guide.company) && (
                <p className="text-muted-foreground">
                  {mentorData?.job_title || guide.job_title}
                  {(mentorData?.job_title || guide.job_title) && (mentorData?.company || guide.company) && " · "}
                  {mentorData?.company || guide.company}
                </p>
              )}
              
              {/* Mentorship approach - use mentor data, fallback to bio */}
              {(mentorData?.mentorship_approach || guide.bio) && (
                <p className="text-muted-foreground leading-relaxed mt-2">
                  {mentorData?.mentorship_approach || guide.bio}
                </p>
              )}

              {/* Expertise Tags - use real data from verification */}
              {mentorData?.expertise_areas && mentorData.expertise_areas.length > 0 ? (
                <div className="flex flex-wrap gap-2 mt-2">
                  {mentorData.expertise_areas.slice(0, 6).map((area, i) => (
                    <Badge key={i} variant="secondary" className="rounded-full bg-muted/50">
                      {area}
                    </Badge>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge variant="secondary" className="rounded-full bg-muted/50">
                    Mentorship
                  </Badge>
                  <Badge variant="secondary" className="rounded-full bg-muted/50">
                    Community Building
                  </Badge>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mt-3">
                <Button 
                  className="rounded-full bg-gmh-slate hover:bg-gmh-slate/90 shadow-lg"
                  onClick={() => navigate(`/mentor/${guide.id}`)}
                >
                  <Users className="h-4 w-4 mr-2" />
                  View full Mentor profile
                </Button>
                {(mentorData?.linkedin_url || guide.linkedin_url) && (
                  <Button 
                    variant="outline" 
                    className="rounded-full border-gmh-slate/20"
                    asChild
                  >
                    <a href={mentorData?.linkedin_url || guide.linkedin_url!} target="_blank" rel="noopener noreferrer">
                      <Linkedin className="h-4 w-4 mr-2 text-[#0077B5]" />
                      LinkedIn
                    </a>
                  </Button>
                )}
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap gap-2 mt-3">
                {guide.is_partner && (
                  <Badge className="bg-amber-100 text-amber-800 border-0 rounded-full">
                    <Star className="h-3 w-3 mr-1" />
                    Partner
                  </Badge>
                )}
                {(guide.mentor_verification_status === "verified" || guide.mentor_verification_status === "approved") && (
                  <Badge className="bg-green-100 text-green-800 border-0 rounded-full">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Verified Mentor
                  </Badge>
                )}
                {guide.total_mentees && guide.total_mentees > 0 && (
                  <Badge className="bg-blue-100 text-blue-800 border-0 rounded-full">
                    <BookOpen className="h-3 w-3 mr-1" />
                    {guide.total_mentees}+ mentees guided
                  </Badge>
                )}
              </div>
            </div>

            {/* Right: Mentor Photo Panel */}
            <div className="relative rounded-[26px] overflow-hidden bg-gradient-to-br from-white via-muted/30 to-muted shadow-xl min-h-[260px]">
              {(guide.mentor_avatar_url || guide.avatar_url) ? (
                <img 
                  src={guide.mentor_avatar_url || guide.avatar_url!} 
                  alt={guide.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gmh-slate via-gmh-slate/80 to-gmh-amber/30">
                  <span className="text-6xl font-bold text-white/80">
                    {guide.full_name?.charAt(0) || "?"}
                  </span>
                </div>
              )}
              
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-gmh-slate/70 via-transparent to-transparent" />
              
              {/* Photo Caption */}
              <div className="absolute left-4 right-4 bottom-3 flex justify-between items-center text-white text-sm">
                <Badge className="bg-white/20 border border-white/40 text-white rounded-full backdrop-blur-sm">
                  Circle Mentor
                </Badge>
                <span className="text-xs opacity-90 italic max-w-[60%] text-right line-clamp-2">
                  "Guiding others on their journey"
                </span>
              </div>
            </div>
          </div>
        </CozyCard>
      )}

      {/* Why I Created This Circle Section */}
      {guide && (
        <CozyCard>
          <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gmh-slate mb-1">Why I created this Circle</h3>
              <p className="text-sm text-muted-foreground mb-4">A note from the Mentor</p>
              
              <div className="bg-gradient-to-br from-muted/50 to-white p-5 rounded-xl border border-border">
                <Quote className="h-5 w-5 text-gmh-amber mb-2" />
                <p className="text-muted-foreground leading-relaxed italic">
                  "{circleName || 'This Circle'} is a space where we can think together, share insights, 
                  and grow as a community. I created this to provide personalized guidance and build 
                  meaningful connections with members who are passionate about growth and development."
                </p>
              </div>
            </div>

            <div className="bg-muted/30 p-5 rounded-xl">
              <h4 className="text-sm font-semibold text-gmh-slate mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gmh-amber" />
                What I care about here
              </h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex gap-2">
                  <span className="text-gmh-amber">•</span>
                  <span>That you feel safe to speak honestly and share openly.</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-gmh-amber">•</span>
                  <span>Building genuine connections that lead to growth.</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-gmh-amber">•</span>
                  <span>That every member feels seen, valued, and supported.</span>
                </div>
              </div>
            </div>
          </div>
        </CozyCard>
      )}

      {/* Council Members Section */}
      {councilMembers.length > 0 && (
        <CozyCard>
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-5 w-5 text-gmh-slate" />
            <h3 className="text-lg font-semibold text-gmh-slate">Circle Councils</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">Trusted advisors supporting this space</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {councilMembers.map((member) => {
              const roleInfo = getRoleDescription(member.role);
              return (
                <Card key={member.id} className="bg-gradient-to-br from-white via-muted/20 to-muted/30 border-border/50 shadow-md">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <Avatar className="h-10 w-10 ring-2 ring-white shadow-md">
                        <AvatarImage src={member.profile.avatar_url || undefined} />
                        <AvatarFallback className="bg-muted text-gmh-slate text-sm">
                          {member.profile.full_name?.charAt(0) || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-gmh-slate text-sm">{member.profile.full_name}</p>
                        <p className="text-xs text-muted-foreground">{member.role}</p>
                      </div>
                    </div>
                    
                    <Badge variant="secondary" className="rounded-full text-xs mb-2 bg-muted/50">
                      {roleInfo.area}
                    </Badge>
                    
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {roleInfo.desc}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CozyCard>
      )}

      {/* Other Circles by this Mentor */}
      {otherCircles.length > 0 && guide && (
        <CozyCard>
          <h3 className="text-lg font-semibold text-gmh-slate mb-1">Other Suggested Circles</h3>
          <p className="text-sm text-muted-foreground mb-4">Explore more spaces led by {guide.full_name?.split(' ')[0]}</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {otherCircles.map((circle) => (
              <Card key={circle.id} className="bg-white border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-gmh-slate mb-1">{circle.name}</h4>
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                    {circle.description || circle.topic}
                  </p>
                  
                  <div className="flex flex-wrap gap-1 mb-3">
                    {circle.tier && (
                      <Badge variant="secondary" className="rounded-full text-xs bg-muted/50 capitalize">
                        {circle.tier}
                      </Badge>
                    )}
                    {circle.visibility && (
                      <Badge variant="secondary" className="rounded-full text-xs bg-muted/50 capitalize">
                        {circle.visibility}
                      </Badge>
                    )}
                  </div>
                  
                  <Button 
                    variant="link" 
                    className="p-0 h-auto text-xs text-gmh-slate hover:text-gmh-amber"
                    onClick={() => navigate(`/circles/${circle.id}`)}
                  >
                    View Circle
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CozyCard>
      )}

      {/* No Guide fallback */}
      {!guide && councilMembers.length === 0 && (
        <CozyCard className="text-center py-12">
          <Crown className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground">Mentor information coming soon</p>
        </CozyCard>
      )}
    </CozyBody>
  );
}
