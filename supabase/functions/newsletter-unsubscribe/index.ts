// Amuwa newsletter: unsubscribe.
// Deploy: Supabase dashboard -> Edge Functions -> Deploy a new function -> name "newsletter-unsubscribe" -> paste this file.
// Turn "Verify JWT" OFF for this one (people who click Unsubscribe in an email are not signed in).
// It only accepts POST with the subscriber's private token, so link scanners that open (GET) links
// in emails can never unsubscribe anyone. The "Unsubscribe" link in the email opens
// amuwa.com/newsletter.html?unsubscribe=<token>, which asks the reader to confirm and then calls this.
// Email apps' one-click unsubscribe (List-Unsubscribe-Post) also POSTs here.

/* eslint-disable @typescript-eslint/no-explicit-any */
const env = (k: string, d = "") => ((globalThis as any).Deno?.env.get(k) ?? (globalThis as any).process?.env?.[k] ?? d) as string;

export async function handler(req: Request): Promise<Response> {
  const allow = env("ALLOWED_ORIGINS", "https://amuwa.com,https://www.amuwa.com").split(",").map((s) => s.trim()).filter(Boolean);
  const o = req.headers.get("origin") || "";
  const h = { "access-control-allow-origin": allow.includes(o) ? o : allow[0], "access-control-allow-headers": "content-type, apikey, authorization, x-client-info", "access-control-allow-methods": "POST, OPTIONS", vary: "origin", "content-type": "application/json" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: h });
  if (req.method !== "POST") return reply(405, { error: "Use POST." });
  let t = new URL(req.url).searchParams.get("t") || "";
  if (!t) t = String((await req.json().catch(() => ({})))?.t || "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t)) return reply(400, { error: "This unsubscribe link is not valid." });
  const r = await fetch(env("SUPABASE_URL") + "/rest/v1/newsletter_subscribers?unsub_token=eq." + t + "&unsubscribed_at=is.null", {
    method: "PATCH", body: JSON.stringify({ unsubscribed_at: new Date().toISOString() }),
    headers: { apikey: env("SUPABASE_SERVICE_ROLE_KEY"), authorization: "Bearer " + env("SUPABASE_SERVICE_ROLE_KEY"), "content-type": "application/json", prefer: "return=minimal" },
  });
  if (!r.ok) { console.error("unsubscribe failed", r.status); return reply(500, { error: "Could not unsubscribe right now. Please try again." }); }
  return reply(200, { ok: true });   // same answer whether or not the token matched: tokens can't be tested
}
if ((globalThis as any).Deno?.serve) (globalThis as any).Deno.serve(handler);
