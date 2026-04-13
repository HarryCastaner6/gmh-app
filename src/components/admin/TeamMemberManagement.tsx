import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { 
  UserPlus, 
  Eye, 
  EyeOff, 
  Trash2, 
  Edit, 
  Crown,
  Shield,
  Users,
  Settings
} from "lucide-react";

interface TeamMember {
  id: string;
  user_id: string;
  role: string;
  permissions: any;
  is_hidden: boolean;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
    avatar_url?: string;
  };
}

interface TeamMemberManagementProps {
  onTeamMembersChange: () => void;
}

export function TeamMemberManagement({ onTeamMembersChange }: TeamMemberManagementProps) {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("admin");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('team_members')
        .select(`
          id,
          user_id,
          role,
          permissions,
          is_hidden,
          created_at,
          profiles!user_id (
            full_name,
            email,
            avatar_url
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTeamMembers(data || []);
    } catch (error) {
      console.error('Error fetching team members:', error);
      toast({
        title: "Error",
        description: "Failed to fetch team members",
        variant: "destructive",
      });
    }
  };

  const addTeamMember = async () => {
    if (!newMemberEmail.trim()) return;
    
    setLoading(true);
    try {
      // First, find the user by email
      const { data: userProfile, error: userError } = await supabase
        .from('profiles')
        .select('id, email, full_name')
        .eq('email', newMemberEmail.trim())
        .single();

      if (userError || !userProfile) {
        toast({
          title: "Error",
          description: "User not found with this email address",
          variant: "destructive",
        });
        return;
      }

      // Set permissions based on role
      const permissions = {
        view_dashboard: true,
        manage_users: newMemberRole === 'admin' || newMemberRole === 'main_admin',
        manage_content: newMemberRole === 'admin' || newMemberRole === 'main_admin',
        manage_team: newMemberRole === 'main_admin'
      };

      // Add to team_members table
      const { error: teamError } = await supabase
        .from('team_members')
        .insert({
          user_id: userProfile.id,
          role: newMemberRole,
          permissions,
          added_by: (await supabase.auth.getUser()).data.user?.id
        });

      if (teamError) throw teamError;

      // Update user's is_admin status
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ is_admin: true })
        .eq('id', userProfile.id);

      if (profileError) throw profileError;

      toast({
        title: "Success",
        description: `${userProfile.full_name || userProfile.email} has been added as a team member`,
      });

      setNewMemberEmail("");
      setNewMemberRole("admin");
      setIsAddDialogOpen(false);
      fetchTeamMembers();
      onTeamMembersChange();
    } catch (error: any) {
      console.error('Error adding team member:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to add team member",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleMemberVisibility = async (member: TeamMember) => {
    try {
      const { error } = await supabase
        .from('team_members')
        .update({ is_hidden: !member.is_hidden })
        .eq('id', member.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Team member ${member.is_hidden ? 'shown' : 'hidden'} successfully`,
      });

      fetchTeamMembers();
      onTeamMembersChange();
    } catch (error: any) {
      console.error('Error toggling visibility:', error);
      toast({
        title: "Error",
        description: "Failed to update team member visibility",
        variant: "destructive",
      });
    }
  };

  const removeMemberFromTeam = async (member: TeamMember) => {
    if (member.role === 'main_admin') {
      toast({
        title: "Error",
        description: "Cannot remove the main admin",
        variant: "destructive",
      });
      return;
    }

    try {
      // Remove from team_members table
      const { error: teamError } = await supabase
        .from('team_members')
        .delete()
        .eq('id', member.id);

      if (teamError) throw teamError;

      // Update user's is_admin status to false
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ is_admin: false })
        .eq('id', member.user_id);

      if (profileError) throw profileError;

      toast({
        title: "Success",
        description: "Team member removed successfully",
      });

      fetchTeamMembers();
      onTeamMembersChange();
    } catch (error: any) {
      console.error('Error removing team member:', error);
      toast({
        title: "Error",
        description: "Failed to remove team member",
        variant: "destructive",
      });
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'main_admin':
        return 'bg-gmh-amber text-white';
      case 'admin':
        return 'bg-blue-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'main_admin':
        return Crown;
      case 'admin':
        return Shield;
      default:
        return Users;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-gmh-amber" />
            Team Member Management
          </CardTitle>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="navy" size="sm">
                <UserPlus className="w-4 h-4 mr-2" />
                Add Team Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Team Member</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter team member's email"
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="role">Role</Label>
                  <Select value={newMemberRole} onValueChange={setNewMemberRole}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="moderator">Moderator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsAddDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={addTeamMember} 
                    disabled={loading || !newMemberEmail.trim()}
                  >
                    {loading ? "Adding..." : "Add Member"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {teamMembers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No team members found
            </div>
          ) : (
            teamMembers.map((member) => {
              const RoleIcon = getRoleIcon(member.role);
              return (
                <div
                  key={member.id}
                  className={`flex items-center justify-between p-4 border rounded-lg ${
                    member.is_hidden ? 'opacity-50 bg-gray-50' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gmh-slate/10 rounded-full flex items-center justify-center">
                      <RoleIcon className="w-5 h-5 text-gmh-slate" />
                    </div>
                    <div>
                      <div className="font-medium text-gmh-slate">
                        {member.profiles.full_name || 'Unknown User'}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {member.profiles.email}
                      </div>
                    </div>
                    <Badge className={getRoleBadgeColor(member.role)}>
                      {member.role.replace('_', ' ').toUpperCase()}
                    </Badge>
                    {member.is_hidden && (
                      <Badge variant="secondary">Hidden</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleMemberVisibility(member)}
                      title={member.is_hidden ? "Show member" : "Hide member"}
                    >
                      {member.is_hidden ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4" />
                      )}
                    </Button>
                    {member.role !== 'main_admin' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeMemberFromTeam(member)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        title="Remove from team"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}