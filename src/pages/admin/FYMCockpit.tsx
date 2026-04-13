import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Gauge, 
  TrendingUp, 
  Users, 
  UserCheck,
  Calendar,
  DollarSign,
  Target,
  Activity
} from "lucide-react";
import { CockpitFilters } from "@/components/admin/cockpit/CockpitFilters";
import { CockpitKPICards } from "@/components/admin/cockpit/CockpitKPICards";
import { CockpitFunnelChart } from "@/components/admin/cockpit/CockpitFunnelChart";
import { CockpitCohortChart } from "@/components/admin/cockpit/CockpitCohortChart";
import { CockpitChannelBreakdown } from "@/components/admin/cockpit/CockpitChannelBreakdown";
import { CockpitMentorMetrics } from "@/components/admin/cockpit/CockpitMentorMetrics";
import { useCockpitData } from "@/hooks/useCockpitData";

export default function FYMCockpit() {
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    to: new Date(),
  });
  const [channelFilter, setChannelFilter] = useState<string>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  const { data, isLoading, refetch } = useCockpitData({
    dateRange,
    channelFilter,
    roleFilter,
  });

  return (
    <div className="min-h-screen bg-gradient-subtle pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-r from-gmh-slate to-gmh-slate/80 rounded-lg">
              <Gauge className="w-6 h-6 text-gmh-amber" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gmh-slate">GMH Dashboard</h1>
              <p className="text-sm text-muted-foreground">
                From first touch to transformation & payout
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <CockpitFilters
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          channelFilter={channelFilter}
          onChannelFilterChange={setChannelFilter}
          roleFilter={roleFilter}
          onRoleFilterChange={setRoleFilter}
          onRefresh={refetch}
          isLoading={isLoading}
        />

        {/* KPI Cards */}
        <CockpitKPICards data={data} isLoading={isLoading} />

        {/* Main Dashboard Tabs */}
        <Tabs defaultValue="funnel" className="mt-8">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-flex">
            <TabsTrigger value="funnel" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              <span className="hidden sm:inline">Funnel</span>
            </TabsTrigger>
            <TabsTrigger value="cohorts" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="hidden sm:inline">Cohorts</span>
            </TabsTrigger>
            <TabsTrigger value="channels" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <span className="hidden sm:inline">Channels</span>
            </TabsTrigger>
            <TabsTrigger value="mentors" className="flex items-center gap-2">
              <UserCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Mentors</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="funnel" className="mt-6">
            <CockpitFunnelChart data={data?.funnel} isLoading={isLoading} />
          </TabsContent>

          <TabsContent value="cohorts" className="mt-6">
            <CockpitCohortChart data={data?.cohorts} isLoading={isLoading} />
          </TabsContent>

          <TabsContent value="channels" className="mt-6">
            <CockpitChannelBreakdown data={data?.channels} isLoading={isLoading} />
          </TabsContent>

          <TabsContent value="mentors" className="mt-6">
            <CockpitMentorMetrics data={data?.mentors} isLoading={isLoading} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
