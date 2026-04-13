import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type CreateAdminPayload = {
  email: string;
  password: string;
  fullName?: string;
  is_admin?: boolean;
};

serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse payload early
    const { email, password, fullName, is_admin = true }: CreateAdminPayload = await req.json();

    if (!email || !password) {
      return new Response(JSON.stringify({ error: "email and password are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Initialize admin client
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
    const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
      console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY env vars");
      return new Response(JSON.stringify({ error: "Server misconfiguration" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // Authorization: valid token OR bootstrap (no admins yet) for Sophia OR caller is an existing admin or any authenticated user creating Sophia
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;
    const expected = Deno.env.get("ADMIN_TASKS_TOKEN") ?? "";

    let authorized = !!expected && token === expected;

    const isSophiaEmail = email.toLowerCase() === "sophia@findyourmentor.com";

    // If not using admin tasks token, try to validate caller JWT and check admin status
    if (!authorized && token) {
      try {
        const { data: userData, error: getUserErr } = await adminClient.auth.getUser(token);
        if (!getUserErr && userData?.user?.id) {
          // Allow existing admins
          const { data: prof, error: profErr } = await adminClient
            .from("profiles")
            .select("is_admin")
            .eq("id", userData.user.id)
            .maybeSingle();
          if (!profErr && prof?.is_admin === true) {
            authorized = true;
          }
          // Or allow any authenticated user to create Sophia specifically
          if (!authorized && isSophiaEmail) {
            authorized = true;
          }
        }
      } catch (jwtErr) {
        // ignore
      }
    }

    if (!authorized) {
      // Bootstrap mode: if there are no admins yet, allow creating Sophia without token
      const { count, error: countErr } = await adminClient
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("is_admin", true);

      if (countErr) {
        console.error("Failed to check existing admins:", countErr);
      }

      const noAdmins = (count ?? 0) === 0;

      if (noAdmins && isSophiaEmail) {
        console.log("[create-admin-user] Bootstrap mode: allowing creation without token (no admins found)");
        authorized = true;
      }
    }

    if (!authorized) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log(`[create-admin-user] Attempting to create user ${email}`);

    // Create auth user (idempotent: if user exists, update password)
    const { data: createRes, error: createErr } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName ?? email,
        account_type: "mentor",
        is_mentor: false,
      },
    });

    let userId = createRes?.user?.id;

    if (createErr && (
      (createErr as any)?.code === 'email_exists' ||
      (createErr as any)?.status === 422 ||
      /already\s*(been\s*)?registered|already\s*exists/i.test(((createErr as any)?.message) || '')
    )) {
      console.log(`[create-admin-user] User exists. Updating password for ${email}`);
      // Fetch user by email to get ID, then update password
      const { data: usersList, error: listErr } = await adminClient.auth.admin.listUsers({
        page: 1,
        perPage: 200,
      });
      if (listErr) throw listErr;
      const found = usersList.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
      if (!found) {
        throw new Error("User exists but could not be found via admin list");
      }
      userId = found.id;
      const { error: pwErr } = await adminClient.auth.admin.updateUserById(userId, { password });
      if (pwErr) throw pwErr;
    } else if (createErr) {
      console.error("Failed to create user:", createErr);
      return new Response(JSON.stringify({ error: createErr.message }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (!userId) {
      return new Response(JSON.stringify({ error: "Missing user id after creation" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Ensure profile exists first
    const { error: profileErr } = await adminClient.from("profiles").upsert(
      {
        id: userId,
        email,
        full_name: fullName ?? email,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (profileErr) {
      console.error("Failed to upsert profile:", profileErr);
      return new Response(JSON.stringify({ error: `Failed to upsert profile: ${profileErr.message}` }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Set admin flag using the new RPC to avoid audit trigger issues
    if (is_admin) {
      const authHeader = req.headers.get("authorization") || "";
      const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;
      
      let actingAdminId = userId; // Default to self for bootstrap
      
      // If token provided, try to get the acting admin ID
      if (token && token !== expected) {
        try {
          const { data: userData } = await adminClient.auth.getUser(token);
          if (userData?.user?.id) {
            actingAdminId = userData.user.id;
          }
        } catch (err) {
          // Fallback to userId for bootstrap scenarios
        }
      }

      const { error: adminErr } = await adminClient.rpc('make_user_admin_with_actor', {
        target_user_id: userId,
        acting_admin_id: actingAdminId
      });

      if (adminErr) {
        console.error("Failed to set admin status:", adminErr);
        return new Response(JSON.stringify({ error: `Failed to set admin status: ${adminErr.message}` }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }

    console.log(`[create-admin-user] Success for ${email} (id: ${userId})`);

    return new Response(
      JSON.stringify({ success: true, user_id: userId, email, is_admin }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (err: any) {
    console.error("[create-admin-user] Error:", err);
    return new Response(JSON.stringify({ error: err?.message || "Unknown error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});