import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProfileAvatar } from "@/components/ui/profile-avatar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Loader2, 
  UserPlus,
  Clock,
  MessageCircle
} from "lucide-react";

interface ConnectionRequest {
  id: string;
  finder_id: string;
  status: string;
  created_at: string;
  match_date: string;
  finder: {
    full_name: string;
    avatar_url?: string;
    bio?: string;
    city?: string;
    country?: string;
    is_partner?: boolean;
  };
}

export const MentorConnectionRequests = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<ConnectionRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchConnectionRequests();
    }
  }, [user]);

  const fetchConnectionRequests = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('mentor_matches')
        .select(`
          id,
          finder_id,
          status,
          created_at,
          match_date,
          finder:finder_id(
            full_name,
            avatar_url,
            bio,
            city,
            country,
            is_partner
          )
        `)
        .eq('mentor_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Type assertion since Supabase returns nested data
      setRequests((data || []) as unknown as ConnectionRequest[]);
    } catch (error) {
      console.error('Error fetching connection requests:', error);
      toast.error('Failed to load connection requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('mentor_matches')
        .update({ status: 'active', updated_at: new Date().toISOString() })
        .eq('id', requestId);

      if (error) throw error;

      toast.success('Connection approved!');
      fetchConnectionRequests();
    } catch (error) {
      console.error('Error approving connection:', error);
      toast.error('Failed to approve connection');
    }
  };

  const handleDecline = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('mentor_matches')
        .update({ status: 'declined', updated_at: new Date().toISOString() })
        .eq('id', requestId);

      if (error) throw error;

      toast.success('Connection declined');
      fetchConnectionRequests();
    } catch (error) {
      console.error('Error declining connection:', error);
      toast.error('Failed to decline connection');
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const activeConnections = requests.filter(r => r.status === 'active');

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gmh-amber" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Pending Requests Section */}
      <Card className="shadow-elegant border-2 border-gmh-amber/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-gmh-amber" />
                Pending Connection Requests
              </CardTitle>
              <CardDescription>
                Finders waiting to connect with you
              </CardDescription>
            </div>
            {pendingRequests.length > 0 && (
              <Badge className="bg-amber-500 text-white">
                {pendingRequests.length} pending
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {pendingRequests.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto mb-3 text-border" />
              <p>No pending connection requests</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map((request) => (
                <div 
                  key={request.id} 
                  className="flex items-start gap-4 p-4 bg-muted/30 rounded-lg border border-border"
                >
                  <ProfileAvatar
                    avatarUrl={request.finder?.avatar_url}
                    fullName={request.finder?.full_name || 'Finder'}
                    size="md"
                    className="w-12 h-12"
                    fallbackClassName="bg-gmh-amber text-gmh-slate"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gmh-slate">{request.finder?.full_name}</h4>
                      {request.finder?.is_partner && (
                        <Badge variant="outline" className="text-xs bg-gmh-amber/10 text-gmh-amber border-gmh-amber/30">
                          Partner
                        </Badge>
                      )}
                    </div>
                    {request.finder?.bio && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {request.finder.bio}
                      </p>
                    )}
                    {(request.finder?.city || request.finder?.country) && (
                      <p className="text-xs text-muted-foreground mb-2">
                        📍 {request.finder.city}{request.finder.city && request.finder.country && ', '}{request.finder.country}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Requested {formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/finder/${request.finder_id}`)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                    <Button
                      size="sm"
                      className="bg-gmh-amber hover:bg-gmh-amber-dark text-gmh-slate"
                      onClick={() => handleApprove(request.id)}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-300 text-red-600 hover:bg-red-50"
                      onClick={() => handleDecline(request.id)}
                    >
                      <XCircle className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Connections Section */}
      <Card className="shadow-elegant">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-gmh-slate" />
                Active Connections
              </CardTitle>
              <CardDescription>
                Finders you're connected with for 1:1 mentoring
              </CardDescription>
            </div>
            <Badge variant="outline" className="border-gmh-slate text-gmh-slate">
              {activeConnections.length} connected
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {activeConnections.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-3 text-border" />
              <p>No active connections yet</p>
              <p className="text-sm mt-1">When finders connect with you, they'll appear here</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {activeConnections.map((connection) => (
                <div 
                  key={connection.id} 
                  className="flex items-center gap-4 p-4 bg-white rounded-lg border border-border hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigate(`/finder/${connection.finder_id}`)}
                >
                  <ProfileAvatar
                    avatarUrl={connection.finder?.avatar_url}
                    fullName={connection.finder?.full_name || 'Finder'}
                    size="md"
                    className="w-12 h-12"
                    fallbackClassName="bg-gmh-slate text-white"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-gmh-slate truncate">{connection.finder?.full_name}</h4>
                      {connection.finder?.is_partner && (
                        <Badge variant="outline" className="text-xs shrink-0">FM</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Connected {formatDistanceToNow(new Date(connection.match_date), { addSuffix: true })}
                    </p>
                  </div>
                  <Button size="sm" variant="ghost" className="shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
