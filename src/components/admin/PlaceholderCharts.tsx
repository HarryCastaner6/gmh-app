import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendingUp, Users, Target, BarChart3, Activity, Download } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// Mock data for placeholder charts
const mockUserGrowthData = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  users: Math.floor(Math.random() * 50) + 20,
  mentors: Math.floor(Math.random() * 15) + 5,
}));

const mockRevenueData = Array.from({ length: 12 }, (_, i) => ({
  month: new Date(2024, i, 1).toLocaleDateString('en-US', { month: 'short' }),
  revenue: Math.floor(Math.random() * 5000) + 1000,
  subscriptions: Math.floor(Math.random() * 50) + 10,
}));

const mockEngagementData = Array.from({ length: 7 }, (_, i) => ({
  day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
  sessions: Math.floor(Math.random() * 100) + 50,
  avgDuration: Math.floor(Math.random() * 30) + 10,
}));

const mockConversionData = [
  { name: 'Visitors', value: 1000, color: '#D4AF37' },
  { name: 'Signups', value: 250, color: '#1A365D' },
  { name: 'Active', value: 150, color: '#2D3748' },
  { name: 'Premium', value: 50, color: '#4A5568' },
];

export const PlaceholderCharts = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold text-gmh-slate">Analytics Dashboard</h2>
          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
            Preview Mode
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Launching with real data soon
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="relative overflow-hidden">
          <div className="absolute top-2 right-2">
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
          </div>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gmh-slate">2,847</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
            <p className="text-xs text-green-600 mt-2">↗ 12% from last month</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-2 right-2">
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse delay-100"></div>
          </div>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Mentors</p>
                <p className="text-2xl font-bold text-gmh-slate">184</p>
              </div>
              <Target className="w-8 h-8 text-gmh-amber" />
            </div>
            <p className="text-xs text-gmh-amber mt-2">↗ 8% from last month</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-2 right-2">
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse delay-200"></div>
          </div>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Match Success</p>
                <p className="text-2xl font-bold text-gmh-slate">89%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
            <p className="text-xs text-green-600 mt-2">↗ 5% from last month</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-2 right-2">
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse delay-300"></div>
          </div>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Revenue</p>
                <p className="text-2xl font-bold text-gmh-slate">$12.4K</p>
              </div>
              <Activity className="w-8 h-8 text-purple-500" />
            </div>
            <p className="text-xs text-purple-600 mt-2">↗ 15% from last month</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth Chart */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>User Growth Trends</CardTitle>
            <Badge variant="outline" className="text-amber-600 border-amber-200">
              Sample Data
            </Badge>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={mockUserGrowthData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="users" stackId="1" stroke="#1A365D" fill="#1A365D" fillOpacity={0.6} />
                <Area type="monotone" dataKey="mentors" stackId="1" stroke="#D4AF37" fill="#D4AF37" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Revenue Trends */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Revenue Trends</CardTitle>
            <Badge variant="outline" className="text-amber-600 border-amber-200">
              Sample Data
            </Badge>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={mockRevenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                <Line type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Engagement Metrics */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Daily Engagement</CardTitle>
            <Badge variant="outline" className="text-amber-600 border-amber-200">
              Sample Data
            </Badge>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mockEngagementData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="sessions" fill="#1A365D" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Conversion Funnel */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>User Conversion</CardTitle>
            <Badge variant="outline" className="text-amber-600 border-amber-200">
              Sample Data
            </Badge>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={mockConversionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {mockConversionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Coming Soon Notice */}
      <Card className="border-2 border-dashed border-amber-200 bg-amber-50/50">
        <CardContent className="p-6 text-center">
          <BarChart3 className="w-12 h-12 text-amber-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-amber-800 mb-2">
            Full Analytics Dashboard Coming Soon
          </h3>
          <p className="text-amber-700 mb-4">
            Real-time data integration, advanced filtering, and custom reports coming soon.
            The charts above show sample data to demonstrate the upcoming functionality.
          </p>
          <div className="flex justify-center gap-4">
            <Button variant="outline" size="sm" className="border-amber-200 text-amber-700">
              <Download className="w-4 h-4 mr-2" />
              Export Sample Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};