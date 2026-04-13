import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Shield, UserPlus, Settings, Trash2, Users, Crown, Loader2 } from 'lucide-react';

interface CouncilMember {
  id: string;
  user_id: string;
  can_approve_members: boolean;
  can_remove_members: boolean;
  can_pin_posts: boolean;
  can_moderate_content: boolean;
  can_send_announcements: boolean;
  can_view_analytics: boolean;
  can_manage_events: boolean;
  can_manage_settings: boolean;
  granted_at: string;
  profile?: {
    full_name: string | null;
    avatar_url: string | null;
    email: string | null;
  };
}

interface CircleMember {
  id: string;
  user_id: string;
  role: string;
  profiles: {
    full_name: string | null;
    avatar_url: string | null;
    email: string | null;
  } | null;
}

interface CouncilManagementProps {
  circleId: string;
  isGuide: boolean;
}

export function CouncilManagement({ circleId, isGuide }: CouncilManagementProps) {
  const { user } = useAuth();
  const [councilMembers, setCouncilMembers] = useState<CouncilMember[]>([]);
  const [circleMembers, setCircleMembers] = useState<CircleMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [editingMember, setEditingMember] = useState<CouncilMember | null>(null);

  useEffect(() => {
    fetchData();
  }, [circleId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch council members with their profiles
      const { data: councilData, error: councilError } = await supabase
        .from('circle_council_permissions')
        .select('*')
        .eq('circle_id', circleId);

      if (councilError) throw councilError;

      // Fetch profile info for council members
      if (councilData && councilData.length > 0) {
        const userIds = councilData.map(c => c.user_id);
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url, email')
          .in('id', userIds);

        const councilWithProfiles = councilData.map(council => ({
          ...council,
          profile: profiles?.find(p => p.id === council.user_id) || null
        }));
        setCouncilMembers(councilWithProfiles);
      } else {
        setCouncilMembers([]);
      }

      // Fetch all circle members with active payment status (excluding council members)
      const { data: members, error: membersError } = await supabase
        .from('circle_members')
        .select(`
          id,
          user_id,
          role,
          profiles:user_id (
            full_name,
            avatar_url,
            email
          )
        `)
        .eq('circle_id', circleId)
        .eq('role', 'member')
        .eq('payment_status', 'active');

      if (membersError) throw membersError;
      setCircleMembers(members || []);
    } catch (error) {
      console.error('Error fetching council data:', error);
      toast.error('Failed to load council data');
    } finally {
      setLoading(false);
    }
  };

  const addCouncilMember = async () => {
    if (!selectedMemberId || !user) return;

    try {
      const { error } = await supabase
        .from('circle_council_permissions')
        .insert({
          circle_id: circleId,
          user_id: selectedMemberId,
          granted_by: user.id,
          can_pin_posts: true,
          can_moderate_content: true,
          can_manage_events: true,
        });

      if (error) throw error;

      // Update member role in circle_members
      await supabase
        .from('circle_members')
        .update({ role: 'council' })
        .eq('circle_id', circleId)
        .eq('user_id', selectedMemberId);

      toast.success('Council member added successfully');
      setAddDialogOpen(false);
      setSelectedMemberId('');
      fetchData();
    } catch (error) {
      console.error('Error adding council member:', error);
      toast.error('Failed to add council member');
    }
  };

  const removeCouncilMember = async (memberId: string, userId: string) => {
    try {
      const { error } = await supabase
        .from('circle_council_permissions')
        .delete()
        .eq('id', memberId);

      if (error) throw error;

      // Revert role back to member
      await supabase
        .from('circle_members')
        .update({ role: 'member' })
        .eq('circle_id', circleId)
        .eq('user_id', userId);

      toast.success('Council member removed');
      fetchData();
    } catch (error) {
      console.error('Error removing council member:', error);
      toast.error('Failed to remove council member');
    }
  };

  const updatePermissions = async (memberId: string, permissions: Partial<CouncilMember>) => {
    try {
      const { error } = await supabase
        .from('circle_council_permissions')
        .update(permissions)
        .eq('id', memberId);

      if (error) throw error;

      toast.success('Permissions updated');
      setEditingMember(null);
      fetchData();
    } catch (error) {
      console.error('Error updating permissions:', error);
      toast.error('Failed to update permissions');
    }
  };

  if (!isGuide) {
    return null;
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const availableMembers = circleMembers.filter(
    m => !councilMembers.some(c => c.user_id === m.user_id)
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle>Council Members</CardTitle>
          </div>
          <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" disabled={availableMembers.length === 0}>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Council Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Council Member</DialogTitle>
                <DialogDescription>
                  Select a circle member to promote to council. Council members can help moderate and manage the circle.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Select value={selectedMemberId} onValueChange={setSelectedMemberId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a member" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableMembers.map((member) => (
                      <SelectItem key={member.user_id} value={member.user_id}>
                        {member.profiles?.full_name || member.profiles?.email || 'Unknown'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={addCouncilMember} disabled={!selectedMemberId} className="w-full">
                  Add to Council
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        <CardDescription>
          Trusted members who help manage your circle with specific permissions
        </CardDescription>
      </CardHeader>
      <CardContent>
        {councilMembers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No council members yet</p>
            <p className="text-sm">Add trusted members to help manage your circle</p>
          </div>
        ) : (
          <div className="space-y-4">
            {councilMembers.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={member.profile?.avatar_url || undefined} />
                    <AvatarFallback>
                      {member.profile?.full_name?.[0] || 'C'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {member.profile?.full_name || member.profile?.email || 'Unknown'}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        <Crown className="h-3 w-3 mr-1" />
                        Council
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Added {new Date(member.granted_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm" onClick={() => setEditingMember(member)}>
                        <Settings className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Permissions</DialogTitle>
                        <DialogDescription>
                          Configure what {member.profile?.full_name || 'this council member'} can do
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 pt-4">
                        <PermissionToggle
                          label="Moderate Content"
                          description="Can hide or remove inappropriate posts"
                          checked={member.can_moderate_content}
                          onChange={(checked) => updatePermissions(member.id, { can_moderate_content: checked })}
                        />
                        <PermissionToggle
                          label="Pin Posts"
                          description="Can pin important posts to the top"
                          checked={member.can_pin_posts}
                          onChange={(checked) => updatePermissions(member.id, { can_pin_posts: checked })}
                        />
                        <PermissionToggle
                          label="Manage Events"
                          description="Can create and manage circle events"
                          checked={member.can_manage_events}
                          onChange={(checked) => updatePermissions(member.id, { can_manage_events: checked })}
                        />
                        <PermissionToggle
                          label="Approve Members"
                          description="Can approve or reject membership applications"
                          checked={member.can_approve_members}
                          onChange={(checked) => updatePermissions(member.id, { can_approve_members: checked })}
                        />
                        <PermissionToggle
                          label="Remove Members"
                          description="Can remove members from the circle"
                          checked={member.can_remove_members}
                          onChange={(checked) => updatePermissions(member.id, { can_remove_members: checked })}
                        />
                        <PermissionToggle
                          label="Send Announcements"
                          description="Can send announcements to all members"
                          checked={member.can_send_announcements}
                          onChange={(checked) => updatePermissions(member.id, { can_send_announcements: checked })}
                        />
                        <PermissionToggle
                          label="View Analytics"
                          description="Can view circle analytics and insights"
                          checked={member.can_view_analytics}
                          onChange={(checked) => updatePermissions(member.id, { can_view_analytics: checked })}
                        />
                        <PermissionToggle
                          label="Manage Settings & AI Brain"
                          description="Can access circle settings and configure AI brain"
                          checked={member.can_manage_settings}
                          onChange={(checked) => updatePermissions(member.id, { can_manage_settings: checked })}
                        />
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => removeCouncilMember(member.id, member.user_id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PermissionToggle({
  label,
  description,
  checked,
  onChange
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-0.5">
        <Label>{label}</Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
