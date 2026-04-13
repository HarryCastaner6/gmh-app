import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProfileAvatar } from "@/components/ui/profile-avatar";
import { 
  User, 
  Briefcase, 
  MapPin, 
  Target, 
  MessageCircle, 
  Calendar,
  GraduationCap,
  Sparkles,
  Globe,
  CheckCircle
} from "lucide-react";

interface FinderProfileCardProps {
  profile: {
    id: string;
    full_name: string;
    avatar_url?: string;
    bio?: string;
    city?: string;
    country?: string;
    job_title?: string;
    company?: string;
    is_partner?: boolean;
    created_at?: string;
  };
  interests?: {
    industry?: string;
    career_level?: string;
    goals?: string;
    interests?: string[];
  };
  connectionDate?: string;
  status?: 'pending' | 'active' | 'declined';
  onMessage?: () => void;
  onSchedule?: () => void;
  onApprove?: () => void;
  onDecline?: () => void;
  showActions?: boolean;
}

export const FinderProfileCard = ({
  profile,
  interests,
  connectionDate,
  status = 'active',
  onMessage,
  onSchedule,
  onApprove,
  onDecline,
  showActions = true,
}: FinderProfileCardProps) => {
  const firstName = profile.full_name?.split(' ')[0] || 'Finder';
  
  return (
    <Card className="shadow-elegant border-2 border-border overflow-hidden">
      {/* Header with Avatar */}
      <CardHeader className="bg-gradient-to-r from-gmh-slate to-gmh-slate/90 text-white pb-16 relative">
        <div className="flex items-start justify-between">
          <div>
            <Badge 
              variant="outline" 
              className={`mb-2 ${
                status === 'pending' 
                  ? 'bg-amber-500/20 text-amber-100 border-amber-400/30' 
                  : status === 'active' 
                    ? 'bg-gmh-amber/20 text-gmh-amber border-gmh-amber/30'
                    : 'bg-red-500/20 text-red-100 border-red-400/30'
              }`}
            >
              {status === 'pending' ? 'Pending Request' : status === 'active' ? 'Connected' : 'Declined'}
            </Badge>
            <CardTitle className="text-xl text-white">Customer Profile</CardTitle>
          </div>
          {profile.is_partner && (
            <Badge className="bg-gmh-amber text-gmh-slate font-semibold">
              <Sparkles className="w-3 h-3 mr-1" />
              Partner
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="pt-0 -mt-12 relative">
        {/* Avatar positioned to overlap header */}
        <div className="flex flex-col items-center mb-6">
          <ProfileAvatar 
            avatarUrl={profile.avatar_url}
            fullName={profile.full_name}
            size="lg"
            className="w-24 h-24 border-4 border-white shadow-lg"
            fallbackClassName="bg-gmh-amber text-gmh-slate font-bold text-2xl"
          />
          <h2 className="mt-4 text-2xl font-bold text-gmh-slate">{profile.full_name}</h2>
          
          {/* Job/Company */}
          {(profile.job_title || profile.company) && (
            <p className="text-muted-foreground flex items-center gap-1 mt-1">
              <Briefcase className="w-4 h-4" />
              {profile.job_title}{profile.job_title && profile.company && ' at '}{profile.company}
            </p>
          )}
          
          {/* Location */}
          {(profile.city || profile.country) && (
            <p className="text-muted-foreground flex items-center gap-1 mt-1">
              <MapPin className="w-4 h-4" />
              {profile.city}{profile.city && profile.country && ', '}{profile.country}
            </p>
          )}
        </div>

        {/* Bio Section */}
        {profile.bio && (
          <div className="mb-6 p-4 bg-muted/50 rounded-lg border border-border">
            <h3 className="font-semibold text-gmh-slate mb-2 flex items-center gap-2">
              <User className="w-4 h-4" />
              About {firstName}
            </h3>
            <p className="text-muted-foreground leading-relaxed">{profile.bio}</p>
          </div>
        )}

        {/* Professional Details */}
        {interests && (
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            {interests.industry && (
              <div className="p-3 bg-muted/30 rounded-lg border border-border/50">
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Industry</p>
                <p className="font-medium text-gmh-slate flex items-center gap-2">
                  <Globe className="w-4 h-4 text-gmh-amber" />
                  {interests.industry}
                </p>
              </div>
            )}
            
            {interests.career_level && (
              <div className="p-3 bg-muted/30 rounded-lg border border-border/50">
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Career Level</p>
                <p className="font-medium text-gmh-slate flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-gmh-amber" />
                  {interests.career_level}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Goals */}
        {interests?.goals && (
          <div className="mb-6 p-4 bg-gmh-amber/5 rounded-lg border border-gmh-amber/20">
            <h3 className="font-semibold text-gmh-slate mb-2 flex items-center gap-2">
              <Target className="w-4 h-4 text-gmh-amber" />
              Goals & Objectives
            </h3>
            <p className="text-muted-foreground">{interests.goals}</p>
          </div>
        )}

        {/* Interests Tags */}
        {interests?.interests && interests.interests.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold text-gmh-slate mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gmh-amber" />
              Learning Interests
            </h3>
            <div className="flex flex-wrap gap-2">
              {interests.interests.map((interest, idx) => (
                <Badge 
                  key={idx} 
                  variant="secondary" 
                  className="bg-gmh-amber/10 text-gmh-amber border border-gmh-amber/20"
                >
                  {interest}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Connection Date */}
        {connectionDate && (
          <div className="text-center text-sm text-muted-foreground mb-6 flex items-center justify-center gap-2">
            <Calendar className="w-4 h-4" />
            Connected since {new Date(connectionDate).toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric', 
              year: 'numeric' 
            })}
          </div>
        )}

        {/* Action Buttons */}
        {showActions && (
          <div className="flex flex-wrap gap-3 justify-center">
            {status === 'pending' && onApprove && onDecline && (
              <>
                <Button 
                  onClick={onApprove}
                  className="bg-gmh-amber hover:bg-gmh-amber-dark text-gmh-slate font-semibold"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Accept Connection
                </Button>
                <Button 
                  variant="outline" 
                  onClick={onDecline}
                  className="border-red-300 text-red-600 hover:bg-red-50"
                >
                  Decline
                </Button>
              </>
            )}
            
            {status === 'active' && (
              <>
                {onMessage && (
                  <Button 
                    onClick={onMessage}
                    className="bg-gmh-slate hover:bg-gmh-slate/90 text-white"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Send Message
                  </Button>
                )}
                {onSchedule && (
                  <Button 
                    variant="outline"
                    onClick={onSchedule}
                    className="border-gmh-amber text-gmh-amber hover:bg-gmh-amber/10"
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule Session
                  </Button>
                )}
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
