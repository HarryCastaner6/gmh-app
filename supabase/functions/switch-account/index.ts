import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify calling user
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await userClient.auth.getUser(token);
    if (claimsError || !claimsData?.user) {
      return new Response(
        JSON.stringify({ error: "Invalid session" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const callerUserId = claimsData.user.id;

    const { target_user_id } = await req.json();
    if (!target_user_id) {
      return new Response(
        JSON.stringify({ error: "target_user_id required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (target_user_id === callerUserId) {
      return new Response(
        JSON.stringify({ error: "Already on this account", same: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Use service role to check linked accounts
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Verify both accounts are in the same linked group
    const { data: callerLink } = await adminClient
      .from("linked_accounts")
      .select("linked_group_id")
      .eq("user_id", callerUserId)
      .single();

    if (!callerLink) {
      return new Response(
        JSON.stringify({ error: "Your account has no linked accounts" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: targetLink } = await adminClient
      .from("linked_accounts")
      .select("linked_group_id")
      .eq("user_id", target_user_id)
      .single();

    if (!targetLink || targetLink.linked_group_id !== callerLink.linked_group_id) {
      return new Response(
        JSON.stringify({ error: "Accounts are not linked" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Generate a magic link for the target user
    const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink({
      type: "magiclink",
      email: "", // We'll get the email first
    });

    // Get target user email
    const { data: targetUser, error: targetUserError } = await adminClient.auth.admin.getUserById(target_user_id);
    if (targetUserError || !targetUser?.user?.email) {
      return new Response(
        JSON.stringify({ error: "Target user not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Generate magic link for the target account
    const { data: magicData, error: magicError } = await adminClient.auth.admin.generateLink({
      type: "magiclink",
      email: targetUser.user.email,
    });

    if (magicError || !magicData) {
      console.error("Magic link error:", magicError);
      return new Response(
        JSON.stringify({ error: "Failed to generate session" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Extract the token from properties
    const hashed_token = magicData.properties?.hashed_token;
    const action_link = magicData.properties?.action_link;

    // Use the token to verify OTP and get a session
    const { data: sessionData, error: sessionError } = await adminClient.auth.admin.getUserById(target_user_id);

    // Actually verify the OTP to create a valid session
    // We need to use verifyOtp with the token_hash
    const verifyClient = createClient(supabaseUrl, supabaseAnonKey);
    
    // Extract token_hash from the action_link
    const url = new URL(action_link);
    const tokenHash = url.searchParams.get("token_hash") || url.hash?.split("token=")[1];

    const { data: verifyData, error: verifyError } = await verifyClient.auth.verifyOtp({
      token_hash: hashed_token,
      type: "magiclink",
    });

    if (verifyError || !verifyData?.session) {
      console.error("Verify error:", verifyError);
      return new Response(
        JSON.stringify({ error: "Failed to create session for target account" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        session: {
          access_token: verifyData.session.access_token,
          refresh_token: verifyData.session.refresh_token,
        },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Switch account error:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
