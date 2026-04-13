import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CozyBody, CozyCard } from "./CozyCircleShell";
import { ProfileAvatar } from "@/components/ui/profile-avatar";
import { Users, Calendar, DollarSign, Target, Heart, MessageCircle } from "lucide-react";

interface CircleHomeProps {
  circle: {
    id: string;
    name: string;
    description: string | null;
    topic: string;
    current_members: number | null;
    max_members: number | null;
    price_cents: number;
    image_url: string | null;
    guide_id: string | null;
    welcome_message?: string | null;
    target_audience?: string | null;
    short_description?: string | null;
    tags?: string[] | null;
  };
  isMember?: boolean;
  onNavigate?: (tab: string) => void;
}

interface GuideInfo {
  full_name: string | null;
  avatar_url: string | null;
  mentor_avatar_url: string | null;
  bio: string | null;
}

export function CircleHomeUpdated({ circle, isMember = false, onNavigate }: CircleHomeProps) {
  const [guide, setGuide] = useState<GuideInfo | null>(null);

  useEffect(() => {
    if (circle.guide_id) {
      fetchGuideInfo();
    }
  }, [circle.guide_id]);

  const fetchGuideInfo = async () => {
    if (!circle.guide_id) return;
    
    const { data } = await supabase
      .from('profiles')
      .select('full_name, avatar_url, mentor_avatar_url, bio')
      .eq('id', circle.guide_id)
      .single();

    if (data) {
      setGuide(data);
    }
  };

  const formatPrice = (cents: number) => {
    if (cents === 0) return "Free";
    return `$${(cents / 100).toFixed(0)}/month`;
  };

  return (
    <CozyBody>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* About This Circle */}
        <CozyCard title="ABOUT THIS CIRCLE">
          <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            {circle.short_description && (
              <p className="font-medium text-foreground">{circle.short_description}</p>
            )}
            {circle.description && (
              <p>{circle.description}</p>
            )}
            {!circle.description && !circle.short_description && (
              <p className="italic">No description provided yet.</p>
            )}
            
            {/* Quick Stats */}
            <div className="pt-4 border-t space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <Users className="h-4 w-4 text-primary" />
                <span>{circle.current_members || 0} {circle.max_members && circle.max_members < 9999 ? `of ${circle.max_members}` : ''} members</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <DollarSign className="h-4 w-4 text-primary" />
                <span>{formatPrice(circle.price_cents)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Target className="h-4 w-4 text-primary" />
                <span>{circle.topic}</span>
              </div>
            </div>
          </div>
        </CozyCard>

        {/* Who This Is For */}
        <CozyCard title="WHO THIS IS FOR">
          <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
            {circle.target_audience ? (
              <p>{circle.target_audience}</p>
            ) : (
              <p className="italic">Target audience not specified.</p>
            )}
            
            {circle.tags && circle.tags.length > 0 && (
              <div className="pt-3 border-t">
                <p className="font-medium text-foreground mb-2">Topics covered:</p>
                <div className="flex flex-wrap gap-1.5">
                  {circle.tags.map((tag, idx) => (
                    <span 
                      key={idx}
                      className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CozyCard>

        {/* Your Guide */}
        <CozyCard title="YOUR GUIDE">
          <div className="space-y-4">
            {guide ? (
              <>
                <div className="flex items-center gap-3">
                  <ProfileAvatar 
                    avatarUrl={guide.mentor_avatar_url || guide.avatar_url}
                    fullName={guide.full_name || "Guide"}
                    size="lg"
                  />
                  <div>
                    <p className="font-medium text-foreground">{guide.full_name}</p>
                    <p className="text-xs text-muted-foreground">Circle Guide</p>
                  </div>
                </div>
                {guide.bio && (
                  <p className="text-sm text-muted-foreground line-clamp-4">{guide.bio}</p>
                )}
              </>
            ) : circle.guide_id ? (
              <div className="space-y-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-muted" />
                  <div className="space-y-2">
                    <div className="h-4 w-24 bg-muted rounded" />
                    <div className="h-3 w-16 bg-muted rounded" />
                  </div>
                </div>
                <div className="h-16 bg-muted rounded" />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">No guide assigned.</p>
            )}
            
            {circle.welcome_message && (
              <div className="pt-3 border-t">
                <div className="flex items-start gap-2">
                  <MessageCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-foreground mb-1">Welcome Message</p>
                    <p className="text-sm text-muted-foreground italic">"{circle.welcome_message}"</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CozyCard>
      </div>
    </CozyBody>
  );
}
