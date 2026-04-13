import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, UserPlus, MessageCircle, Sparkles } from "lucide-react";
import { CozyCard } from "./CozyCircleShell";

interface MemberProfile {
  id: string;
  full_name: string;
  bio: string | null;
  avatar_url: string | null;
  expertise_areas: string[] | null;
}

interface LominaMemberSuggestionsProps {
  circleId: string;
}

export function LominaMemberSuggestions({ circleId }: LominaMemberSuggestionsProps) {
  const { user } = useAuth();
  const [members, setMembers] = useState<MemberProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState<{ member: MemberProfile; reason: string }[]>([]);

  useEffect(() => {
    fetchMembersAndGenerateSuggestions();
  }, [circleId, user]);

  const fetchMembersAndGenerateSuggestions = async () => {
    if (!circleId || !user) return;

    try {
      // Fetch all active circle members except current user
      const { data: memberData } = await supabase
        .from("circle_members")
        .select(`
          user_id,
          profiles:user_id(id, full_name, bio, avatar_url)
        `)
        .eq("circle_id", circleId)
        .eq("payment_status", "active")
        .neq("user_id", user.id);

      const profiles: MemberProfile[] = (memberData || [])
        .map(m => m.profiles as any)
        .filter((p): p is MemberProfile => p !== null && p.full_name !== null)
        .map(p => ({ ...p, expertise_areas: null }));

      setMembers(profiles);

      // Generate simple suggestions based on profile data
      // In production, this would call Lumina for smarter matching
      const generated = profiles.slice(0, 3).map(member => ({
        member,
        reason: generateSimpleReason(member),
      }));

      setSuggestions(generated);
    } catch (error) {
      console.error("Error fetching members:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateSimpleReason = (member: MemberProfile): string => {
    if (member.expertise_areas && member.expertise_areas.length > 0) {
      return `Expertise in ${member.expertise_areas[0]}`;
    }
    if (member.bio) {
      return "Shares similar interests";
    }
    return "Active in this Circle";
  };

  if (loading) {
    return (
      <CozyCard title="Connect With">
        <div className="flex justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-[hsl(237,17%,37%)]" />
        </div>
      </CozyCard>
    );
  }

  if (suggestions.length === 0) {
    return (
      <CozyCard title="Connect With">
        <p className="text-sm text-[hsl(237,17%,37%)] text-center py-4">
          More members joining soon!
        </p>
      </CozyCard>
    );
  }

  return (
    <CozyCard title="You Might Connect With" subtitle="Scout suggestions">
      <div className="space-y-3">
        {suggestions.map(({ member, reason }) => (
          <div
            key={member.id}
            className="flex items-center gap-3 p-3 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F4FB] transition-colors group"
          >
            <div
              className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white font-medium"
              style={{
                background: "radial-gradient(circle at 25% 20%, #F9F9FF 0%, #215F8B 40%, #030636 100%)"
              }}
            >
              {member.full_name?.charAt(0) || "?"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-[hsl(240,92%,11%)] truncate">
                {member.full_name}
              </p>
              <p className="text-xs text-[hsl(237,17%,37%)] flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-[hsl(41,82%,52%)]" />
                {reason}
              </p>
            </div>
            <button 
              className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-full hover:bg-white"
              title="Send a message"
            >
              <MessageCircle className="h-4 w-4 text-[hsl(240,92%,11%)]" />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-3 pt-3 border-t border-[hsl(233,20%,90%)]">
        <p className="text-xs text-[hsl(237,17%,37%)] flex items-center gap-1.5">
          <span className="text-[hsl(41,82%,52%)]">Φ</span>
          Based on shared interests and activity
        </p>
      </div>
    </CozyCard>
  );
}
