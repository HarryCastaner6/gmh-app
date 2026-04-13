import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Globe, MapPin, User, Clock, Monitor } from "lucide-react";

interface IPTrackingRecord {
  id: string;
  ip_address: string;
  user_id?: string;
  location_data?: any;
  user_agent?: string;
  page_url?: string;
  login_time?: string;
  visit_time: string;
  profiles?: {
    full_name?: string;
    email?: string;
  } | null;
}

export function IPTrackingDashboard() {
  const [ipRecords, setIpRecords] = useState<IPTrackingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalVisitors: 0,
    uniqueIPs: 0,
    loggedInUsers: 0,
    recentActivity: 0
  });

  useEffect(() => {
    fetchIPData();
  }, []);

  const fetchIPData = async () => {
    try {
      // Fetch IP tracking data
      const { data: ipData, error } = await supabase
        .from('ip_tracking')
        .select('*')
        .order('visit_time', { ascending: false })
        .limit(100);

      if (error) {
        console.error('Error fetching IP data:', error);
        return;
      }

      // Fetch user profiles for users that have IPs tracked
      const userIds = ipData?.filter(record => record.user_id).map(record => record.user_id) || [];
      let profilesData: any[] = [];
      
      if (userIds.length > 0) {
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, email')
          .in('id', userIds);
          
        if (!profilesError) {
          profilesData = profiles || [];
        }
      }

      // Combine IP data with profile data
      const combinedData = (ipData || []).map(record => ({
        ...record,
        profiles: record.user_id ? 
          profilesData.find(profile => profile.id === record.user_id) : null
      }));

      setIpRecords(combinedData);

      // Calculate stats
      const uniqueIPs = new Set(ipData?.map(record => record.ip_address) || []).size;
      const loggedInUsers = ipData?.filter(record => record.user_id).length || 0;
      const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const recentActivity = ipData?.filter(record => 
        new Date(record.visit_time) > last24Hours
      ).length || 0;

      setStats({
        totalVisitors: ipData?.length || 0,
        uniqueIPs,
        loggedInUsers,
        recentActivity
      });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getLocationString = (locationData?: any) => {
    if (!locationData) return 'Unknown';
    const parts = [locationData.city, locationData.region, locationData.country]
      .filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'Unknown';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gmh-amber"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Total Visits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVisitors}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Unique IPs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.uniqueIPs}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <User className="w-4 h-4" />
              Logged In Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.loggedInUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Last 24h Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.recentActivity}</div>
          </CardContent>
        </Card>
      </div>

      {/* IP Tracking Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="w-5 h-5" />
            Visitor & Login Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>IP Address</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Last Visit</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ipRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-mono text-sm">
                      {record.ip_address}
                    </TableCell>
                    <TableCell>
                      {record.profiles ? (
                        <div>
                          <div className="font-medium">{record.profiles.full_name || 'Unknown'}</div>
                          <div className="text-sm text-muted-foreground">{record.profiles.email}</div>
                        </div>
                      ) : (
                        <Badge variant="secondary">Anonymous</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {getLocationString(record.location_data)}
                      </div>
                      {record.location_data?.isp && (
                        <div className="text-xs text-muted-foreground">
                          {record.location_data.isp}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDate(record.visit_time)}
                    </TableCell>
                    <TableCell className="text-sm">
                      {record.login_time ? (
                        formatDate(record.login_time)
                      ) : (
                        <span className="text-muted-foreground">Never</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {record.user_id ? (
                        <Badge variant="default">Authenticated</Badge>
                      ) : (
                        <Badge variant="outline">Visitor</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}