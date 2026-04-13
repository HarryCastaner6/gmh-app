import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Crown, ExternalLink, Loader2, Check, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CustomHandleSectionProps {
  currentHandle: string | null;
  hasCustomHandleAccess: boolean;
  userId: string;
  onUpdate: () => void;
}

export function CustomHandleSection({
  currentHandle,
  hasCustomHandleAccess,
  userId,
  onUpdate,
}: CustomHandleSectionProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [newHandle, setNewHandle] = useState("");
  const [saving, setSaving] = useState(false);
  const [desiredHandle, setDesiredHandle] = useState("");
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);

  const handleRegex = /^[a-z0-9_-]{3,30}$/;

  const checkHandleAvailability = async (handle: string) => {
    if (!handle.trim() || !handleRegex.test(handle.toLowerCase())) {
      setIsAvailable(null);
      return;
    }

    setCheckingAvailability(true);
    try {
      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("handle", handle.toLowerCase())
        .neq("id", userId)
        .single();

      setIsAvailable(!existing);
    } catch {
      // No match found means it's available
      setIsAvailable(true);
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleDesiredHandleChange = (value: string) => {
    const lowercased = value.toLowerCase();
    setDesiredHandle(lowercased);
    setIsAvailable(null);
    
    // Debounce the availability check
    if (lowercased.length >= 3) {
      const timeoutId = setTimeout(() => {
        checkHandleAvailability(lowercased);
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  };

  const handlePurchase = async () => {
    if (!desiredHandle.trim() || !isAvailable) {
      toast({
        title: "Check Availability First",
        description: "Please enter a valid handle and confirm it's available before purchasing.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-handle-checkout", {
        body: { desiredHandle: desiredHandle.toLowerCase() }
      });
      
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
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

  const handleSaveHandle = async () => {
    if (!newHandle.trim()) return;

    if (!handleRegex.test(newHandle.toLowerCase())) {
      toast({
        title: "Invalid Handle",
        description: "Handle must be 3-30 characters, lowercase letters, numbers, hyphens, and underscores only.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("handle", newHandle.toLowerCase())
        .neq("id", userId)
        .single();

      if (existing) {
        toast({
          title: "Handle Unavailable",
          description: "This handle is already taken. Please choose another.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase
        .from("profiles")
        .update({ handle: newHandle.toLowerCase() })
        .eq("id", userId);

      if (error) throw error;

      toast({
        title: "Handle Updated",
        description: `Your profile is now available at /m/${newHandle.toLowerCase()}`,
      });
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const isRandomHandle = currentHandle?.startsWith("u_");
  const isValidFormat = desiredHandle.length >= 3 && handleRegex.test(desiredHandle);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              Custom Profile Handle
              {hasCustomHandleAccess && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Crown className="h-3 w-3" />
                  Premium
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Get a custom URL for your public profile (e.g., /m/yourname)
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
          <span className="text-sm text-muted-foreground">Current handle:</span>
          <code className="px-2 py-1 bg-background rounded text-sm font-mono">
            {currentHandle || "Not set"}
          </code>
          {isRandomHandle && (
            <Badge variant="outline" className="text-xs">Random</Badge>
          )}
        </div>

        {hasCustomHandleAccess ? (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="handle">Choose your custom handle</Label>
              <div className="flex gap-2">
                <div className="flex items-center px-3 bg-muted rounded-l-md border border-r-0">
                  <span className="text-sm text-muted-foreground">/m/</span>
                </div>
                <Input
                  id="handle"
                  value={newHandle}
                  onChange={(e) => setNewHandle(e.target.value.toLowerCase())}
                  placeholder="yourname"
                  className="rounded-l-none"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                3-30 characters. Letters, numbers, hyphens, and underscores only.
              </p>
            </div>
            <Button onClick={handleSaveHandle} disabled={saving || !newHandle.trim()}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Save Handle
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 border rounded-lg bg-gradient-to-r from-primary/5 to-primary/10">
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Crown className="h-4 w-4 text-primary" />
                Upgrade to Custom Handle
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1 mb-4">
                <li>• Choose your own memorable URL</li>
                <li>• Better for sharing and branding</li>
                <li>• Only $15/year</li>
              </ul>
              
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="desired-handle">Choose your desired handle</Label>
                  <div className="flex gap-2">
                    <div className="flex items-center px-3 bg-muted rounded-l-md border border-r-0">
                      <span className="text-sm text-muted-foreground">/m/</span>
                    </div>
                    <div className="relative flex-1">
                      <Input
                        id="desired-handle"
                        value={desiredHandle}
                        onChange={(e) => handleDesiredHandleChange(e.target.value)}
                        placeholder="yourname"
                        className="rounded-l-none pr-10"
                      />
                      {checkingAvailability && (
                        <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                      )}
                      {!checkingAvailability && isAvailable === true && isValidFormat && (
                        <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                      )}
                      {!checkingAvailability && isAvailable === false && (
                        <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-destructive" />
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    3-30 characters. Letters, numbers, hyphens, and underscores only.
                  </p>
                  {isAvailable === true && isValidFormat && (
                    <p className="text-xs text-green-600 flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      "{desiredHandle}" is available!
                    </p>
                  )}
                  {isAvailable === false && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <XCircle className="h-3 w-3" />
                      This handle is already taken. Please choose another.
                    </p>
                  )}
                </div>
                
                <Button 
                  onClick={handlePurchase} 
                  disabled={loading || !isAvailable || !isValidFormat}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <ExternalLink className="h-4 w-4 mr-2" />
                      {isAvailable && isValidFormat 
                        ? `Get "${desiredHandle}" - $15/yr`
                        : "Check Availability First"
                      }
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
