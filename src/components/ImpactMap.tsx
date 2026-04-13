import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Globe, TrendingUp, Users, Sparkles } from 'lucide-react';

const ImpactMap = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [liveStats, setLiveStats] = useState({
    totalUsers: 0,
    totalMentors: 0,
    totalCountries: 0,
    totalMentorships: 0,
    totalWorldImprovementPoints: 0,
    totalContributors: 0,
    pointsToday: 0
  });


  // Fetch live stats from database
  const fetchLiveStats = async () => {
    try {
      const [usersRes, mentorsRes, matchesRes] = await Promise.all([
        supabase.from('profiles').select('id, country, world_improvement_points', { count: 'exact' }),
        supabase.from('profiles').select('id', { count: 'exact' }).eq('is_mentor', true),
        supabase.from('mentor_matches').select('id', { count: 'exact' })
      ]);

      // Count unique countries and sum world improvement points
      const countries = new Set();
      let totalWIP = 0;
      let contributors = 0;
      usersRes.data?.forEach(profile => {
        if (profile.country) countries.add(profile.country);
        const points = (profile as { world_improvement_points?: number }).world_improvement_points || 0;
        totalWIP += points;
        if (points > 0) contributors++;
      });

      // Get points earned today
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const { data: todayActivities } = await supabase
        .from('user_point_activities')
        .select('points_earned')
        .gte('created_at', todayStart.toISOString());
      
      const pointsToday = todayActivities?.reduce((sum, a) => sum + (a.points_earned || 0), 0) || 0;

      setLiveStats({
        totalUsers: usersRes.count || 0,
        totalMentors: mentorsRes.count || 0,
        totalCountries: countries.size || 0,
        totalMentorships: matchesRes.count || 0,
        totalWorldImprovementPoints: totalWIP,
        totalContributors: contributors,
        pointsToday: pointsToday
      });
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching live stats:', error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveStats();
    // Refresh stats every 30 seconds
    const interval = setInterval(fetchLiveStats, 30000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-900 to-black rounded-lg">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Loading global impact map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden rounded-lg">
      {/* Globe Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(/lovable-uploads/globe-background.jpeg)'
        }}
      />
      
      {/* Overlay gradient for better contrast */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
      
      {/* Animated connection dots */}
      <div className="absolute inset-0">
        {/* Sample connection points */}
        <div className="absolute top-1/3 left-1/4 w-3 h-3 bg-amber-400 rounded-full animate-pulse shadow-lg shadow-amber-400/50"></div>
        <div className="absolute top-1/2 left-1/3 w-2 h-2 bg-amber-300 rounded-full animate-ping shadow-lg shadow-amber-300/50"></div>
        <div className="absolute top-2/5 right-1/4 w-3 h-3 bg-amber-400 rounded-full animate-pulse delay-300 shadow-lg shadow-amber-400/50"></div>
        <div className="absolute bottom-1/3 left-1/2 w-2 h-2 bg-amber-300 rounded-full animate-ping delay-700 shadow-lg shadow-amber-300/50"></div>
        <div className="absolute top-3/5 right-1/3 w-3 h-3 bg-amber-400 rounded-full animate-pulse delay-500 shadow-lg shadow-amber-400/50"></div>
      </div>
      
      {/* World Improvement Points Hero */}
      <div className="absolute top-4 right-4 bg-gradient-to-br from-[hsl(43,81%,53%)]/90 to-[hsl(40,62%,41%)]/90 backdrop-blur-md p-5 rounded-xl border border-white/30 z-10 shadow-2xl">
        <div className="flex items-center gap-3 mb-3">
          <Globe className="w-8 h-8 text-[hsl(223,91%,18%)]" />
          <div>
            <h3 className="font-bold text-[hsl(223,91%,18%)] text-lg">World Improvement</h3>
            <p className="text-xs text-[hsl(223,91%,18%)]/70">Global Impact Score</p>
          </div>
        </div>
        <div className="text-center py-3">
          <div className="text-4xl font-bold text-[hsl(223,91%,18%)]">
            {liveStats.totalWorldImprovementPoints.toLocaleString()}
          </div>
          <p className="text-sm text-[hsl(223,91%,18%)]/80 font-medium">Total WIP Earned</p>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-[hsl(223,91%,18%)]/20">
          <div className="text-center">
            <div className="text-lg font-bold text-[hsl(223,91%,18%)]">{liveStats.totalContributors}</div>
            <p className="text-xs text-[hsl(223,91%,18%)]/70">Contributors</p>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-[hsl(223,91%,18%)]">+{liveStats.pointsToday}</div>
            <p className="text-xs text-[hsl(223,91%,18%)]/70">Today</p>
          </div>
        </div>
      </div>
      
      {/* Live Statistics Overlay */}
      <div className="absolute top-4 left-4 bg-white/10 backdrop-blur-md p-4 rounded-lg border border-white/20 z-10">
        <h3 className="font-bold text-white mb-2 text-lg flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[hsl(43,81%,53%)]" />
          Live Global Impact
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[hsl(43,81%,53%)]" />
            <span className="text-white"><strong>{liveStats.totalCountries}</strong> Countries</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[hsl(205,78%,60%)]" />
            <span className="text-white"><strong>{liveStats.totalUsers.toLocaleString()}</strong> Total Users</span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <span className="text-white"><strong>{liveStats.totalMentors.toLocaleString()}</strong> Active Mentors</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[hsl(43,81%,53%)]" />
            <span className="text-white"><strong>{liveStats.totalMentorships.toLocaleString()}</strong> Mentorships</span>
          </div>
        </div>
        <div className="mt-3 text-xs text-green-300 flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span>Updated live</span>
        </div>
      </div>
      
      {/* Bottom Info */}
      <div className="absolute bottom-4 left-4 text-sm text-white/80 bg-black/30 backdrop-blur px-3 py-2 rounded-lg border border-white/20">
        Global mentorship connections worldwide
      </div>
      
      {/* Coming Soon Interactive Badge */}
      <div className="absolute bottom-4 right-4 bg-amber-400 text-black px-4 py-2 rounded-lg font-semibold text-sm shadow-lg">
        Interactive Globe Coming Soon
      </div>
    </div>
  );
};

export default ImpactMap;