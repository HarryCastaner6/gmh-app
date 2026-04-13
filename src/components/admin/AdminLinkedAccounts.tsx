import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Link2, Search, Trash2, Users, Loader2 } from 'lucide-react';

interface UserResult {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  is_mentor: boolean;
}

interface LinkedGroup {
  linked_group_id: string;
  members: {
    id: string;
    user_id: string;
    label: string | null;
    profile: UserResult | null;
  }[];
}

export function AdminLinkedAccounts() {
  const [searchEmail, setSearchEmail] = useState('');
  const [searchResults, setSearchResults] = useState<UserResult[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<UserResult[]>([]);
  const [linkedGroups, setLinkedGroups] = useState<LinkedGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [linking, setLinking] = useState(false);
  const [loadingGroups, setLoadingGroups] = useState(false);

  const searchUsers = async () => {
    if (!searchEmail.trim()) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, avatar_url, is_mentor')
        .or(`email.ilike.%${searchEmail}%,full_name.ilike.%${searchEmail}%`)
        .limit(10);

      if (error) throw error;
      setSearchResults(data || []);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addToSelection = (user: UserResult) => {
    if (selectedUsers.find(u => u.id === user.id)) {
      toast.error('User already selected');
      return;
    }
    setSelectedUsers(prev => [...prev, user]);
  };

  const removeFromSelection = (userId: string) => {
    setSelectedUsers(prev => prev.filter(u => u.id !== userId));
  };

  const linkAccounts = async () => {
    if (selectedUsers.length < 2) {
      toast.error('Select at least 2 users to link');
      return;
    }

    setLinking(true);
    try {
      const groupId = crypto.randomUUID();

      for (const user of selectedUsers) {
        const { data: existing } = await supabase
          .from('linked_accounts')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (existing) {
          const { error } = await supabase
            .from('linked_accounts')
            .update({ linked_group_id: groupId })
            .eq('user_id', user.id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('linked_accounts')
            .insert({
              linked_group_id: groupId,
              user_id: user.id,
              label: user.is_mentor ? 'Mentor' : 'Finder',
            });
          if (error) throw error;
        }
      }

      toast.success(`Linked ${selectedUsers.length} accounts together`);
      setSelectedUsers([]);
      setSearchResults([]);
      setSearchEmail('');
      loadLinkedGroups();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLinking(false);
    }
  };

  const unlinkAccount = async (linkId: string) => {
    try {
      const { error } = await supabase
        .from('linked_accounts')
        .delete()
        .eq('id', linkId);

      if (error) throw error;
      toast.success('Account unlinked');
      loadLinkedGroups();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const loadLinkedGroups = async () => {
    setLoadingGroups(true);
    try {
      const { data, error } = await supabase
        .from('linked_accounts')
        .select('*')
        .order('linked_group_id');

      if (error) throw error;
      if (!data) return;

      const groupMap = new Map<string, typeof data>();
      for (const item of data) {
        const group = groupMap.get(item.linked_group_id) || [];
        group.push(item);
        groupMap.set(item.linked_group_id, group);
      }

      const groups: LinkedGroup[] = [];
      for (const [groupId, members] of groupMap) {
        const memberDetails = [];
        for (const member of members) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('id, full_name, email, avatar_url, is_mentor')
            .eq('id', member.user_id)
            .single();

          memberDetails.push({
            id: member.id,
            user_id: member.user_id,
            label: member.label,
            profile: profile || null,
          });
        }
        groups.push({ linked_group_id: groupId, members: memberDetails });
      }

      setLinkedGroups(groups);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoadingGroups(false);
    }
  };

  useEffect(() => {
    loadLinkedGroups();
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="w-5 h-5" />
            Link User Accounts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Label>Search by email or name</Label>
              <Input
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                placeholder="Enter email or name..."
                onKeyDown={(e) => e.key === 'Enter' && searchUsers()}
              />
            </div>
            <Button
              onClick={searchUsers}
              disabled={loading}
              className="mt-6"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search
            </Button>
          </div>

          {searchResults.length > 0 && (
            <div className="border rounded-lg divide-y">
              {searchResults.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-3">
                  <div>
                    <div className="font-medium">{user.full_name || 'Unknown'}</div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                    {user.is_mentor && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                        Mentor
                      </span>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => addToSelection(user)}
                    disabled={!!selectedUsers.find(u => u.id === user.id)}
                  >
                    {selectedUsers.find(u => u.id === user.id) ? 'Added' : 'Add'}
                  </Button>
                </div>
              ))}
            </div>
          )}

          {selectedUsers.length > 0 && (
            <div className="space-y-2">
              <Label>Selected accounts to link ({selectedUsers.length})</Label>
              <div className="border rounded-lg divide-y">
                {selectedUsers.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3">
                    <div>
                      <div className="font-medium">{user.full_name}</div>
                      <div className="text-sm text-muted-foreground">{user.email}</div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFromSelection(user.id)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                onClick={linkAccounts}
                disabled={selectedUsers.length < 2 || linking}
                className="w-full"
              >
                {linking ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Link2 className="w-4 h-4 mr-2" />
                )}
                Link {selectedUsers.length} Accounts
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Existing Linked Groups
            <Button size="sm" variant="outline" onClick={loadLinkedGroups} disabled={loadingGroups}>
              {loadingGroups ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Refresh'}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {linkedGroups.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No linked account groups yet</p>
          ) : (
            <div className="space-y-4">
              {linkedGroups.map((group) => (
                <div key={group.linked_group_id} className="border rounded-lg p-4">
                  <div className="text-xs text-muted-foreground mb-2">
                    Group: {group.linked_group_id.slice(0, 8)}...
                  </div>
                  <div className="space-y-2">
                    {group.members.map((member) => (
                      <div key={member.id} className="flex items-center justify-between bg-accent/30 rounded-lg p-3">
                        <div>
                          <div className="font-medium">
                            {member.profile?.full_name || 'Unknown'}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {member.profile?.email}
                          </div>
                          {member.label && (
                            <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">
                              {member.label}
                            </span>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => unlinkAccount(member.id)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
