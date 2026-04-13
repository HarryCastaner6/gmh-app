import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, TrendingUp, DollarSign, MousePointer, ShoppingCart, RefreshCw } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface LuminaRecommendation {
  id: string;
  circle_id: string;
  user_id: string;
  recommendation_type: string;
  recommended_item_id: string;
  recommended_item_type: string;
  source_mentor_id: string | null;
  context: string | null;
  was_clicked: boolean;
  was_converted: boolean;
  conversion_value_cents: number;
  commission_earned_cents: number;
  created_at: string;
  clicked_at: string | null;
  converted_at: string | null;
}

interface Stats {
  totalRecommendations: number;
  totalClicks: number;
  totalConversions: number;
  totalCommissions: number;
  clickThroughRate: number;
  conversionRate: number;
}

export function ScoutCommissionsPanel() {
  const [recommendations, setRecommendations] = useState<LuminaRecommendation[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalRecommendations: 0,
    totalClicks: 0,
    totalConversions: 0,
    totalCommissions: 0,
    clickThroughRate: 0,
    conversionRate: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("lumina_recommendations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;

      const recs = data || [];
      setRecommendations(recs);

      // Calculate stats
      const totalRecs = recs.length;
      const clicks = recs.filter(r => r.was_clicked).length;
      const conversions = recs.filter(r => r.was_converted).length;
      const commissions = recs.reduce((sum, r) => sum + (r.commission_earned_cents || 0), 0);

      setStats({
        totalRecommendations: totalRecs,
        totalClicks: clicks,
        totalConversions: conversions,
        totalCommissions: commissions,
        clickThroughRate: totalRecs > 0 ? (clicks / totalRecs) * 100 : 0,
        conversionRate: clicks > 0 ? (conversions / clicks) * 100 : 0,
      });
    } catch (error) {
      console.error("Error fetching Lumina recommendations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case "circle": return "bg-blue-100 text-blue-800";
      case "content": return "bg-green-100 text-green-800";
      case "event": return "bg-purple-100 text-purple-800";
      case "mentor": return "bg-amber-100 text-amber-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              background: "radial-gradient(circle at 30% 20%, #FFF9E9 0%, #EAAA21 45%, #B2780D 100%)"
            }}
          >
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Scout AI Commissions</h2>
            <p className="text-sm text-muted-foreground">Track AI-driven recommendations and earnings</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs">Recommendations</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalRecommendations}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <MousePointer className="h-4 w-4" />
              <span className="text-xs">Clicks</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalClicks}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <ShoppingCart className="h-4 w-4" />
              <span className="text-xs">Conversions</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalConversions}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs">CTR</span>
            </div>
            <p className="text-2xl font-bold">{stats.clickThroughRate.toFixed(1)}%</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs">Conv. Rate</span>
            </div>
            <p className="text-2xl font-bold">{stats.conversionRate.toFixed(1)}%</p>
          </CardContent>
        </Card>
        
        <Card className="bg-green-50 dark:bg-green-900/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-1">
              <DollarSign className="h-4 w-4" />
              <span className="text-xs">Commissions</span>
            </div>
            <p className="text-2xl font-bold text-green-700 dark:text-green-300">
              {formatCurrency(stats.totalCommissions)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : recommendations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No recommendations yet. Scout will track recommendations as users interact with the AI.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2">Type</th>
                    <th className="text-left py-3 px-2">Item Type</th>
                    <th className="text-left py-3 px-2">Status</th>
                    <th className="text-left py-3 px-2">Value</th>
                    <th className="text-left py-3 px-2">Commission</th>
                    <th className="text-left py-3 px-2">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recommendations.map((rec) => (
                    <tr key={rec.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 px-2">
                        <Badge className={getTypeBadgeColor(rec.recommendation_type)}>
                          {rec.recommendation_type}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-muted-foreground">
                        {rec.recommended_item_type}
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex gap-1">
                          {rec.was_clicked && (
                            <Badge variant="outline" className="text-xs">Clicked</Badge>
                          )}
                          {rec.was_converted && (
                            <Badge className="bg-green-500 text-xs">Converted</Badge>
                          )}
                          {!rec.was_clicked && !rec.was_converted && (
                            <Badge variant="secondary" className="text-xs">Shown</Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        {rec.conversion_value_cents > 0 ? formatCurrency(rec.conversion_value_cents) : "-"}
                      </td>
                      <td className="py-3 px-2 font-medium text-green-600">
                        {rec.commission_earned_cents > 0 ? formatCurrency(rec.commission_earned_cents) : "-"}
                      </td>
                      <td className="py-3 px-2 text-muted-foreground">
                        {formatDistanceToNow(new Date(rec.created_at), { addSuffix: true })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
