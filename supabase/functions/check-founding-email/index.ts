import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email } = await req.json();
    
    if (!email) {
      throw new Error("Email is required");
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const normalizedEmail = String(email).trim().toLowerCase();
    console.log(`[CHECK-FOUNDING-EMAIL] normalizedEmail=${normalizedEmail}`);

    // Quick diagnostic count
    const { count: invCount, error: invCountError } = await supabaseClient
      .from('founding_member_invitations')
      .select('id', { count: 'exact', head: true })
      .eq('recipient_email', normalizedEmail);
    console.log(`[CHECK-FOUNDING-EMAIL] invitation_count=${invCount ?? 0} error=${invCountError?.message ?? 'none'}`);

    // Check if email has a founding membership invitation (exact, normalized)
    const { data: invitation, error } = await supabaseClient
      .from('founding_member_invitations')
      .select('id, membership_id, status')
      .eq('recipient_email', normalizedEmail)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    // Also check if user already has an active account
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('id, email, account_status, is_founding_member')
      .eq('email', normalizedEmail)
      .maybeSingle();

    const hasFoundingInvitation = !!invitation;
    const hasActiveAccount = profile?.account_status === 'active';

    return new Response(JSON.stringify({ 
      eligible: hasFoundingInvitation, // allow flow to continue if invited, even with active account
      has_membership: hasFoundingInvitation,
      has_account: hasActiveAccount,
      message: hasFoundingInvitation
        ? (hasActiveAccount
            ? "Invitation found. Existing account detected — continue to set your password."
            : "Email is eligible for founding member setup")
        : "Email not found in founding member records"
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
