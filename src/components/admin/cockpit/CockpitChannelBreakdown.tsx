import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";
import { TrendingUp } from "lucide-react";

interface ChannelData {
  name: string;
  signups: number;
  revenue: number;
  conversionRate: number;
}

interface CockpitChannelBreakdownProps {
  data: ChannelData[] | undefined;
  isLoading: boolean;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export function CockpitChannelBreakdown({ data, isLoading }: CockpitChannelBreakdownProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Channel Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[400px] w-full" />
        </CardContent>
      </Card>
    );
  }

  const allChannels = data || [];
  const totalSignups = allChannels.reduce((sum, c) => sum + c.signups, 0);
  
  // Filter out channels with zero signups for the pie chart (they just clutter)
  const chartData = allChannels.filter(c => c.signups > 0);
  // For the table, show all channels but sort by signups descending
  const tableData = [...allChannels].sort((a, b) => b.signups - a.signups);

  const hasNoData = totalSignups === 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Channel Performance
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Acquisition channels by signups and revenue
        </p>
      </CardHeader>
      <CardContent>
        {hasNoData ? (
          <div className="text-center py-12 text-muted-foreground">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="font-medium">No channel data yet</p>
            <p className="text-sm mt-1">Channel tracking will populate once UTM parameters are captured during signups.</p>
          </div>
        ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Signups Pie Chart */}
          <div>
            <h4 className="text-sm font-medium mb-4 text-center">Signups by Channel</h4>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="signups"
                  nameKey="name"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  labelLine={{ strokeWidth: 1 }}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [value.toLocaleString(), "Signups"]}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Revenue Bar Chart */}
          <div>
            <h4 className="text-sm font-medium mb-4 text-center">Revenue by Channel</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" tickFormatter={(v) => `$${v}`} />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        )}

        {/* Channel Table - show all channels */}
        {!hasNoData && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 px-3 font-medium">Channel</th>
                <th className="text-right py-2 px-3 font-medium">Signups</th>
                <th className="text-right py-2 px-3 font-medium">% of Total</th>
                <th className="text-right py-2 px-3 font-medium">Revenue</th>
                <th className="text-right py-2 px-3 font-medium">Conv. Rate</th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((channel, index) => (
                <tr key={channel.name} className="border-b hover:bg-muted/50">
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="font-medium">{channel.name}</span>
                    </div>
                  </td>
                  <td className="text-right py-2 px-3">{channel.signups}</td>
                  <td className="text-right py-2 px-3">
                    {totalSignups > 0 ? ((channel.signups / totalSignups) * 100).toFixed(1) : 0}%
                  </td>
                  <td className="text-right py-2 px-3">${channel.revenue.toLocaleString()}</td>
                  <td className="text-right py-2 px-3">{channel.conversionRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </CardContent>
    </Card>
  );
}
