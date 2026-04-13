import "https://deno.land/std@0.224.0/dotenv/load.ts";
import { assertEquals, assert } from "https://deno.land/std@0.224.0/assert/mod.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || Deno.env.get("VITE_SUPABASE_URL") || "";
const SUPABASE_ANON_KEY =
  Deno.env.get("SUPABASE_ANON_KEY") ||
  Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ||
  Deno.env.get("VITE_SUPABASE_ANON_KEY") ||
  Deno.env.get("VITE_SUPABASE_PUBLISHABLE_KEY") ||
  "";
const ADMIN_TASKS_TOKEN = Deno.env.get("ADMIN_TASKS_TOKEN") || "";

Deno.test({
  name: "admin-delete-user fully deletes auth user so the email can re-register",
  ignore: !Deno.env.get("ADMIN_TASKS_TOKEN"),
  fn: async () => {
  assert(SUPABASE_URL, "SUPABASE_URL must be set");
  assert(SUPABASE_ANON_KEY, "SUPABASE_ANON_KEY must be set");
  assert(ADMIN_TASKS_TOKEN, "ADMIN_TASKS_TOKEN must be set");

  const email = `delete-test+${crypto.randomUUID()}@example.com`;
  const password = "password123";

  // 1) Sign up (creates auth user; profile may be created by trigger)
  const signUpRes = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });
  const signUpBodyText = await signUpRes.text();
  assertEquals(signUpRes.status, 200, `signup failed: ${signUpBodyText}`);
  const signUpJson = JSON.parse(signUpBodyText);
  const userId = signUpJson?.user?.id;
  assert(userId, "signup response should include user.id");

  // 2) Delete via edge function using ADMIN_TASKS_TOKEN
  const delRes = await fetch(`${SUPABASE_URL}/functions/v1/admin-delete-user`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      "x-admin-tasks-token": ADMIN_TASKS_TOKEN,
    },
    body: JSON.stringify({ userId }),
  });
  const delBodyText = await delRes.text();
  assertEquals(delRes.status, 200, `delete failed: ${delBodyText}`);
  const delJson = JSON.parse(delBodyText);
  assertEquals(delJson.success, true, `delete returned failure: ${delBodyText}`);

  // 3) Re-register with the SAME email should succeed
  const signUpAgainRes = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });
  const signUpAgainBodyText = await signUpAgainRes.text();
  assertEquals(signUpAgainRes.status, 200, `re-signup failed: ${signUpAgainBodyText}`);
  },
});
