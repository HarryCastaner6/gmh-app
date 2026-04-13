import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, RefreshCw, Loader2, Check, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ScoutWriteAssistProps {
  field: string;
  currentValue: string;
  circleName: string;
  circleTopic: string;
  onAccept: (value: string) => void;
}

export function ScoutWriteAssist({
  field,
  currentValue,
  circleName,
  circleTopic,
  onAccept,
}: ScoutWriteAssistProps) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);

  const callScout = async (action: "generate" | "rewrite") => {
    setLoading(true);
    setSuggestion(null);
    try {
      const { data, error } = await supabase.functions.invoke("scout-write-assist", {
        body: { field, currentValue, circleName, circleTopic, action },
      });

      if (error) throw error;
      if (data?.error) {
        toast.error(data.error);
        return;
      }

      setSuggestion(data.content);
    } catch (err) {
      console.error("Scout write assist error:", err);
      toast.error("Scout couldn't generate content right now");
    } finally {
      setLoading(false);
    }
  };

  if (suggestion) {
    return (
      <div className="mt-2 rounded-lg border border-primary/30 bg-primary/5 p-3 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
          <Sparkles className="h-3 w-3" />
          Scout AI Suggestion
        </div>
        <p className="text-sm text-foreground whitespace-pre-wrap">{suggestion}</p>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="default"
            className="h-7 text-xs gap-1"
            onClick={() => {
              onAccept(suggestion);
              setSuggestion(null);
            }}
          >
            <Check className="h-3 w-3" />
            Use This
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs gap-1"
            onClick={() => callScout(currentValue ? "rewrite" : "generate")}
            disabled={loading}
          >
            <RefreshCw className="h-3 w-3" />
            Try Again
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs gap-1 text-muted-foreground"
            onClick={() => setSuggestion(null)}
          >
            <X className="h-3 w-3" />
            Dismiss
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-1.5 flex items-center gap-1.5">
      {currentValue?.trim() ? (
        <Button
          size="sm"
          variant="ghost"
          className="h-7 text-xs gap-1.5 text-primary hover:text-primary hover:bg-primary/10"
          onClick={() => callScout("rewrite")}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3" />
          )}
          Rewrite with Scout
        </Button>
      ) : (
        <Button
          size="sm"
          variant="ghost"
          className="h-7 text-xs gap-1.5 text-primary hover:text-primary hover:bg-primary/10"
          onClick={() => callScout("generate")}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Sparkles className="h-3 w-3" />
          )}
          Write with Scout
        </Button>
      )}
    </div>
  );
}
