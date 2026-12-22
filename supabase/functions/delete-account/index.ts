// Supabase Edge Functions resolve this Deno HTTP import at runtime.
// eslint-disable-next-line import/no-unresolved
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed." });
  }

  const authorization = request.headers.get("Authorization");
  const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!accessToken) {
    return jsonResponse(401, { error: "Authentication is required." });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse(500, { error: "Account deactivation is not configured." });
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: claimData, error: claimsError } = await userClient.auth.getClaims(accessToken);
  const claims = claimData?.claims;
  const authTime = typeof claims?.auth_time === "number" ? claims.auth_time : 0;
  const subject = typeof claims?.sub === "string" ? claims.sub : "";
  const nowSeconds = Date.now() / 1000;
  if (claimsError || !subject || authTime > nowSeconds + 30 || nowSeconds - authTime > 5 * 60) {
    return jsonResponse(401, { error: "Please sign in again before deactivating your account." });
  }

  const { data: verifiedUser, error: userError } = await userClient.auth.getUser(accessToken);
  if (userError || !verifiedUser.user || verifiedUser.user.id !== subject) {
    return jsonResponse(401, { error: "Your session could not be verified." });
  }

  const { data: profile, error: profileReadError } = await adminClient
    .from("profiles")
    .select("id, role, full_name, phone_number, avatar_url")
    .eq("id", subject)
    .maybeSingle();

  if (profileReadError || !profile) {
    return jsonResponse(500, { error: "The account profile could not be verified." });
  }
  if (String(profile.role).toLowerCase() === "admin") {
    return jsonResponse(403, { error: "Administrator accounts must be deactivated by another administrator." });
  }

  const { error: revokeError } = await adminClient.auth.admin.signOut(accessToken, "global");
  if (revokeError) {
    return jsonResponse(503, { error: "Active sessions could not be revoked. Please try again." });
  }

  const { error: profileUpdateError } = await adminClient
    .from("profiles")
    .update({
      full_name: "Deleted account",
      phone_number: null,
      avatar_url: null,
    })
    .eq("id", subject);

  if (profileUpdateError) {
    return jsonResponse(500, { error: "The account profile could not be anonymized." });
  }

  const tombstoneEmail = `deleted+${subject}@accounts.invalid`;
  const { error: authUpdateError } = await adminClient.auth.admin.updateUserById(subject, {
    email: tombstoneEmail,
    email_confirm: true,
    user_metadata: {
      account_deleted: true,
      full_name: null,
      phone_number: null,
      avatar_url: null,
    },
    ban_duration: "876000h",
  });

  if (authUpdateError) {
    await adminClient
      .from("profiles")
      .update({
        full_name: profile.full_name,
        phone_number: profile.phone_number,
        avatar_url: profile.avatar_url,
      })
      .eq("id", subject);
    return jsonResponse(500, { error: "The account could not be disabled. Please contact support." });
  }

  return jsonResponse(200, {
    success: true,
    status: "anonymized",
    message: "Account access disabled; retained records were preserved.",
  });
});
