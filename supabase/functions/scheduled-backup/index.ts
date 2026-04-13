import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse request body for optional parameters
    let backupReason = "Scheduled automatic backup";
    let userId: string | null = null;
    
    try {
      const body = await req.json();
      backupReason = body.reason || backupReason;
      userId = body.userId || null;
    } catch {
      // No body or invalid JSON, use defaults
    }

    // Check if auth header is provided (for manual triggers from admin)
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) {
        userId = user.id;
        
        // Verify user is admin
        const { data: profile } = await supabase
          .from("profiles")
          .select("is_admin")
          .eq("id", user.id)
          .single();
        
        if (!profile?.is_admin) {
          return new Response(
            JSON.stringify({ error: "Unauthorized - Admin access required" }),
            { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    }

    // Get all current knowledge items
    const { data: knowledgeItems, error: fetchError } = await supabase
      .from("lumina_knowledge_base")
      .select("*");

    if (fetchError) {
      throw fetchError;
    }

    if (!knowledgeItems || knowledgeItems.length === 0) {
      // Log empty backup
      await supabase.from("lumina_backup_log").insert({
        operation: "scheduled_backup",
        items_processed: 0,
        items_succeeded: 0,
        items_failed: 0,
        initiated_by: userId,
        notes: "No items to backup",
        completed_at: new Date().toISOString(),
      });

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "No items to backup",
          items_backed_up: 0 
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create log entry
    const { data: logEntry, error: logError } = await supabase
      .from("lumina_backup_log")
      .insert({
        operation: "scheduled_backup",
        items_processed: knowledgeItems.length,
        initiated_by: userId,
        notes: backupReason,
      })
      .select()
      .single();

    if (logError) {
      console.error("Failed to create log entry:", logError);
    }

    // Backup each item
    const backupItems = knowledgeItems.map((item) => ({
      original_id: item.id,
      title: item.title,
      content: item.content,
      content_type: item.content_type,
      file_path: item.file_path,
      url: item.url,
      tags: item.tags || [],
      status: item.status,
      original_created_at: item.created_at,
      original_updated_at: item.updated_at,
      original_created_by: item.created_by,
      original_user_id: item.user_id,
      backup_type: "scheduled",
      backup_reason: backupReason,
      backed_up_by: userId,
    }));

    const { error: backupError } = await supabase
      .from("lumina_knowledge_base_backups")
      .insert(backupItems);

    if (backupError) {
      // Update log with failure
      if (logEntry) {
        await supabase
          .from("lumina_backup_log")
          .update({
            items_succeeded: 0,
            items_failed: knowledgeItems.length,
            error_details: { error: backupError.message },
            completed_at: new Date().toISOString(),
          })
          .eq("id", logEntry.id);
      }
      throw backupError;
    }

    // Update log with success
    if (logEntry) {
      await supabase
        .from("lumina_backup_log")
        .update({
          items_succeeded: knowledgeItems.length,
          items_failed: 0,
          completed_at: new Date().toISOString(),
        })
        .eq("id", logEntry.id);
    }

    // Get backup stats
    const { count: totalBackups } = await supabase
      .from("lumina_knowledge_base_backups")
      .select("*", { count: "exact", head: true });

    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully backed up ${knowledgeItems.length} knowledge items`,
        items_backed_up: knowledgeItems.length,
        total_backups_in_system: totalBackups,
        backup_time: new Date().toISOString(),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Backup error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
