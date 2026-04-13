import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, HardDrive, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface StorageUsage {
  id: string;
  circle_id: string | null;
  total_bytes: number;
  file_count: number;
  last_calculated_at: string;
  circle_name?: string;
}

const MAX_STORAGE_BYTES = 400 * 1024 * 1024 * 1024; // 400GB
const WARNING_THRESHOLD = 0.75; // 75%

export function StorageUsageAdmin() {
  const { toast } = useToast();
  const [usage, setUsage] = useState<StorageUsage[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalBytes, setTotalBytes] = useState(0);

  useEffect(() => {
    fetchStorageUsage();
  }, []);

  const fetchStorageUsage = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("storage_usage")
        .select(`
          *,
          circles:circle_id (name)
        `)
        .order("total_bytes", { ascending: false });

      if (error) throw error;

      const formatted = (data || []).map((item: any) => ({
        ...item,
        circle_name: item.circles?.name || "Platform Storage",
      }));

      setUsage(formatted);
      setTotalBytes(formatted.reduce((sum: number, item: StorageUsage) => sum + item.total_bytes, 0));
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const usagePercentage = (totalBytes / MAX_STORAGE_BYTES) * 100;
  const isWarning = usagePercentage >= WARNING_THRESHOLD * 100;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <HardDrive className="h-5 w-5" />
          Storage Usage
        </CardTitle>
        <Button variant="outline" size="sm" onClick={fetchStorageUsage} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </CardHeader>
      <CardContent>
        {/* Overall Usage */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Total Platform Storage</span>
            <div className="flex items-center gap-2">
              {isWarning && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  High Usage
                </Badge>
              )}
              <span className="text-sm text-muted-foreground">
                {formatBytes(totalBytes)} / {formatBytes(MAX_STORAGE_BYTES)}
              </span>
            </div>
          </div>
          <Progress 
            value={usagePercentage} 
            className={isWarning ? "[&>div]:bg-destructive" : ""}
          />
          <p className="text-xs text-muted-foreground mt-1">
            {usagePercentage.toFixed(1)}% used
          </p>
        </div>

        {/* Per-Circle Breakdown */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">By Circle</h4>
          {usage.length === 0 ? (
            <p className="text-sm text-muted-foreground">No storage data available</p>
          ) : (
            usage.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="font-medium text-sm">{item.circle_name}</p>
                  <p className="text-xs text-muted-foreground">{item.file_count} files</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-sm">{formatBytes(item.total_bytes)}</p>
                  <p className="text-xs text-muted-foreground">
                    {((item.total_bytes / MAX_STORAGE_BYTES) * 100).toFixed(2)}%
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {isWarning && (
          <div className="mt-4 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive mt-0.5" />
              <div>
                <p className="text-sm font-medium text-destructive">Storage Alert</p>
                <p className="text-xs text-muted-foreground">
                  Platform storage is above 75%. Consider upgrading your storage plan or cleaning up unused files.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
