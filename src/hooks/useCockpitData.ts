import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { startOfMonth, format, differenceInDays, subDays, subMonths } from "date-fns";

interface CockpitFilters {
  dateRange: { from: Date; to: Date };
  channelFilter: string;
  roleFilter: string;
}

export interface CockpitData {
  kpis: {
    newMentees: number;
    newMentors: number;
    activeMatches: number;
    timeToFirstSession: number | null;
    completedSessions: number;
    mrr: number;
    totalRevenue: number;
    churnRate: number;
    // Period-over-period changes
    newMenteesChange: number;
    newMentorsChange: number;
    activeMatchesChange: number;
    timeToFirstSessionChange: number;
    completedSessionsChange: number;
    mrrChange: number;
    totalRevenueChange: number;
    churnRateChange: number;
  };
  funnel: {
    stage: string;
    count: number;
    percentage: number;
  }[];
  cohorts: {
    month: string;
    signups: number;
    sessions: number;
    revenue: number;
    retention30: number;
    retention60: number;
    retention90: number;
  }[];
  channels: {
    name: string;
    signups: number;
    revenue: number;
    conversionRate: number;
  }[];
  mentors: {
    approvalRate: number;
    utilization: number;
    avgRating: number;
    totalEarnings: number;
    activeCount: number;
    pendingCount: number;
  };
}

export const useCockpitData = (filters: CockpitFilters) => {
  return useQuery({
    queryKey: ["cockpit-data", filters.dateRange, filters.channelFilter, filters.roleFilter],
    queryFn: async (): Promise<CockpitData> => {
      const { from, to } = filters.dateRange;
      const fromISO = from.toISOString();
      const toISO = to.toISOString();
      
      // Calculate previous period for comparison
      const periodDays = differenceInDays(to, from);
      const prevFrom = subDays(from, periodDays + 1);
      const prevTo = subDays(from, 1);
      const prevFromISO = prevFrom.toISOString();
      const prevToISO = prevTo.toISOString();

      // Fetch all data in parallel - CURRENT PERIOD
      const [
        profilesResult,
        prevProfilesResult,
        mentorsResult,
        prevMentorsResult,
        pendingMentorsResult,
        totalMentorAppsResult,
        matchesResult,
        prevMatchesResult,
        sessionsResult,
        prevSessionsResult,
        allSessionsResult,
        membershipsResult,
        prevMembershipsResult,
        membershipStatsResult,
        eventsResult,
        channelsResult,
        sessionRatingsResult,
        menteesWithSessionsResult,
        churnsResult,
        activeMembershipsResult,
      ] = await Promise.all([
        // Current period: New users (mentees/finders)
        supabase
          .from("profiles")
          .select("id, created_at, is_mentor, is_founding_member, email", { count: "exact" })
          .gte("created_at", fromISO)
          .lte("created_at", toISO),
        
        // Previous period: New users
        supabase
          .from("profiles")
          .select("id, created_at, is_mentor", { count: "exact" })
          .gte("created_at", prevFromISO)
          .lte("created_at", prevToISO),
        
        // Current period: Active mentors
        supabase
          .from("profiles")
          .select("id, created_at", { count: "exact" })
          .eq("is_mentor", true)
          .gte("created_at", fromISO)
          .lte("created_at", toISO),
        
        // Previous period: Active mentors
        supabase
          .from("profiles")
          .select("id, created_at", { count: "exact" })
          .eq("is_mentor", true)
          .gte("created_at", prevFromISO)
          .lte("created_at", prevToISO),
        
        // Pending mentor applications (current)
        supabase
          .from("mentor_verification_requests")
          .select("id, status, created_at", { count: "exact" })
          .eq("status", "pending"),
        
        // Total mentor applications (for approval rate)
        supabase
          .from("mentor_verification_requests")
          .select("id, status, created_at, reviewed_at", { count: "exact" })
          .gte("created_at", fromISO)
          .lte("created_at", toISO),
        
        // Current period: Matches
        supabase
          .from("mentor_matches")
          .select("id, created_at, mentor_id, finder_id, status", { count: "exact" })
          .gte("created_at", fromISO)
          .lte("created_at", toISO),
        
        // Previous period: Matches
        supabase
          .from("mentor_matches")
          .select("id, created_at, status", { count: "exact" })
          .gte("created_at", prevFromISO)
          .lte("created_at", prevToISO),
        
        // Current period: Sessions
        supabase
          .from("mentorship_sessions")
          .select("id, created_at, status, scheduled_at, mentor_id, mentee_id, rating", { count: "exact" })
          .eq("status", "completed")
          .gte("created_at", fromISO)
          .lte("created_at", toISO),
        
        // Previous period: Sessions
        supabase
          .from("mentorship_sessions")
          .select("id, created_at, status", { count: "exact" })
          .eq("status", "completed")
          .gte("created_at", prevFromISO)
          .lte("created_at", prevToISO),
        
        // All sessions for time-to-first-session calculation
        supabase
          .from("mentorship_sessions")
          .select("mentee_id, created_at, status")
          .eq("status", "completed")
          .order("created_at", { ascending: true }),
        
        // Current period: Revenue from memberships
        supabase
          .from("memberships")
          .select("id, created_at, status, membership_type, purchase_price_cents, user_id")
          .eq("status", "active")
          .gte("created_at", fromISO)
          .lte("created_at", toISO),
        
        // Previous period: Memberships
        supabase
          .from("memberships")
          .select("id, created_at, status, purchase_price_cents", { count: "exact" })
          .eq("status", "active")
          .gte("created_at", prevFromISO)
          .lte("created_at", prevToISO),
        
        // Membership stats (overall)
        supabase
          .from("membership_stats")
          .select("*")
          .limit(1)
          .maybeSingle(),
        
        // Analytics events for funnel
        supabase
          .from("analytics_events")
          .select("event_type, user_id, created_at, channel_id, role")
          .gte("created_at", fromISO)
          .lte("created_at", toISO),
        
        // Channels
        supabase
          .from("channels")
          .select("*")
          .eq("is_active", true),
        
        // Placeholder for session ratings (no rating column yet)
        // Using mentor_verification_requests for rating data
        supabase
          .from("mentor_verification_requests")
          .select("application_score, user_id")
          .not("application_score", "is", null),
        
        // Mentees with at least one session (for retention)
        supabase
          .from("mentorship_sessions")
          .select("mentee_id")
          .eq("status", "completed"),
        
        // Churned memberships (cancelled/inactive)
        supabase
          .from("memberships")
          .select("id, status, updated_at", { count: "exact" })
          .in("status", ["cancelled", "inactive"])
          .gte("updated_at", fromISO)
          .lte("updated_at", toISO),
        
        // All active memberships for churn rate calculation
        supabase
          .from("memberships")
          .select("id", { count: "exact" })
          .eq("status", "active"),
      ]);

      // Calculate KPIs
      const profiles = profilesResult.data || [];
      const prevProfiles = prevProfilesResult.data || [];
      const newMentees = profiles.filter(p => !p.is_mentor).length;
      const prevNewMentees = prevProfiles.filter(p => !p.is_mentor).length;
      
      const newMentors = mentorsResult.count || 0;
      const prevNewMentors = prevMentorsResult.count || 0;
      
      const matches = matchesResult.data || [];
      const activeMatches = matches.filter(m => m.status === 'active' || m.status === 'pending').length;
      const prevActiveMatches = (prevMatchesResult.data || []).filter(m => m.status === 'active' || m.status === 'pending').length;
      
      const completedSessions = sessionsResult.count || 0;
      const prevCompletedSessions = prevSessionsResult.count || 0;
      const pendingMentors = pendingMentorsResult.count || 0;
      
      // Calculate Time to First Session (median) using real data
      const allSessions = allSessionsResult.data || [];
      const profilesForTTFS = profiles.filter(p => !p.is_mentor);
      const timeToFirstSessionValues: number[] = [];
      
      const menteeFirstSessions = new Map<string, Date>();
      allSessions.forEach(session => {
        if (session.mentee_id && !menteeFirstSessions.has(session.mentee_id)) {
          menteeFirstSessions.set(session.mentee_id, new Date(session.created_at));
        }
      });
      
      profilesForTTFS.forEach(profile => {
        const firstSession = menteeFirstSessions.get(profile.id);
        if (firstSession) {
          const days = differenceInDays(firstSession, new Date(profile.created_at));
          if (days >= 0) {
            timeToFirstSessionValues.push(days);
          }
        }
      });
      
      // Calculate median
      let timeToFirstSession: number | null = null;
      if (timeToFirstSessionValues.length > 0) {
        timeToFirstSessionValues.sort((a, b) => a - b);
        const mid = Math.floor(timeToFirstSessionValues.length / 2);
        timeToFirstSession = timeToFirstSessionValues.length % 2 !== 0
          ? timeToFirstSessionValues[mid]
          : Math.round((timeToFirstSessionValues[mid - 1] + timeToFirstSessionValues[mid]) / 2);
      }
      
      // Calculate MRR and total revenue from real membership data
      const memberships = membershipsResult.data || [];
      const prevMemberships = prevMembershipsResult.data || [];
      const membershipStats = membershipStatsResult.data;
      
      const currentPeriodRevenue = memberships.reduce((sum, m) => sum + (m.purchase_price_cents || 0), 0) / 100;
      const prevPeriodRevenue = prevMemberships.reduce((sum, m) => sum + (m.purchase_price_cents || 0), 0) / 100;
      
      const totalRevenue = membershipStats?.total_revenue_cents 
        ? membershipStats.total_revenue_cents / 100 
        : currentPeriodRevenue;
      
      // MRR = Active subscriptions revenue / period in months (annualized to monthly)
      const activeMembershipsCount = activeMembershipsResult.count || 0;
      const avgMembershipValue = memberships.length > 0 
        ? memberships.reduce((sum, m) => sum + (m.purchase_price_cents || 0), 0) / memberships.length / 100
        : 99; // Default estimate
      const mrr = activeMembershipsCount * avgMembershipValue;
      
      // Calculate real churn rate
      const churnedCount = churnsResult.count || 0;
      const startOfPeriodActive = activeMembershipsCount + churnedCount;
      const churnRate = startOfPeriodActive > 0 
        ? Math.round((churnedCount / startOfPeriodActive) * 100 * 10) / 10
        : 0;
      
      // Calculate period-over-period changes
      const calculateChange = (current: number, previous: number): number => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return Math.round(((current - previous) / previous) * 100);
      };

      // Build funnel data from real events and database
      const events = eventsResult.data || [];
      const eventCounts = events.reduce((acc, event) => {
        acc[event.event_type] = (acc[event.event_type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const totalSignups = profilesResult.count || 0;
      const profilesCompleted = profiles.filter(p => p.email).length; // Those with email = completed
      const matchedCount = matchesResult.count || 0;
      const firstSessionCount = menteeFirstSessions.size;
      
      // Count mentees with 3+ sessions
      const menteeSessionCounts = new Map<string, number>();
      allSessions.forEach(session => {
        if (session.mentee_id) {
          menteeSessionCounts.set(session.mentee_id, (menteeSessionCounts.get(session.mentee_id) || 0) + 1);
        }
      });
      const threeOrMoreSessions = Array.from(menteeSessionCounts.values()).filter(count => count >= 3).length;
      
      const visits = eventCounts["page_view"] || totalSignups * 5; // Estimate if no page view data
      
      const funnel = [
        { stage: "Visits", count: visits, percentage: 100 },
        { stage: "Signups", count: totalSignups, percentage: visits > 0 ? Math.round((totalSignups / visits) * 100) : 0 },
        { stage: "Profiles Completed", count: profilesCompleted, percentage: visits > 0 ? Math.round((profilesCompleted / visits) * 100) : 0 },
        { stage: "Matched", count: matchedCount, percentage: visits > 0 ? Math.round((matchedCount / visits) * 100) : 0 },
        { stage: "First Session", count: firstSessionCount, percentage: visits > 0 ? Math.round((firstSessionCount / visits) * 100) : 0 },
        { stage: "3+ Sessions", count: threeOrMoreSessions, percentage: visits > 0 ? Math.round((threeOrMoreSessions / visits) * 100) : 0 },
      ];

      // Build real cohort data (last 6 months)
      const cohorts = [];
      const allProfiles = profilesResult.data || [];
      const allMemberships = membershipsResult.data || [];
      
      for (let i = 5; i >= 0; i--) {
        const cohortDate = subMonths(new Date(), i);
        const monthStart = startOfMonth(cohortDate);
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);
        monthEnd.setDate(0); // Last day of month
        
        const monthLabel = format(monthStart, "MMM yyyy");
        
        // Users who signed up in this cohort month
        const cohortUsers = allProfiles.filter(p => {
          const created = new Date(p.created_at);
          return created >= monthStart && created <= monthEnd;
        });
        
        const cohortUserIds = new Set(cohortUsers.map(u => u.id));
        
        // Sessions by cohort users
        const cohortSessions = allSessions.filter(s => 
          s.mentee_id && cohortUserIds.has(s.mentee_id)
        ).length;
        
        // Revenue from cohort users
        const cohortRevenue = allMemberships
          .filter(m => m.user_id && cohortUserIds.has(m.user_id))
          .reduce((sum, m) => sum + (m.purchase_price_cents || 0), 0) / 100;
        
        // Calculate retention: users still active after 30/60/90 days
        const now = new Date();
        const daysSinceCohort = differenceInDays(now, monthStart);
        
        // Check if users are still active (have sessions or memberships in the last 30 days)
        const activeInLast30 = cohortUsers.filter(u => {
          const userSessions = allSessions.filter(s => 
            s.mentee_id === u.id && 
            differenceInDays(now, new Date(s.created_at)) <= 30
          );
          return userSessions.length > 0;
        }).length;
        
        const activeInLast60 = cohortUsers.filter(u => {
          const userSessions = allSessions.filter(s => 
            s.mentee_id === u.id && 
            differenceInDays(now, new Date(s.created_at)) <= 60
          );
          return userSessions.length > 0;
        }).length;
        
        const activeInLast90 = cohortUsers.filter(u => {
          const userSessions = allSessions.filter(s => 
            s.mentee_id === u.id && 
            differenceInDays(now, new Date(s.created_at)) <= 90
          );
          return userSessions.length > 0;
        }).length;
        
        cohorts.push({
          month: monthLabel,
          signups: cohortUsers.length,
          sessions: cohortSessions,
          revenue: Math.round(cohortRevenue),
          retention30: cohortUsers.length > 0 && daysSinceCohort >= 30 
            ? Math.round((activeInLast30 / cohortUsers.length) * 100) 
            : (daysSinceCohort < 30 ? 100 : 0),
          retention60: cohortUsers.length > 0 && daysSinceCohort >= 60 
            ? Math.round((activeInLast60 / cohortUsers.length) * 100) 
            : (daysSinceCohort < 60 ? 100 : 0),
          retention90: cohortUsers.length > 0 && daysSinceCohort >= 90 
            ? Math.round((activeInLast90 / cohortUsers.length) * 100) 
            : (daysSinceCohort < 90 ? 100 : 0),
        });
      }

      // Channel breakdown with real data from analytics_events
      const channelData = channelsResult.data || [];
      const eventsByChannel = events.reduce((acc, event) => {
        const channelId = event.channel_id || 'direct';
        if (!acc[channelId]) {
          acc[channelId] = { signups: 0, conversions: 0, events: 0 };
        }
        acc[channelId].events++;
        if (event.event_type === 'signup_completed' || event.event_type === 'signup') {
          acc[channelId].signups++;
        }
        if (event.event_type === 'purchase' || event.event_type === 'membership_purchased') {
          acc[channelId].conversions++;
        }
        return acc;
      }, {} as Record<string, { signups: number; conversions: number; events: number }>);
      
      // Map channel IDs to names and calculate metrics - ONLY use real tracked data
      const channels = channelData.map(channel => {
        const channelEvents = eventsByChannel[channel.id] || { signups: 0, conversions: 0, events: 0 };
        
        // Calculate revenue per channel based on actual conversions
        const totalConversions = Object.values(eventsByChannel).reduce((s, c) => s + c.conversions, 0);
        const avgRevenuePerConversion = totalRevenue > 0 && totalConversions > 0
          ? totalRevenue / totalConversions
          : 0;
        
        return {
          name: channel.name,
          signups: channelEvents.signups, // Real data only, no fake estimates
          revenue: Math.round(channelEvents.conversions * avgRevenuePerConversion),
          conversionRate: channelEvents.signups > 0 
            ? Math.round((channelEvents.conversions / channelEvents.signups) * 100)
            : 0,
        };
      });
      
      // Add "Untracked / Direct" channel for signups without channel attribution
      const trackedSignups = channels.reduce((s, c) => s + c.signups, 0);
      const untrackedSignups = Math.max(0, totalSignups - trackedSignups);
      
      if (untrackedSignups > 0 || channels.every(c => c.signups === 0)) {
        channels.push({
          name: "Untracked / Direct",
          signups: untrackedSignups,
          revenue: Math.round(totalRevenue - channels.reduce((s, c) => s + c.revenue, 0)),
          conversionRate: 0, // Can't calculate without event tracking
        });
      }

      // Mentor metrics with real data
      const mentorApps = totalMentorAppsResult.data || [];
      const approvedApps = mentorApps.filter(a => a.status === 'approved').length;
      const totalApps = mentorApps.length;
      const approvalRate = totalApps > 0 ? Math.round((approvedApps / totalApps) * 100) : 0;
      
      // Calculate real utilization: sessions / available slots
      const activeMentors = mentorsResult.count || 0;
      const totalSessions = sessionsResult.count || 0;
      // Assume each mentor can do ~10 sessions per month as capacity
      const potentialCapacity = activeMentors * 10;
      const utilization = potentialCapacity > 0 
        ? Math.min(100, Math.round((totalSessions / potentialCapacity) * 100))
        : 0;
      
      // Calculate average mentor quality score from application scores
      // (No session rating column exists yet, using application scores as proxy)
      const ratings = sessionRatingsResult.data || [];
      const validRatings = ratings
        .filter(r => r.application_score != null)
        .map(r => (r.application_score as number) / 20); // Convert 0-100 to 0-5 scale
      const avgRating = validRatings.length > 0
        ? Math.round((validRatings.reduce((sum, r) => sum + r, 0) / validRatings.length) * 10) / 10
        : 0;
      
      // Calculate mentor earnings (80% of revenue goes to mentors)
      const mentorShare = 0.8;
      const totalEarnings = totalRevenue * mentorShare;

      const mentors = {
        approvalRate,
        utilization,
        avgRating,
        totalEarnings,
        activeCount: activeMentors,
        pendingCount: pendingMentors,
      };

      return {
        kpis: {
          newMentees,
          newMentors,
          activeMatches,
          timeToFirstSession,
          completedSessions,
          mrr,
          totalRevenue,
          churnRate,
          // Changes
          newMenteesChange: calculateChange(newMentees, prevNewMentees),
          newMentorsChange: calculateChange(newMentors, prevNewMentors),
          activeMatchesChange: calculateChange(activeMatches, prevActiveMatches),
          timeToFirstSessionChange: 0, // TTF is a snapshot metric, no change
          completedSessionsChange: calculateChange(completedSessions, prevCompletedSessions),
          mrrChange: calculateChange(mrr, prevPeriodRevenue),
          totalRevenueChange: calculateChange(currentPeriodRevenue, prevPeriodRevenue),
          churnRateChange: 0, // Churn is already a rate
        },
        funnel,
        cohorts,
        channels,
        mentors,
      };
    },
    staleTime: 30000, // 30 seconds
  });
};
