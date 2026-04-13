import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Crown, Shield, Loader2, Users, Lock, Sparkles, MessageCircle, UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { CozyBody, CozyCard } from "./CozyCircleShell";

interface Profile {
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
}

interface MemberRow {
  id: string;
  user_id: string;
  role: string;
  joined_at: string;
  profiles: Profile | null;
}

interface CircleMembersProps {
  circleId: string;
  isMember: boolean;
  isGuide?: boolean;
  canRemoveMembers?: boolean;
  canApproveMembers?: boolean;
}

export function CircleMembers({ 
  circleId, 
  isMember, 
  isGuide = false, 
  canRemoveMembers = false,
  canApproveMembers = false 
}: CircleMembersProps) {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMembers();
  }, [circleId]);

  const fetchMembers = async () => {
    try {
      const { data, error } = await supabase
        .from("circle_members")
        .select(`
          id,
          user_id,
          role,
          joined_at,
          profiles:user_id (
            full_name,
            avatar_url,
            bio
          )
        `)
        .eq("circle_id", circleId)
        .eq("payment_status", "active")
        .order("joined_at", { ascending: true });

      if (error) throw error;
      setMembers((data || []) as MemberRow[]);
    } catch (error) {
      console.error("Error fetching members:", error);
      toast.error("Failed to load members");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    try {
      const { error } = await supabase
        .from("circle_members")
        .update({ payment_status: "removed" })
        .eq("id", memberId);

      if (error) throw error;
      toast.success(`${memberName} has been removed from the circle`);
      fetchMembers();
    } catch (error) {
      console.error("Error removing member:", error);
      toast.error("Failed to remove member");
    }
  };

  const getRoleIcon = (role: string | null) => {
    if (role === "guide" || role === "mentor") return <Crown className="h-4 w-4 text-[hsl(41,82%,52%)]" />;
    if (role === "council") return <Shield className="h-4 w-4 text-[hsl(240,92%,40%)]" />;
    return null;
  };

  const getRoleBadge = (role: string | null) => {
    if (role === "guide" || role === "mentor") {
      return <Badge className="bg-[hsl(41,82%,52%)]/10 text-[hsl(41,82%,40%)] rounded-full border-0">Guide</Badge>;
    }
    if (role === "council") {
      return <Badge className="bg-[hsl(240,92%,11%)]/10 text-[hsl(240,92%,30%)] rounded-full border-0">Council</Badge>;
    }
    return null;
  };

  // Non-member preview
  if (!isMember) {
    return (
      <CozyBody>
        <CozyCard className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[hsl(41,82%,52%)]/10 flex items-center justify-center">
            <Lock className="h-8 w-8 text-[hsl(41,82%,52%)]" />
          </div>
          <h3 className="text-lg font-semibold text-[hsl(240,92%,11%)] mb-2">Circle Members</h3>
          <p className="text-[hsl(237,17%,37%)]">Join this Circle to see and connect with members</p>
        </CozyCard>
      </CozyBody>
    );
  }

  if (loading) {
    return (
      <CozyBody>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin mr-2 text-[hsl(237,17%,37%)]" />
          <span className="text-[hsl(237,17%,37%)]">Loading members...</span>
        </div>
      </CozyBody>
    );
  }

  // Separate guides/council from regular members
  const leaders = members.filter(m => m.role === "guide" || m.role === "mentor" || m.role === "council");
  const regularMembers = members.filter(m => !["guide", "mentor", "council"].includes(m.role || ""));

  return (
    <CozyBody>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[hsl(41,82%,52%)]/10 flex items-center justify-center">
            <Users className="h-5 w-5 text-[hsl(41,82%,52%)]" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[hsl(240,92%,11%)]">Circle Members</h2>
            <p className="text-sm text-[hsl(237,17%,37%)]">{members.length} members</p>
          </div>
        </div>
      </div>

      {/* Scout Connection Suggestion - hidden until Scout is ready */}

      {/* Leaders Section */}
      {leaders.length > 0 && (
        <div className="mb-8">
          <h3 className="text-base font-semibold text-[hsl(240,92%,11%)] mb-4 flex items-center gap-2">
            <Crown className="h-4 w-4 text-[hsl(41,82%,52%)]" />
            Circle Leadership
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {leaders.map((member) => {
              const profile = member.profiles;
              const fullName = profile?.full_name || "Unknown Member";
              const avatarUrl = profile?.avatar_url;
              const bio = profile?.bio;

              return (
                <CozyCard key={member.id} className="flex items-start gap-4">
                  <Avatar className="h-14 w-14">
                    <AvatarImage src={avatarUrl || undefined} />
                    <AvatarFallback className="bg-[hsl(41,82%,52%)]/10 text-[hsl(240,92%,11%)]">
                      {fullName.charAt(0) || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {getRoleIcon(member.role)}
                      <span className="font-semibold text-[hsl(240,92%,11%)] truncate">{fullName}</span>
                    </div>
                    {getRoleBadge(member.role)}
                    {bio && (
                      <p className="text-sm text-[hsl(237,17%,37%)] mt-2 line-clamp-2">{bio}</p>
                    )}
                  </div>
                </CozyCard>
              );
            })}
          </div>
        </div>
      )}

      {/* Regular Members */}
      {regularMembers.length === 0 ? (
        <CozyCard className="text-center py-8">
          <p className="text-[hsl(237,17%,37%)]">No other members yet</p>
        </CozyCard>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {regularMembers.map((member) => {
            const profile = member.profiles;
            const fullName = profile?.full_name || "Unknown Member";
            const avatarUrl = profile?.avatar_url;

            return (
              <CozyCard key={member.id} className="text-center p-4 hover:shadow-lg transition-shadow">
                <Avatar className="h-16 w-16 mx-auto mb-3">
                  <AvatarImage src={avatarUrl || undefined} />
                  <AvatarFallback className="bg-[hsl(48,23%,96%)] text-[hsl(240,92%,11%)]">
                    {fullName.charAt(0) || "?"}
                  </AvatarFallback>
                </Avatar>
                <p className="font-medium text-[hsl(240,92%,11%)] text-sm truncate">{fullName}</p>
                <p className="text-xs text-[hsl(237,17%,37%)]/70 mt-1">
                  Joined {new Date(member.joined_at).toLocaleDateString()}
                </p>
                {(isGuide || canRemoveMembers) && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="mt-2 text-destructive hover:text-destructive hover:bg-destructive/10 h-7 text-xs">
                        <UserMinus className="h-3 w-3 mr-1" />
                        Remove
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove Member</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to remove {fullName} from this circle? They will lose access immediately.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleRemoveMember(member.id, fullName)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Remove
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </CozyCard>
            );
          })}
        </div>
      )}
    </CozyBody>
  );
}