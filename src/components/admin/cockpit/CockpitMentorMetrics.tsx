import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  UserCheck, 
  Star, 
  DollarSign, 
  Activity,
  Clock,
  Users
} from "lucide-react";

interface MentorMetrics {
  approvalRate: number;
  utilization: number;
  avgRating: number;
  totalEarnings: number;
  activeCount: number;
  pendingCount: number;
}

interface CockpitMentorMetricsProps {
  data: MentorMetrics | undefined;
  isLoading: boolean;
}

export function CockpitMentorMetrics({ data, isLoading }: CockpitMentorMetricsProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="w-5 h-5" />
            Mentor Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const metrics = data || {
    approvalRate: 0,
    utilization: 0,
    avgRating: 0,
    totalEarnings: 0,
    activeCount: 0,
    pendingCount: 0,
  };

  const metricCards = [
    {
      label: "Approval Rate",
      value: `${metrics.approvalRate}%`,
      description: "Of mentor applications approved",
      icon: UserCheck,
      color: "text-green-600",
      bgColor: "bg-green-100",
      progress: metrics.approvalRate,
    },
    {
      label: "Utilization",
      value: `${metrics.utilization}%`,
      description: "Of available mentor hours booked",
      icon: Activity,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      progress: metrics.utilization,
    },
    {
      label: "Average Rating",
      value: metrics.avgRating.toFixed(1),
      description: "Out of 5 stars from mentees",
      icon: Star,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
      progress: (metrics.avgRating / 5) * 100,
    },
    {
      label: "Total Earnings",
      value: `$${metrics.totalEarnings.toLocaleString()}`,
      description: "Paid out to mentors",
      icon: DollarSign,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
    },
    {
      label: "Active Mentors",
      value: metrics.activeCount,
      description: "Currently accepting mentees",
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      label: "Pending Applications",
      value: metrics.pendingCount,
      description: "Awaiting review",
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="w-5 h-5" />
          Mentor Performance
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Key metrics for mentor acquisition, engagement, and earnings
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-3 gap-6">
          {metricCards.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <Card key={index} className="border shadow-sm">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                      <Icon className={`w-5 h-5 ${metric.color}`} />
                    </div>
                    {metric.progress !== undefined && (
                      <Badge variant="outline" className="text-xs">
                        {metric.progress > 50 ? "Good" : "Needs Attention"}
                      </Badge>
                    )}
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{metric.value}</p>
                    <p className="text-sm text-muted-foreground">{metric.label}</p>
                    <p className="text-xs text-muted-foreground mt-1">{metric.description}</p>
                  </div>
                  {metric.progress !== undefined && (
                    <Progress value={metric.progress} className="mt-4 h-2" />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Summary Stats */}
        <div className="mt-8 p-4 bg-muted/50 rounded-lg">
          <h4 className="font-medium mb-4">Mentor Economy Summary</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-gmh-slate">${metrics.totalEarnings > 0 ? (metrics.totalEarnings / metrics.activeCount).toFixed(0) : 0}</p>
              <p className="text-xs text-muted-foreground">Avg. Earnings per Mentor</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gmh-slate">
                {metrics.activeCount > 0 ? Math.round(metrics.utilization / 10) : 0}
              </p>
              <p className="text-xs text-muted-foreground">Avg. Sessions per Mentor</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gmh-slate">80%</p>
              <p className="text-xs text-muted-foreground">Mentor Share</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gmh-slate">20%</p>
              <p className="text-xs text-muted-foreground">Platform Fee</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
