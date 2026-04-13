import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Users, 
  UserCheck, 
  Link2, 
  Clock, 
  Calendar, 
  DollarSign,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import type { CockpitData } from "@/hooks/useCockpitData";

interface CockpitKPICardsProps {
  data: CockpitData | undefined;
  isLoading: boolean;
}

export function CockpitKPICards({ data, isLoading }: CockpitKPICardsProps) {
  const kpis = [
    {
      label: "New Mentees",
      value: data?.kpis.newMentees ?? 0,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      change: data?.kpis.newMenteesChange ?? 0,
    },
    {
      label: "New Mentors",
      value: data?.kpis.newMentors ?? 0,
      icon: UserCheck,
      color: "text-green-600",
      bgColor: "bg-green-100",
      change: data?.kpis.newMentorsChange ?? 0,
    },
    {
      label: "Active Matches",
      value: data?.kpis.activeMatches ?? 0,
      icon: Link2,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      change: data?.kpis.activeMatchesChange ?? 0,
    },
    {
      label: "Time to First Session",
      value: data?.kpis.timeToFirstSession ? `${data.kpis.timeToFirstSession}d` : "N/A",
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
      change: data?.kpis.timeToFirstSessionChange ?? 0,
      isGoodWhenNegative: true,
    },
    {
      label: "Completed Sessions",
      value: data?.kpis.completedSessions ?? 0,
      icon: Calendar,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100",
      change: data?.kpis.completedSessionsChange ?? 0,
    },
    {
      label: "MRR",
      value: data?.kpis.mrr ? `$${data.kpis.mrr.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : "$0",
      icon: DollarSign,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
      change: data?.kpis.mrrChange ?? 0,
    },
    {
      label: "Total Revenue",
      value: data?.kpis.totalRevenue ? `$${data.kpis.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : "$0",
      icon: DollarSign,
      color: "text-gmh-amber",
      bgColor: "bg-amber-100",
      change: data?.kpis.totalRevenueChange ?? 0,
    },
    {
      label: "Churn Rate",
      value: data?.kpis.churnRate !== undefined ? `${data.kpis.churnRate}%` : "0%",
      icon: TrendingDown,
      color: "text-red-600",
      bgColor: "bg-red-100",
      change: data?.kpis.churnRateChange ?? 0,
      isGoodWhenNegative: true,
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {kpis.map((kpi, index) => {
        const Icon = kpi.icon;
        const isPositive = kpi.isGoodWhenNegative ? kpi.change < 0 : kpi.change > 0;
        const hasChange = kpi.change !== 0;
        
        return (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    {kpi.label}
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {kpi.value}
                  </p>
                </div>
                <div className={`p-2 rounded-lg ${kpi.bgColor}`}>
                  <Icon className={`w-5 h-5 ${kpi.color}`} />
                </div>
              </div>
              <div className="mt-2">
                {hasChange ? (
                  <>
                    <Badge 
                      variant={isPositive ? "default" : "destructive"}
                      className="text-xs"
                    >
                      {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                      {kpi.change > 0 ? "+" : ""}{kpi.change}%
                    </Badge>
                    <span className="text-xs text-muted-foreground ml-2">vs last period</span>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">—</span>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
