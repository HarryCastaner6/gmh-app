import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { 
  Shield, 
  Users, 
  Settings, 
  Crown, 
  Search,
  UserPlus,
  Edit,
  Trash2,
  Award
} from 'lucide-react';

interface TeamMember {
  id: string;
  user_id: string;
  role: string;
  permissions: any; // Use any to handle Json type from Supabase
  is_hidden: boolean;
  created_at: string;
  added_by: string;
  profiles?: {
    full_name: string;
    email: string;
    is_admin: boolean;
  };
}

export const RoleManagement = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('moderator');

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('team_members')
        .select(`
          *,
          profiles!user_id(full_name, email, is_admin)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTeamMembers((data || []).map(member => ({
        ...member,
        permissions: member.permissions || { manage_users: false, manage_content: false, view_dashboard: true }
      })));
    } catch (error) {
      console.error('Error fetching team members:', error);
      toast({
        title: 'Error',
        description: 'Failed to load team members',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const addTeamMember = async () => {
    if (!newMemberEmail.trim()) return;

    try {
      // First, find the user by email
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', newMemberEmail.toLowerCase())
        .single();

      if (profileError || !profileData) {
        toast({
          title: 'User not found',
          description: 'No user found with that email address',
          variant: 'destructive',
        });
        return;
      }

      // Add them as a team member
      const { error } = await supabase
        .from('team_members')
        .insert({
          user_id: profileData.id,
          role: newMemberRole,
          added_by: user?.id || '',
          permissions: {
            manage_users: newMemberRole === 'admin',
            manage_content: true,
            view_dashboard: true
          }
        });

      if (error) throw error;

      // Update their admin status if needed
      if (newMemberRole === 'admin') {
        await supabase
          .from('profiles')
          .update({ is_admin: true })
          .eq('id', profileData.id);
      }

      toast({
        title: 'Success',
        description: 'Team member added successfully',
      });

      setShowAddMember(false);
      setNewMemberEmail('');
      setNewMemberRole('moderator');
      fetchTeamMembers();
    } catch (error) {
      console.error('Error adding team member:', error);
      toast({
        title: 'Error',
        description: 'Failed to add team member',
        variant: 'destructive',
      });
    }
  };

  const updatePermissions = async (memberId: string, permissions: any) => {
    try {
      const { error } = await supabase
        .from('team_members')
        .update({ permissions })
        .eq('id', memberId);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Permissions updated successfully',
      });

      fetchTeamMembers();
    } catch (error) {
      console.error('Error updating permissions:', error);
      toast({
        title: 'Error',
        description: 'Failed to update permissions',
        variant: 'destructive',
      });
    }
  };

  const removeTeamMember = async (memberId: string) => {
    try {
      const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', memberId);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Team member removed successfully',
      });

      fetchTeamMembers();
    } catch (error) {
      console.error('Error removing team member:', error);
      toast({
        title: 'Error',
        description: 'Failed to remove team member',
        variant: 'destructive',
      });
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Shield className="h-4 w-4 text-red-500" />;
      case 'moderator': return <Award className="h-4 w-4 text-blue-500" />;
      default: return <Users className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRoleBadge = (role: string) => {
    const variants = {
      admin: "bg-red-500 text-white",
      moderator: "bg-blue-500 text-white", 
      member: "bg-gray-500 text-white"
    };
    return variants[role as keyof typeof variants] || variants.member;
  };

  const filteredMembers = teamMembers.filter(member =>
    member.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.profiles?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gmh-slate">Team & Role Management</h2>
          <p className="text-muted-foreground">Manage admin and moderator roles</p>
        </div>
        <Dialog open={showAddMember} onOpenChange={setShowAddMember}>
          <DialogTrigger asChild>
            <Button variant="hero" className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Add Team Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Team Member</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="user@example.com"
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
              <Button onClick={addTeamMember} className="w-full">
                Add Member
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search team members..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Team Members List */}
      <div className="grid gap-4">
        {filteredMembers.map((member) => (
          <Card key={member.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gmh-amber rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold">
                      {member.profiles?.full_name?.[0]?.toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{member.profiles?.full_name}</h3>
                      {getRoleIcon(member.role)}
                      <Badge className={getRoleBadge(member.role)}>
                        {member.role}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {member.profiles?.email}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {/* Permissions Summary */}
                  <div className="flex gap-1">
                    {member.permissions?.manage_users && (
                      <Badge variant="outline" className="text-xs">Users</Badge>
                    )}
                    {member.permissions?.manage_content && (
                      <Badge variant="outline" className="text-xs">Content</Badge>
                    )}
                    {member.permissions?.view_dashboard && (
                      <Badge variant="outline" className="text-xs">Dashboard</Badge>
                    )}
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeTeamMember(member.id)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredMembers.length === 0 && !loading && (
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No team members found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery ? 'No members match your search' : 'Start by adding team members'}
              </p>
              <Button variant="outline" onClick={() => setShowAddMember(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Team Member
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};