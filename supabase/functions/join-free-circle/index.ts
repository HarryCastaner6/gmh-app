import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[JOIN-FREE-CIRCLE] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { circleId } = await req.json();
    if (!circleId) throw new Error("circleId is required");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError) throw new Error(`Auth error: ${userError.message}`);

    const user = userData.user;
    if (!user) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id });

    // Check if circle exists and is free
    const { data: circle, error: circleError } = await supabase
      .from("circles")
      .select("id, name, price_cents, pricing_model, max_members, current_members")
      .eq("id", circleId)
      .single();

    if (circleError) {
      logStep("Circle lookup error", { error: circleError.message, circleId });
      throw new Error(`Circle not found: ${circleError.message}`);
    }
    
    // Allow join if pricing_model is "free" OR price_cents is 0 (or null)
    const isFree = circle.pricing_model === "free" || !circle.price_cents || circle.price_cents === 0;
    if (!isFree) {
      throw new Error("This circle requires payment");
    }

    logStep("Circle verified as free", { circleId, name: circle.name });

    // Check if already a member
    const { data: existingMember } = await supabase
      .from("circle_members")
      .select("id")
      .eq("circle_id", circleId)
      .eq("user_id", user.id)
      .single();

    if (existingMember) {
      logStep("User already a member");
      return new Response(JSON.stringify({ 
        success: true,
        message: "Already a member"
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Check max members
    if (circle.max_members && circle.current_members >= circle.max_members) {
      throw new Error("This circle is full");
    }

    // Add user as member
    const { error: memberError } = await supabase
      .from("circle_members")
      .insert({
        circle_id: circleId,
        user_id: user.id,
        role: "member",
        payment_status: "active",
        joined_at: new Date().toISOString(),
      });

    if (memberError) {
      logStep("Member insert error", { code: memberError.code, message: memberError.message });
      throw new Error(memberError.message || "Failed to add member");
    }

    // Update member count
    await supabase
      .from("circles")
      .update({ current_members: (circle.current_members || 0) + 1 })
      .eq("id", circleId);

    logStep("Member added successfully", { circleId, userId: user.id });

    return new Response(JSON.stringify({ 
      success: true,
      message: "Successfully joined circle"
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
