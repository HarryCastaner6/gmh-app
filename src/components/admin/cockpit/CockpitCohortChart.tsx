import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";
import { Calendar } from "lucide-react";

interface CohortData {
  month: string;
  signups: number;
  sessions: number;
  revenue: number;
  retention30: number;
  retention60: number;
  retention90: number;
}

interface CockpitCohortChartProps {
  data: CohortData[] | undefined;
  isLoading: boolean;
}

export function CockpitCohortChart({ data, isLoading }: CockpitCohortChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Cohort Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[400px] w-full" />
        </CardContent>
      </Card>
    );
  }

  const chartData = data || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Cohort Analysis
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Mentee cohorts by signup month with retention metrics
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          {/* Signups & Sessions Chart */}
          <div>
            <h4 className="text-sm font-medium mb-4">Signups & Sessions</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="signups" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6' }}
                  name="Signups"
                />
                <Line 
                  type="monotone" 
                  dataKey="sessions" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={{ fill: '#10b981' }}
                  name="Sessions"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Retention Chart */}
          <div>
            <h4 className="text-sm font-medium mb-4">Retention Rates</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, ""]}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="retention30" 
                  stroke="#8b5cf6" 
                  strokeWidth={2}
                  dot={{ fill: '#8b5cf6' }}
                  name="30-Day"
                />
                <Line 
                  type="monotone" 
                  dataKey="retention60" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  dot={{ fill: '#f59e0b' }}
                  name="60-Day"
                />
                <Line 
                  type="monotone" 
                  dataKey="retention90" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  dot={{ fill: '#ef4444' }}
                  name="90-Day"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cohort Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 px-3 font-medium">Cohort</th>
                <th className="text-right py-2 px-3 font-medium">Signups</th>
                <th className="text-right py-2 px-3 font-medium">Sessions</th>
                <th className="text-right py-2 px-3 font-medium">Revenue</th>
                <th className="text-right py-2 px-3 font-medium">30D Ret.</th>
                <th className="text-right py-2 px-3 font-medium">60D Ret.</th>
                <th className="text-right py-2 px-3 font-medium">90D Ret.</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((cohort) => (
                <tr key={cohort.month} className="border-b hover:bg-muted/50">
                  <td className="py-2 px-3 font-medium">{cohort.month}</td>
                  <td className="text-right py-2 px-3">{cohort.signups}</td>
                  <td className="text-right py-2 px-3">{cohort.sessions}</td>
                  <td className="text-right py-2 px-3">${cohort.revenue.toLocaleString()}</td>
                  <td className="text-right py-2 px-3">{cohort.retention30}%</td>
                  <td className="text-right py-2 px-3">{cohort.retention60}%</td>
                  <td className="text-right py-2 px-3">{cohort.retention90}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
