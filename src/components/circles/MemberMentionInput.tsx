import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface Member {
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  role: string;
}

interface MemberMentionInputProps {
  circleId: string;
  value: string;
  onChange: (value: string) => void;
  onMention: (userId: string, userName: string) => void;
  mentionedUser: { id: string; name: string } | null;
  placeholder?: string;
  rows?: number;
  className?: string;
}

export function MemberMentionInput({
  circleId,
  value,
  onChange,
  onMention,
  mentionedUser,
  placeholder = "Type @ to mention someone...",
  rows = 2,
  className,
}: MemberMentionInputProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [mentionStart, setMentionStart] = useState<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetchMembers();
  }, [circleId]);

  const fetchMembers = async () => {
    // First fetch circle to identify the guide
    const { data: circleData } = await supabase
      .from("circles")
      .select("guide_id")
      .eq("id", circleId)
      .single();

    const guideId = circleData?.guide_id;

    // Fetch circle members
    const { data: membersData, error: membersError } = await supabase
      .from("circle_members")
      .select("user_id, role")
      .eq("circle_id", circleId)
      .eq("payment_status", "active");

    if (membersError || !membersData) {
      console.error("Error fetching members:", membersError);
      return;
    }

    // Get unique user IDs, include guide even if not in members table
    const userIds = [...new Set([
      ...(guideId ? [guideId] : []),
      ...membersData.map(m => m.user_id).filter(Boolean),
    ])];
    
    if (userIds.length === 0) {
      setMembers([]);
      return;
    }

    // Fetch profiles for these users
    const { data: profilesData, error: profilesError } = await supabase
      .from("profiles")
      .select("id, full_name, avatar_url")
      .in("id", userIds);

    if (profilesError) {
      console.error("Error fetching profiles:", profilesError);
    }

    // Create a map of profiles
    const profilesMap = new Map(
      (profilesData || []).map(p => [p.id, { full_name: p.full_name, avatar_url: p.avatar_url }])
    );

    // Build role map from membersData
    const roleMap = new Map(membersData.map(m => [m.user_id, m.role]));

    // Combine all users with profile data, guide first
    const allUserIds = [...new Set([
      ...(guideId ? [guideId] : []),
      ...membersData.filter(m => m.user_id).map(m => m.user_id!),
    ])];

    const formattedMembers = allUserIds.map((uid) => ({
      user_id: uid,
      role: uid === guideId ? "guide" : (roleMap.get(uid) || "member"),
      full_name: profilesMap.get(uid)?.full_name || "Unknown",
      avatar_url: profilesMap.get(uid)?.avatar_url || null,
    }));
    
    setMembers(formattedMembers);
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const cursorPos = e.target.selectionStart || 0;
    
    // Check for @ trigger
    const textBeforeCursor = newValue.slice(0, cursorPos);
    const atIndex = textBeforeCursor.lastIndexOf("@");
    
    if (atIndex !== -1) {
      const textAfterAt = textBeforeCursor.slice(atIndex + 1);
      // Only show suggestions if @ is at start or after space
      const charBeforeAt = atIndex > 0 ? newValue[atIndex - 1] : " ";
      
      if ((charBeforeAt === " " || charBeforeAt === "\n" || atIndex === 0) && 
          !textAfterAt.includes(" ")) {
        setMentionStart(atIndex);
        setSearchTerm(textAfterAt.toLowerCase());
        setShowSuggestions(true);
      } else {
        setShowSuggestions(false);
      }
    } else {
      setShowSuggestions(false);
    }
    
    onChange(newValue);
  };

  const selectMember = (member: Member) => {
    if (mentionStart === null) return;
    
    // Replace @searchTerm with the member name
    const beforeMention = value.slice(0, mentionStart);
    const afterMention = value.slice(mentionStart + searchTerm.length + 1);
    const newValue = `${beforeMention}@${member.full_name} ${afterMention}`;
    
    onChange(newValue);
    onMention(member.user_id, member.full_name);
    setShowSuggestions(false);
    setSearchTerm("");
    setMentionStart(null);
    
    // Focus back to textarea
    textareaRef.current?.focus();
  };

  const filteredMembers = members.filter((m) =>
    m.full_name.toLowerCase().includes(searchTerm)
  );

  const clearMention = () => {
    onMention("", "");
  };

  return (
    <div className="relative">
      {mentionedUser?.id && (
        <div className="flex items-center gap-2 mb-2 px-2 py-1 bg-primary/10 rounded-lg text-sm">
          <span className="text-muted-foreground">Asking:</span>
          <span className="font-medium text-primary">@{mentionedUser.name}</span>
          <button
            onClick={clearMention}
            className="ml-auto text-muted-foreground hover:text-foreground text-xs"
          >
            ✕
          </button>
        </div>
      )}
      
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        rows={rows}
        className={cn("resize-none", className)}
      />
      
      {showSuggestions && filteredMembers.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-background border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {filteredMembers.slice(0, 5).map((member) => (
            <button
              key={member.user_id}
              onClick={() => selectMember(member)}
              className="w-full flex items-center gap-3 p-2 hover:bg-muted text-left"
            >
              <Avatar className="h-6 w-6">
                <AvatarImage src={member.avatar_url || undefined} />
                <AvatarFallback className="text-xs">
                  {member.full_name?.charAt(0) || "?"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{member.full_name}</p>
                {member.role === "guide" && (
                  <span className="text-xs text-amber-600">Mentor</span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
