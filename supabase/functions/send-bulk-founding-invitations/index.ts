import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SEND-BULK-INVITATIONS] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Get all active founding members without accounts or with inactive accounts
    const { data: foundingMembers, error: queryError } = await supabaseClient
      .from('memberships')
      .select(`
        id,
        user_id,
        stripe_session_id,
        payment_status,
        profiles!memberships_user_id_fkey (
          id,
          email,
          full_name,
          account_status,
          is_founding_member
        )
      `)
      .eq('membership_type', 'founding')
      .eq('payment_status', 'completed');

    if (queryError) throw queryError;

    logStep("Found founding members", { count: foundingMembers?.length || 0 });

    // Filter to only members who need account setup
    const membersNeedingInvite = foundingMembers?.filter(member => {
      const profile = member.profiles as any;
      return profile && (
        !profile.account_status || 
        profile.account_status !== 'active' ||
        !profile.is_founding_member
      );
    }) || [];

    logStep("Members needing invitation", { count: membersNeedingInvite.length });

    const results = {
      total: membersNeedingInvite.length,
      sent: 0,
      failed: 0,
      errors: [] as string[]
    };

    // Send invitations via the single invitation function
    for (const member of membersNeedingInvite) {
      const profile = member.profiles as any;
      
      try {
        const response = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-founding-member-invitation`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`
          },
          body: JSON.stringify({
            email: profile.email,
            full_name: profile.full_name || profile.email,
            test_mode: false
          })
        });

        if (response.ok) {
          results.sent++;
          logStep("Invitation sent", { email: profile.email });
        } else {
          results.failed++;
          const error = await response.text();
          results.errors.push(`${profile.email}: ${error}`);
          logStep("Failed to send invitation", { email: profile.email, error });
        }
      } catch (error) {
        results.failed++;
        const errorMsg = error instanceof Error ? error.message : String(error);
        results.errors.push(`${profile.email}: ${errorMsg}`);
        logStep("Error sending invitation", { email: profile.email, error: errorMsg });
      }
    }

    logStep("Bulk invitation process completed", results);

    return new Response(JSON.stringify({ 
      success: true,
      results
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in send-bulk-founding-invitations", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});