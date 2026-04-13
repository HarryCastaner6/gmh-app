import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Radio, MessageSquare, Brain, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { 
  getAILevelDisplayName, 
  getCircleModeDisplayName,
  CircleAILevel,
  CircleMode 
} from "@/lib/circlePlanConfig";

interface CircleAISettingsProps {
  circleId: string;
  tier: string;
}

interface AIUsageStats {
  todayUsage: number;
  dailyLimit: number;
  userUsage: number;
  userLimit: number;
}

interface UploadSettings {
  maxImageSizeMB?: number;
  allowMemberPosts?: boolean;
  allowMemberImages?: boolean;
}

interface CircleSettings {
  ai_level: CircleAILevel | null;
  circle_mode: CircleMode | null;
  upload_settings: UploadSettings | null;
}

export function CircleAISettings({ circleId, tier }: CircleAISettingsProps) {
  const [settings, setSettings] = useState<CircleSettings | null>(null);
  const [usageStats, setUsageStats] = useState<AIUsageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchUsageStats();
  }, [circleId]);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from("circles")
        .select("ai_level, circle_mode, upload_settings")
        .eq("id", circleId)
        .single();

      if (error) throw error;
      
      // Parse upload_settings from JSON
      const uploadSettings = typeof data.upload_settings === 'object' && data.upload_settings !== null
        ? data.upload_settings as UploadSettings
        : null;
      
      setSettings({
        ai_level: data.ai_level,
        circle_mode: data.circle_mode,
        upload_settings: uploadSettings,
      });
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsageStats = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Get circle's daily usage
      const { data: circleUsage } = await supabase
        .from("circle_ai_usage")
        .select("tokens_used")
        .eq("circle_id", circleId)
        .gte("created_at", `${today}T00:00:00Z`);

      // Get plan limits
      const { data: planData } = await supabase
        .from("plan_limits")
        .select("max_ai_calls_per_day, max_ai_calls_per_user")
        .eq("plan_id", tier)
        .single();

      const todayUsage = circleUsage?.reduce((sum, u) => sum + (u.tokens_used || 1), 0) || 0;

      setUsageStats({
        todayUsage,
        dailyLimit: planData?.max_ai_calls_per_day || 100,
        userUsage: 0,
        userLimit: planData?.max_ai_calls_per_user || 10,
      });
    } catch (error) {
      console.error("Error fetching usage stats:", error);
    }
  };

  const updateSetting = async (field: string, value: unknown) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("circles")
        .update({ [field]: value })
        .eq("id", circleId);

      if (error) throw error;
      
      setSettings(prev => prev ? { ...prev, [field]: value } as CircleSettings : null);
      toast.success("Settings updated");
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update settings";
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const updateUploadSetting = async (key: string, value: unknown) => {
    const newUploadSettings = {
      ...settings?.upload_settings,
      [key]: value,
    };
    await updateSetting("upload_settings", newUploadSettings);
  };

  if (loading) {
    return <div className="animate-pulse space-y-4">
      <div className="h-32 bg-muted rounded" />
      <div className="h-32 bg-muted rounded" />
    </div>;
  }

  const usagePercent = usageStats ? (usageStats.todayUsage / usageStats.dailyLimit) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* AI Usage Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Usage Today
          </CardTitle>
          <CardDescription>Monitor your circle's AI API usage</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Circle Daily Usage</span>
              <span className="font-medium">
                {usageStats?.todayUsage || 0} / {usageStats?.dailyLimit || 100} calls
              </span>
            </div>
            <Progress value={usagePercent} className="h-2" />
            {usagePercent > 80 && (
              <div className="flex items-center gap-2 text-sm text-amber-600">
                <AlertCircle className="h-4 w-4" />
                <span>Approaching daily limit</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI Level Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Capabilities
          </CardTitle>
          <CardDescription>
            Configure Scout AI features for your circle
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>AI Level</Label>
            <Select
              value={settings?.ai_level || "AI_ENHANCED"}
              onValueChange={(value) => updateSetting("ai_level", value)}
              disabled={saving}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AI_BASIC">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Basic</Badge>
                    <span>Summaries only</span>
                  </div>
                </SelectItem>
                <SelectItem value="AI_ENHANCED">
                  <div className="flex items-center gap-2">
                    <Badge variant="default">Enhanced</Badge>
                    <span>Rich features + recommendations</span>
                  </div>
                </SelectItem>
                <SelectItem value="FULL_CIRCLEBRAIN">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-gradient-to-r from-purple-500 to-pink-500">Full</Badge>
                    <span>Deep analytics + cross-circle</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Current: {getAILevelDisplayName(settings?.ai_level || "AI_ENHANCED")}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Circle Mode Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {settings?.circle_mode === "BROADCAST" ? (
              <Radio className="h-5 w-5" />
            ) : (
              <MessageSquare className="h-5 w-5" />
            )}
            Circle Mode
          </CardTitle>
          <CardDescription>
            Control how members interact in your circle
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Interaction Mode</Label>
            <Select
              value={settings?.circle_mode || "COMMUNITY"}
              onValueChange={(value) => updateSetting("circle_mode", value)}
              disabled={saving}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BROADCAST">
                  <div className="flex items-center gap-2">
                    <Radio className="h-4 w-4" />
                    <span>Broadcast - You post, members reply</span>
                  </div>
                </SelectItem>
                <SelectItem value="COMMUNITY">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    <span>Community - Everyone can post</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Current: {getCircleModeDisplayName(settings?.circle_mode || "COMMUNITY")}
            </p>
          </div>

          {settings?.circle_mode === "COMMUNITY" && (
            <>
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="space-y-0.5">
                  <Label>Allow Member Posts</Label>
                  <p className="text-xs text-muted-foreground">
                    Members can create new posts in conversations
                  </p>
                </div>
                <Switch
                  checked={settings?.upload_settings?.allowMemberPosts !== false}
                  onCheckedChange={(checked) => updateUploadSetting("allowMemberPosts", checked)}
                  disabled={saving}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Allow Member Images</Label>
                  <p className="text-xs text-muted-foreground">
                    Members can upload images in their posts
                  </p>
                </div>
                <Switch
                  checked={settings?.upload_settings?.allowMemberImages !== false}
                  onCheckedChange={(checked) => updateUploadSetting("allowMemberImages", checked)}
                  disabled={saving}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
