import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (step: string, details?: any) => {
  console.log(`[AFFILIATE-LINK-FINDER] ${step}`, details ?? "");
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email } = await req.json();
    if (!email || typeof email !== "string") {
      return new Response(JSON.stringify({ error: "Email is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    log("Looking up profile", { email });

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, email, is_founding_member, is_pap_affiliate, referral_code")
      .eq("email", email.toLowerCase())
      .maybeSingle();

    if (profileError) {
      log("Profile query error", profileError);
      return new Response(JSON.stringify({ error: "Profile lookup failed" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (!profile) {
      return new Response(JSON.stringify({ error: "No account found with this email address. Please sign up first." }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const hasAffiliateAccess = !!(profile.is_pap_affiliate || profile.is_founding_member);
    if (!hasAffiliateAccess) {
      return new Response(JSON.stringify({ error: "This account does not have affiliate access." }), {
        status: 403,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Ensure referral code exists
    let referralCode = profile.referral_code as string | null;
    if (!referralCode || referralCode.trim() === "") {
      const prefix = (profile.email || email).split("@")[0].replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
      const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 4);
      referralCode = `${prefix}${suffix}`;

      const { error: updateErr } = await supabase
        .from("profiles")
        .update({
          referral_code: referralCode,
          is_pap_affiliate: true,
          pap_affiliate_id: profile.email || email,
          pap_refid: profile.email || email,
        })
        .eq("id", profile.id);

      if (updateErr) {
        log("Failed to set referral code", updateErr);
        return new Response(JSON.stringify({ error: "Failed to prepare affiliate profile." }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    } else {
      // Ensure affiliate flags are set if missing
      if (!profile.is_pap_affiliate) {
        await supabase
          .from("profiles")
          .update({
            is_pap_affiliate: true,
            pap_affiliate_id: profile.email || email,
            pap_refid: profile.email || email,
          })
          .eq("id", profile.id);
      }
    }

    const origin = req.headers.get("origin") || Deno.env.get("PUBLIC_SITE_URL") || "https://findyourmentor.com";
    const affiliateLink = `${origin}/?ref=${encodeURIComponent(referralCode!)}`;

    const payload = {
      success: true,
      full_name: profile.full_name,
      referral_code: referralCode,
      affiliate_link: affiliateLink,
      email: profile.email || email,
    };

    log("Prepared affiliate data", { email: payload.email, referral_code: payload.referral_code });

    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (err) {
    log("Unhandled error", err);
    return new Response(JSON.stringify({ error: "Unexpected error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
