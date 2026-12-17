import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const payload = await req.json();
    const fullName = String(payload?.fullName ?? "").trim();
    const username = String(payload?.username ?? "").trim().toLowerCase();
    const phone = String(payload?.phone ?? "").trim();
    const email = String(payload?.email ?? "").trim().toLowerCase();
    const password = String(payload?.password ?? "");

    if (!fullName || !username || !phone || !email || !password) {
      return jsonResponse({ error: "All fields are required." }, 400);
    }

    if (!/^[a-z0-9_]{3,24}$/.test(username)) {
      return jsonResponse(
        {
          error:
            "Username must be 3-24 characters using letters, numbers, or underscores only.",
        },
        400
      );
    }

    const phoneDigits = phone.replace(/[\s\-()]/g, "");
    if (!/^\+?\d{7,15}$/.test(phoneDigits)) {
      return jsonResponse(
        { error: "Please enter a valid phone number (7-15 digits)." },
        400
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ error: "Please enter a valid email address." }, 400);
    }

    if (password.length < 6) {
      return jsonResponse(
        { error: "Password must be at least 6 characters long." },
        400
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse(
        { error: "Server configuration error." },
        500
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: existingProfile } = await adminClient
      .from("profiles")
      .select("id")
      .eq("username", username)
      .maybeSingle();

    if (existingProfile) {
      return jsonResponse(
        { error: "That username is already taken. Please choose another one." },
        409
      );
    }

    const internalEmail = `${username}@hawaleina.app`;
    const { data: authData, error: authError } =
      await adminClient.auth.admin.createUser({
        email: internalEmail,
        password,
        email_confirm: true,
        user_metadata: { username, full_name: fullName },
        app_metadata: { role: "student" },
      });

    if (authError || !authData.user) {
      const msg = authError?.message?.toLowerCase() ?? "";
      if (msg.includes("already") || msg.includes("exists") || msg.includes("registered")) {
        return jsonResponse(
          { error: "That username is already taken. Please choose another one." },
          409
        );
      }
      return jsonResponse(
        { error: authError?.message || "Could not create user account." },
        400
      );
    }

    const userId = authData.user.id;
    const { data: profileRow, error: profileError } = await adminClient
      .from("profiles")
      .insert({
        id: userId,
        username,
        full_name: fullName,
        phone,
        email,
        role: "student",
      })
      .select("id, username, full_name, phone, email, role, created_at")
      .single();

    if (profileError || !profileRow) {
      await adminClient.auth.admin.deleteUser(userId).catch(() => {});
      const pMsg = profileError?.message?.toLowerCase() ?? "";
      if (pMsg.includes("unique") || pMsg.includes("duplicate")) {
        return jsonResponse(
          { error: "That username is already taken. Please choose another one." },
          409
        );
      }
      return jsonResponse(
        { error: "Failed to save user profile. Please try again." },
        500
      );
    }

    return jsonResponse({
      profile: {
        uid: profileRow.id,
        username: profileRow.username,
        fullName: profileRow.full_name,
        phone: profileRow.phone ?? undefined,
        email: profileRow.email ?? undefined,
        role: profileRow.role === "staff" ? "staff" : "student",
        createdAt: new Date(profileRow.created_at).getTime(),
      },
    });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : "Invalid request." },
      400
    );
  }
});
