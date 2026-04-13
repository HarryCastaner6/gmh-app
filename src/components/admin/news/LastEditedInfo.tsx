import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";
import { User } from "lucide-react";

interface LastEditedInfoProps {
  lastEditedBy?: string | null;
  lastEditedAt?: string | null;
}

export const LastEditedInfo = ({ lastEditedBy, lastEditedAt }: LastEditedInfoProps) => {
  const [editorName, setEditorName] = useState<string | null>(null);

  useEffect(() => {
    const fetchEditorName = async () => {
      if (!lastEditedBy) return;
      
      const { data } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', lastEditedBy)
        .maybeSingle();
      
      if (data) {
        setEditorName(data.full_name || data.email || 'Unknown');
      }
    };

    fetchEditorName();
  }, [lastEditedBy]);

  if (!lastEditedAt && !editorName) return null;

  return (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <User className="h-3 w-3" />
      <span>
        {editorName && <span className="font-medium">{editorName}</span>}
        {lastEditedAt && (
          <span>
            {editorName && " • "}
            {formatDistanceToNow(new Date(lastEditedAt), { addSuffix: true })}
          </span>
        )}
      </span>
    </div>
  );
};
