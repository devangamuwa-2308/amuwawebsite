/* Amuwa website settings: the only file you normally need to edit */
window.AMUWA_CONFIG = {
  /* Keep false on the live website. true = forms always show "Thank you" even when nothing was saved (testing only). */
  DEMO_MODE: false,
  /* Google Apps Script web app that saves the contact, newsletter and job forms to your Google Sheet */
  SHEET_URL: "https://script.google.com/macros/s/AKfycbzysCmKhH5483NYPk4xMaqCi--otufY_JvMCGazabNO6JkgbIbbgm2LQuNvB26DonPAIg/exec",
  /* Supabase: every contact, audit, chat and newsletter submission is also saved to your Supabase tables (leave both empty to switch off).
     Only the publishable key goes here. It is safe in a browser because Row Level Security lets visitors add rows but never read them. */
  /* Supabase is OFF for now. To switch it on later, set the two values below (project URL and publishable key). */
  SUPABASE_URL: "",
  SUPABASE_KEY: "",
  /* Google Analytics 4 measurement ID, format G-1234ABCD56 (leave empty until you have one) */
  GA4_ID: "G-01WK5ZCR3L",
  CLARITY_ID: "zlmqxjgx6x",   // Microsoft Clarity (heatmaps and session replays): loads only after the visitor accepts cookies
  GTM_ID: "GTM-TQ2B8VKV",   // Google Tag Manager: loads only after the visitor accepts cookies
  /* Calendly booking page that opens in a new tab after the contact form is sent (leave empty to switch off) */
  CALENDLY_URL: "https://calendly.com/ceo-amuwa/30min",
  /* Live AI chat backend (your Cloudflare Worker address, e.g. https://amuwa-chat.YOURNAME.workers.dev). Leave empty to use only the built-in bot.
     The AI key is NOT here: it is stored as a secret inside the Worker. */
  AI_URL: "https://amuwa-chat.devang-amuwa.workers.dev",
  SITE_URL: "https://amuwa.com",
  EMAIL: "ceo@amuwa.com",
  PHONE: "+91 99307 60924",
  WHATSAPP: "917039085118"
};

/* Supabase copy of each form submission. The Google Sheet stays the main record: this runs beside it, never blocks it,
   and any Supabase error is ignored so a visitor can never see a failure because of it. */
(function () {
  "use strict";
  var C = window.AMUWA_CONFIG, U = C && C.SUPABASE_URL, K = C && C.SUPABASE_KEY, nativeFetch = window.fetch;
  if (!U || !K || !nativeFetch) return;
  function send(table, row, dedupe) {
    try {
      nativeFetch(U.replace(/\/+$/, "") + "/rest/v1/" + table + (dedupe ? "?on_conflict=submission_id" : ""), {
        method: "POST", keepalive: true,
        headers: { apikey: K, Authorization: "Bearer " + K, "Content-Type": "application/json", Prefer: "return=minimal" + (dedupe ? ",resolution=ignore-duplicates" : "") },
        body: JSON.stringify(row)
      }).catch(function () {});
    } catch (e) {}
  }
  function t(v, n) { return v == null ? null : String(v).trim().slice(0, n || 500) || null; }
  function mirror(d) {
    if (!d || d.website_hp) return;
    var f = String(d.form || "");
    if (f === "Newsletter") { var em = t(d.email, 200); if (em) send("newsletter_subscribers", { email: em.toLowerCase(), source: t(d.page, 100) }); return; }
    if (f && f !== "Contact Enquiries" && f !== "Website Leads") return;   /* CV uploads and demo-booked updates stay in the Sheet only */
    send("leads", { name: t(d.name, 200), phone: t(d.phone, 40), email: t(d.email, 200), message: t(d.message, 4000), service: t(d.service, 200),
      business: t(d.business, 200), country: t(d.country, 100), form: f || "Website Leads", page: t(d.page, 100), source: t(d.page, 100), submission_id: t(d.submission_id, 60) }, !!d.submission_id);
  }
  window.fetch = function (url, opts) {
    var p = nativeFetch.apply(this, arguments);
    try { if (url === C.SHEET_URL && opts && opts.method === "POST" && typeof opts.body === "string") mirror(JSON.parse(opts.body)); } catch (e) {}
    return p;
  };
})();
