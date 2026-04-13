import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  Users,
  Search,
  Filter,
  UserPlus,
  UserX,
  Shield,
  ArrowLeft,
  Crown,
  Mail,
  Calendar,
  MapPin,
  LogOut
} from "lucide-react";

interface User {
  id: string;
  full_name: string;
  email: string;
  is_mentor: boolean;
  is_admin: boolean;
  is_partner: boolean;
  membership_type: string;
  created_at: string;
  country: string;
  city: string;
}

export default function AdminUserActions() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      checkAdminStatus();
      fetchUsers();
    }
  }, [user]);

  useEffect(() => {
    filterUsers();
  }, [users, searchQuery, roleFilter]);

  const checkAdminStatus = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single();

    if (!data?.is_admin) {
      navigate('/login');
      return;
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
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

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(user => 
        user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply role filter
    if (roleFilter !== "all") {
      switch (roleFilter) {
        case "mentors":
          filtered = filtered.filter(user => user.is_mentor);
          break;
        case "admins":
          filtered = filtered.filter(user => user.is_admin);
          break;
        case "founding":
          filtered = filtered.filter(user => user.is_partner);
          break;
        case "regular":
          filtered = filtered.filter(user => !user.is_mentor && !user.is_admin && !user.is_partner);
          break;
      }
    }

    setFilteredUsers(filtered);
  };

  const promoteToMentor = async (userId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_mentor: true })
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "User promoted to mentor"
      });

      fetchUsers();
    } catch (error) {
      console.error('Error promoting user:', error);
      toast({
        title: "Error",
        description: "Failed to promote user",
        variant: "destructive"
      });
    }
  };

  const promoteToAdmin = async (userId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_admin: true })
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "User promoted to admin"
      });

      fetchUsers();
    } catch (error) {
      console.error('Error promoting user:', error);
      toast({
        title: "Error",
        description: "Failed to promote user",
        variant: "destructive"
      });
    }
  };

  const demoteUser = async (userId: string, role: 'mentor' | 'admin') => {
    try {
      const updateData = role === 'mentor' ? { is_mentor: false } : { is_admin: false };
      
      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `User demoted from ${role}`
      });

      fetchUsers();
    } catch (error) {
      console.error('Error demoting user:', error);
      toast({
        title: "Error",
        description: "Failed to demote user",
        variant: "destructive"
      });
    }
  };

  const getUserBadges = (user: User) => {
    const badges = [];
    
    if (user.is_admin) {
      badges.push(<Badge key="admin" className="bg-red-500"><Shield className="w-3 h-3 mr-1" />Admin</Badge>);
    }
    if (user.is_mentor) {
      badges.push(<Badge key="mentor" className="bg-blue-500"><Users className="w-3 h-3 mr-1" />Mentor</Badge>);
    }
    if (user.is_partner) {
      badges.push(<Badge key="founding" className="bg-gmh-amber"><Crown className="w-3 h-3 mr-1" />Founding</Badge>);
    }
    if (user.membership_type) {
      badges.push(<Badge key="member" variant="outline">{user.membership_type}</Badge>);
    }
    
    return badges;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <div className="text-center">
          <Users className="w-8 h-8 animate-pulse mx-auto mb-4 text-gmh-amber" />
          <p className="text-lg text-gmh-slate">Loading Users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle dark:bg-gray-900 pt-12">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/admin')}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gmh-slate">User Management</h1>
                <p className="text-muted-foreground">Manage user roles and permissions</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button 
                onClick={async () => {
                  const { error } = await signOut();
                  if (!error) {
                    navigate('/');
                  }
                }} 
                variant="ghost" 
                size="sm"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search users by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Users</SelectItem>
              <SelectItem value="admins">Admins</SelectItem>
              <SelectItem value="mentors">Mentors</SelectItem>
              <SelectItem value="founding">Partners</SelectItem>
              <SelectItem value="regular">Regular Users</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-gmh-slate dark:text-white">{users.length}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Total Users</p>
              </div>
            </CardContent>
          </Card>
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{users.filter(u => u.is_mentor).length}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Mentors</p>
              </div>
            </CardContent>
          </Card>
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">{users.filter(u => u.is_admin).length}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Admins</p>
              </div>
            </CardContent>
          </Card>
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-gmh-amber">{users.filter(u => u.is_partner).length}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Partners</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users List */}
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="dark:text-white">Users ({filteredUsers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gmh-slate dark:text-white">{user.full_name || 'No Name'}</h3>
                      <div className="flex gap-1">
                        {getUserBadges(user)}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {user.email}
                      </div>
                      {user.country && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {user.city}, {user.country}
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Joined {new Date(user.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {!user.is_mentor && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => promoteToMentor(user.id)}
                      >
                        <UserPlus className="w-4 h-4 mr-1" />
                        Make Mentor
                      </Button>
                    )}
                    
                    {user.is_mentor && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => demoteUser(user.id, 'mentor')}
                      >
                        <UserX className="w-4 h-4 mr-1" />
                        Remove Mentor
                      </Button>
                    )}
                    
                    {!user.is_admin && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => promoteToAdmin(user.id)}
                      >
                        <Shield className="w-4 h-4 mr-1" />
                        Make Admin
                      </Button>
                    )}
                    
                    {user.is_admin && user.id !== user.id && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => demoteUser(user.id, 'admin')}
                      >
                        <UserX className="w-4 h-4 mr-1" />
                        Remove Admin
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}