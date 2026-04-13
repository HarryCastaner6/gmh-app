import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Users, UserX, UserCheck, MessageSquare, Search, Eye, Trash2, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AdminActionHistory } from './AdminActionHistory';

interface UserProfile {
  id: string;
  full_name?: string;
  email?: string;
  is_mentor: boolean;
  account_type: string;
  created_at: string;
  country?: string;
  city?: string;
  bio?: string;
  website_status?: string;
  approved_website_url?: string;
  date_of_birth?: string;
  gender?: string;
}

const calculateAge = (dateOfBirth: string): number | null => {
  if (!dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

interface UserAction {
  id: string;
  action_type: 'suspend' | 'activate' | 'warning' | 'note';
  reason?: string;
  notes?: string;
  created_at: string;
}

export const AdminUserManagement = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [userActions, setUserActions] = useState<UserAction[]>([]);
  const [actionType, setActionType] = useState<'suspend' | 'activate' | 'warning' | 'note'>('note');
  const [actionReason, setActionReason] = useState('');
  const [actionNotes, setActionNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserProfile | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, filterType]);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by type
    if (filterType !== 'all') {
      switch (filterType) {
        case 'mentors':
          filtered = filtered.filter(user => user.is_mentor);
          break;
        case 'finders':
          filtered = filtered.filter(user => !user.is_mentor);
          break;
        case 'admins':
          filtered = filtered.filter(user => (user as any).is_admin);
          break;
      }
    }

    setFilteredUsers(filtered);
  };

  const fetchUserActions = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_actions' as any)
        .select('*')
        .eq('target_user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUserActions((data as any) || []);
    } catch (error) {
      console.error('Error fetching user actions:', error);
    }
  };

  const handleUserAction = async () => {
    if (!selectedUser || !actionType) return;

    setProcessing(true);
    try {
      const { error } = await supabase
        .from('user_actions' as any)
        .insert({
          target_user_id: selectedUser.id,
          admin_user_id: (await supabase.auth.getUser()).data.user?.id,
          action_type: actionType,
          reason: actionReason || null,
          notes: actionNotes || null
        } as any);

      if (error) throw error;

      toast({
        title: "Success",
        description: `User action "${actionType}" recorded successfully`
      });

      setActionReason('');
      setActionNotes('');
      fetchUserActions(selectedUser.id);
    } catch (error) {
      console.error('Error recording user action:', error);
      toast({
        title: "Error",
        description: "Failed to record user action",
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-delete-user', {
        body: { userId: userToDelete.id }
      });

      if (error) throw error;

      if (!data.success) {
        throw new Error(data.message || 'Failed to delete user');
      }

      toast({
        title: "User Deleted",
        description: `${userToDelete.full_name || userToDelete.email} has been completely removed from the platform.`
      });

      // Remove from local state
      setUsers(prev => prev.filter(u => u.id !== userToDelete.id));
      setFilteredUsers(prev => prev.filter(u => u.id !== userToDelete.id));
      
      if (selectedUser?.id === userToDelete.id) {
        setSelectedUser(null);
        setUserActions([]);
      }
      
      setUserToDelete(null);
    } catch (error) {
      console.error('Error deleting user:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete user",
        variant: "destructive"
      });
    } finally {
      setDeleting(false);
    }
  };

  const getActionBadge = (actionType: string) => {
    switch (actionType) {
      case 'suspend':
        return <Badge variant="destructive">Suspended</Badge>;
      case 'activate':
        return <Badge variant="default">Activated</Badge>;
      case 'warning':
        return <Badge variant="secondary">Warning</Badge>;
      case 'note':
        return <Badge variant="outline">Note</Badge>;
      default:
        return <Badge variant="outline">{actionType}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading...</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Import the new history component */}
      <AdminActionHistory />
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            User Management ({filteredUsers.length} users)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filter */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="mentors">Mentors</SelectItem>
                <SelectItem value="finders">Finders</SelectItem>
                <SelectItem value="admins">Admins</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Users List */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedUser?.id === user.id ? 'bg-muted' : 'hover:bg-muted/50'
                }`}
                onClick={() => {
                  setSelectedUser(user);
                  fetchUserActions(user.id);
                }}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium">{user.full_name || 'No Name'}</h3>
                      {user.is_mentor && <Badge variant="outline">Mentor</Badge>}
                      {(user as any).is_admin && <Badge variant="default">Admin</Badge>}
                      {user.gender && (
                        <Badge variant="secondary" className="capitalize">{user.gender}</Badge>
                      )}
                      {user.date_of_birth && (
                        <Badge variant="outline">{calculateAge(user.date_of_birth)} yrs</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined: {new Date(user.created_at).toLocaleDateString()}
                      {user.date_of_birth && ` • DOB: ${new Date(user.date_of_birth).toLocaleDateString()}`}
                    </p>
                    {user.country && (
                      <p className="text-xs text-muted-foreground">
                        Location: {user.city}, {user.country}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {user.is_mentor && user.full_name && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/mentor/${user.id}`);
                        }}
                        className="flex items-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        View Profile
                      </Button>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setUserToDelete(user);
                          }}
                          className="flex items-center gap-2"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete User Permanently</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to permanently delete <strong>{user.full_name || user.email}</strong>?
                            <br /><br />
                            This will:
                            <ul className="list-disc pl-5 mt-2 space-y-1">
                              <li>Remove all their data from the database</li>
                              <li>Delete their authentication account</li>
                              <li>Remove them from all circles and memberships</li>
                              <li>This action <strong>cannot be undone</strong></li>
                            </ul>
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleDeleteUser}
                            disabled={deleting}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            {deleting ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Deleting...
                              </>
                            ) : (
                              'Delete Permanently'
                            )}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* User Actions Panel */}
      {selectedUser && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              User Actions: {selectedUser.full_name || selectedUser.email}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Add New Action */}
            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="font-medium">Record New Action</h4>
              <Select value={actionType} onValueChange={(value: any) => setActionType(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select action type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="note">Add Note</SelectItem>
                  <SelectItem value="warning">Issue Warning</SelectItem>
                  <SelectItem value="suspend">Suspend User</SelectItem>
                  <SelectItem value="activate">Activate User</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="Reason (optional)"
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
              />
              <Textarea
                placeholder="Additional notes..."
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                rows={3}
              />
              <Button onClick={handleUserAction} disabled={processing}>
                {processing ? 'Recording...' : 'Record Action'}
              </Button>
            </div>

            {/* Action History */}
            <div className="space-y-3">
              <h4 className="font-medium">Action History ({userActions.length})</h4>
              {userActions.map((action) => (
                <div key={action.id} className="border rounded p-3">
                  <div className="flex items-center gap-2 mb-2">
                    {getActionBadge(action.action_type)}
                    <span className="text-xs text-muted-foreground">
                      {new Date(action.created_at).toLocaleString()}
                    </span>
                  </div>
                  {action.reason && (
                    <p className="text-sm mb-1">
                      <strong>Reason:</strong> {action.reason}
                    </p>
                  )}
                  {action.notes && (
                    <p className="text-sm text-muted-foreground">
                      <strong>Notes:</strong> {action.notes}
                    </p>
                  )}
                </div>
              ))}
              {userActions.length === 0 && (
                <p className="text-sm text-muted-foreground">No actions recorded</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};