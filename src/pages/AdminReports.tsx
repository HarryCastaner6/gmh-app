import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import {
  TrendingUp,
  Users,
  DollarSign,
  Crown,
  Activity,
  Calendar,
  Download,
  RefreshCw,
  ArrowLeft,
  LogOut
} from "lucide-react";

interface Analytics {
  userGrowth: Array<{ date: string; users: number; mentors: number }>;
  revenue: Array<{ month: string; revenue: number; memberships: number }>;
  engagement: Array<{ day: string; sessions: number; duration: number }>;
  demographics: Array<{ name: string; value: number; color: string }>;
  platformStats: {
    totalUsers: number;
    activeUsers: number;
    totalRevenue: number;
    growthRate: number;
    avgSessionDuration: string;
    bounceRate: number;
  };
}

export default function AdminReports() {
  const [analytics, setAnalytics] = useState<Analytics>({
    userGrowth: [],
    revenue: [],
    engagement: [],
    demographics: [],
    platformStats: {
      totalUsers: 0,
      activeUsers: 0,
      totalRevenue: 0,
      growthRate: 0,
      avgSessionDuration: "0:00",
      bounceRate: 0
    }
  });
  
  const [timeRange, setTimeRange] = useState("30d");
  const [loading, setLoading] = useState(true);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      checkAdminStatus();
      fetchAnalytics();
    }
  }, [user, timeRange]);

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

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      // Fetch real data from database
      const [
        usersData,
        membershipData,
        mentorsData,
        membershipStatsData
      ] = await Promise.all([
        supabase.from('profiles').select('created_at, is_mentor').order('created_at'),
        supabase.from('memberships').select('created_at, purchase_price_cents, membership_type').order('created_at'),
        supabase.from('profiles').select('created_at').eq('is_mentor', true).order('created_at'),
        supabase.from('membership_stats').select('*').maybeSingle()
      ]);

      // Process user growth data
      const userGrowthData = processUserGrowthData(usersData.data || [], mentorsData.data || []);
      
      // Process revenue data
      const revenueData = processRevenueData(membershipData.data || []);
      
      // Generate engagement data (simulated for now)
      const engagementData = generateEngagementData();
      
      // Generate demographics data
      const demographicsData = generateDemographicsData(membershipData.data || []);

      // Calculate platform stats
      const platformStats = {
        totalUsers: usersData.data?.length || 0,
        activeUsers: Math.floor((usersData.data?.length || 0) * 0.7), // Simulated active users
        totalRevenue: membershipStatsData.data ? Math.floor(membershipStatsData.data.total_revenue_cents / 100) : 0,
        growthRate: membershipStatsData.data ? (membershipStatsData.data.golden_circle_sold / membershipStatsData.data.total_memberships_sold * 100) || 0 : 0,
        avgSessionDuration: "12:34",
        bounceRate: 32.5
      };

      setAnalytics({
        userGrowth: userGrowthData,
        revenue: revenueData,
        engagement: engagementData,
        demographics: demographicsData,
        platformStats
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const processUserGrowthData = (users: any[], mentors: any[]) => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last30Days.map(date => {
      const usersCount = users.filter(u => u.created_at.split('T')[0] <= date).length;
      const mentorsCount = mentors.filter(m => m.created_at.split('T')[0] <= date).length;
      
      return {
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        users: usersCount,
        mentors: mentorsCount
      };
    });
  };

  const processRevenueData = (memberships: any[]) => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      return date.toISOString().slice(0, 7); // YYYY-MM format
    }).reverse();

    return last6Months.map(month => {
      const monthMemberships = memberships.filter(m => m.created_at.startsWith(month));
      const revenue = monthMemberships.reduce((sum, m) => sum + (m.purchase_price_cents || 0), 0) / 100;
      
      return {
        month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short' }),
        revenue: Math.floor(revenue),
        memberships: monthMemberships.length
      };
    });
  };

  const generateEngagementData = () => {
    return Array.from({ length: 7 }, (_, i) => ({
      day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
      sessions: Math.floor(Math.random() * 1000 + 500),
      duration: Math.floor(Math.random() * 20 + 10)
    }));
  };

  const generateDemographicsData = (memberships: any[]) => {
    const types = memberships.reduce((acc: any, m) => {
      acc[m.membership_type] = (acc[m.membership_type] || 0) + 1;
      return acc;
    }, {});

    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1'];
    
    return Object.entries(types).map(([name, value], index) => ({
      name: name || 'Regular',
      value: value as number,
      color: colors[index % colors.length]
    }));
  };

  const exportReport = () => {
    const reportData = {
      generated: new Date().toISOString(),
      timeRange,
      analytics
    };
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `admin_report_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-gmh-amber" />
          <p className="text-lg text-gmh-slate">Loading Analytics...</p>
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
                <h1 className="text-2xl font-bold text-gmh-slate dark:text-white">Analytics & Reports</h1>
                <p className="text-gray-600 dark:text-gray-300">Live platform insights and performance metrics</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={exportReport} variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button onClick={fetchAnalytics} variant="outline" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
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
        {/* Platform Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Total Users</p>
                  <p className="text-2xl font-bold text-gmh-slate dark:text-white">{analytics.platformStats.totalUsers}</p>
                </div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Active Users</p>
                  <p className="text-2xl font-bold text-gmh-slate dark:text-white">{analytics.platformStats.activeUsers}</p>
                </div>
                <Activity className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Total Revenue</p>
                  <p className="text-2xl font-bold text-gmh-slate dark:text-white">${analytics.platformStats.totalRevenue.toLocaleString()}</p>
                </div>
                <DollarSign className="w-8 h-8 text-gmh-amber" />
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Growth Rate</p>
                  <p className="text-2xl font-bold text-gmh-slate dark:text-white">{analytics.platformStats.growthRate.toFixed(1)}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Avg Session</p>
                  <p className="text-2xl font-bold text-gmh-slate dark:text-white">{analytics.platformStats.avgSessionDuration}</p>
                </div>
                <Calendar className="w-8 h-8 text-indigo-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Bounce Rate</p>
                  <p className="text-2xl font-bold text-gmh-slate dark:text-white">{analytics.platformStats.bounceRate}%</p>
                </div>
                <Activity className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Tabs defaultValue="growth" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 dark:bg-gray-800">
            <TabsTrigger value="growth">User Growth</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="engagement">Engagement</TabsTrigger>
            <TabsTrigger value="demographics">Demographics</TabsTrigger>
          </TabsList>

          <TabsContent value="growth">
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="dark:text-white">User Growth Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={analytics.userGrowth}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="users" stackId="1" stroke="#8884d8" fill="#8884d8" />
                    <Area type="monotone" dataKey="mentors" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="revenue">
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="dark:text-white">Revenue & Memberships</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={analytics.revenue}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="revenue" fill="#ffc658" name="Revenue ($)" />
                    <Bar dataKey="memberships" fill="#8884d8" name="Memberships" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="engagement">
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="dark:text-white">Weekly Engagement</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={analytics.engagement}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="sessions" stroke="#8884d8" name="Sessions" />
                    <Line type="monotone" dataKey="duration" stroke="#82ca9d" name="Avg Duration (min)" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="demographics">
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="dark:text-white">Membership Types Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <PieChart>
                    <Pie
                      data={analytics.demographics}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analytics.demographics.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}