import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    // Create admin client with service role
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    
    // Get auth header for user verification
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create user client to verify the request
    const supabaseUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } }
    });

    // Get user from token
    const { data: { user }, error: userError } = await supabaseUser.auth.getUser();
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if user is admin
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();

    if (profileError || !profile?.is_admin) {
      return new Response(
        JSON.stringify({ error: "Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { circleId } = await req.json();
    
    if (!circleId) {
      return new Response(
        JSON.stringify({ error: "circleId is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Admin ${user.id} deleting circle ${circleId}`);

    // Delete related data in order of dependencies using service role
    const deletionSteps = [
      { table: "circle_members", column: "circle_id" },
      { table: "circle_messages", column: "circle_id" },
      { table: "circle_ask_questions", column: "circle_id" },
      { table: "circle_lessons", column: "circle_id" },
      { table: "circle_events", column: "circle_id" },
      { table: "circle_brain_config", column: "circle_id" },
      { table: "circle_brain_knowledge", column: "circle_id" },
      { table: "lumina_onboarding_sessions", column: "circle_id" },
      { table: "circle_ai_usage", column: "circle_id" },
    ];

    for (const step of deletionSteps) {
      const { error } = await supabaseAdmin
        .from(step.table)
        .delete()
        .eq(step.column, circleId);
      
      if (error) {
        console.log(`Warning: Could not delete from ${step.table}: ${error.message}`);
        // Continue anyway - table might not exist or have no records
      }
    }

    // Handle forum deletion separately (more complex)
    const { data: circleForums } = await supabaseAdmin
      .from("circle_forums")
      .select("forum_id")
      .eq("circle_id", circleId);

    if (circleForums && circleForums.length > 0) {
      const forumIds = circleForums.map((cf: any) => cf.forum_id);
      
      // Delete forum posts
      for (const forumId of forumIds) {
        await supabaseAdmin
          .from("forum_posts")
          .delete()
          .eq("forum_id", forumId);
      }
      
      // Delete circle_forums link
      await supabaseAdmin
        .from("circle_forums")
        .delete()
        .eq("circle_id", circleId);

      // Delete the forums
      await supabaseAdmin
        .from("discussion_forums")
        .delete()
        .in("id", forumIds);
    }

    // Finally delete the circle
    const { error: deleteError } = await supabaseAdmin
      .from("circles")
      .delete()
      .eq("id", circleId);

    if (deleteError) {
      throw deleteError;
    }

    console.log(`Circle ${circleId} deleted successfully`);

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error deleting circle:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
