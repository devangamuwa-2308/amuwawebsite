/* Amuwa website settings: the only file you normally need to edit */
window.AMUWA_CONFIG = {
  /* Keep false on the live website. true = forms always show "Thank you" even when nothing was saved (testing only). */
  DEMO_MODE: false,
  /* Google Apps Script web app that saves the contact, newsletter and job forms to your Google Sheet */
  SHEET_URL: "https://script.google.com/macros/s/AKfycbzvdXxRwlrZ0P3FCXhq7BLI76ZqJOMMPh1tuX9RFPwTKQSWGomOGr2KeqouLaRhemp8fg/exec",
  /* Supabase: the MAIN record of every website form (contact enquiries, CV applications with the CV file, Business Partner
     enquiries, newsletter). The Google Sheet above keeps receiving a copy as a backup and still sends the emails.
     Paste the Project URL and the publishable key (Supabase > Project Settings > API Keys). Leave both empty to switch Supabase off.
     The publishable key is safe in a browser: the database rules (supabase/setup.sql) let visitors add rows but never read them. */
  SUPABASE_URL: "https://wmearxeriwwhtdgidlnl.supabase.co",
  SUPABASE_KEY: "sb_publishable_DL4aoMKsJZSEULiTbN_rxw_1h6EBtKj",
  /* Google Analytics 4 measurement ID, format G-1234ABCD56 (leave empty until you have one) */
  GA4_ID: "G-01WK5ZCR3L",
  CLARITY_ID: "zlmqxjgx6x",   // Microsoft Clarity (heatmaps and session replays): loads only after the visitor accepts cookies
  GTM_ID: "GTM-TQ2B8VKV",   // Google Tag Manager: loads only after the visitor accepts cookies
  META_PIXEL_ID: "1890116892180532",   // Meta (Facebook and Instagram) Pixel: loads only after the visitor accepts cookies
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

/* CV upload check: the file's first bytes must match its type (a renamed .exe or script is refused).
   PDF starts with "%PDF", old Word (.doc) with D0 CF 11 E0, Word .docx with "PK" (a zip). Used by both CV forms and the Supabase upload. */
window.amuwaCvOk = function (b64, type) {
  var head = String(b64 || "").slice(0, 8);
  if (type === "application/pdf") return head.indexOf("JVBERi") === 0;
  if (type === "application/msword") return head.indexOf("0M8R4KGx") === 0;
  if (type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return head.indexOf("UEsDB") === 0;
  return false;
};

/* Supabase first, Google Sheet second.
   Every form on the site already sends its details to the Google Sheet with fetch(SHEET_URL). This wraps that one call:
   the same details are saved to Supabase (the main record) at the same moment, and the visitor sees "Thank you" when
   EITHER place saved them. So a Sheet problem never loses a lead, and a Supabase problem never loses one either.
   CV files go to the private "cvs" storage bucket; the Sheet still saves its copy in Google Drive and emails the team. */
(function () {
  "use strict";
  var C = window.AMUWA_CONFIG, U = C && String(C.SUPABASE_URL || "").replace(/\/+$/, ""), K = C && C.SUPABASE_KEY, nativeFetch = window.fetch;
  if (!U || !K || !nativeFetch || !window.Promise) return;
  var AUTH = { apikey: K, Authorization: "Bearer " + K };   /* a publishable key may be sent in both headers when they are the same */
  var CV_EXT = { "application/pdf": "pdf", "application/msword": "doc", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx" };

  function t(v, n) { if (v == null) return null; v = String(v).trim(); return v ? v.slice(0, n || 500) : null; }
  function headers(extra) { var h = {}, k; for (k in AUTH) h[k] = AUTH[k]; for (k in extra) h[k] = extra[k]; return h; }
  function within(p, ms) { return Promise.race([p, new Promise(function (res) { setTimeout(function () { res(false); }, ms); })]); }
  /* fields the table has its own column for; anything else the form sends goes into "extra" */
  function split(d, known) {
    var extra = {};
    Object.keys(d).forEach(function (k) { if (!known[k] && k !== "form" && k !== "website_hp" && k !== "cv_data" && d[k] !== "" && d[k] != null) extra[k] = t(d[k], 1000); });
    return extra;
  }
  function insert(table, row) {
    return nativeFetch(U + "/rest/v1/" + table, { method: "POST", keepalive: true,
      headers: headers({ "Content-Type": "application/json", Prefer: "return=minimal" }), body: JSON.stringify(row) })
      .then(function (r) { return r.ok || r.status === 409; })          /* 409 = the same submission was already saved (double tap or retry) */
      .catch(function () { return false; });
  }
  function upload(path, b64, type) {
    var bin, bytes, i;
    try { bin = atob(b64); bytes = new Uint8Array(bin.length); for (i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); } catch (e) { return Promise.resolve(false); }
    return nativeFetch(U + "/storage/v1/object/cvs/" + path, { method: "POST",
      headers: headers({ "Content-Type": type, "x-upsert": "false", "cache-control": "3600" }), body: new Blob([bytes], { type: type }) })
      .then(function (r) {
        if (r.ok || r.status === 409) return true;
        return r.text().then(function (x) { return /duplicate|already exists/i.test(x); }, function () { return false; });   /* the same CV sent again */
      })
      .catch(function () { return false; });
  }
  function slug(v) { return String(v || "applicant").normalize("NFKD").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 40) || "applicant"; }

  /* returns a promise: true when Supabase saved it, false when it did not; null when Supabase does not keep this form */
  function save(d) {
    var f = String(d.form || ""), id = t(d.submission_id, 60);
    if (f === "Contact Enquiries" || f === "Website Leads") {
      var kc = { name: 1, phone: 1, country: 1, email: 1, business: 1, city: 1, service: 1, message: 1, page: 1, submitted_at: 1, consent: 1, submission_id: 1 };
      return within(insert("contact_enquiries", { form: f, name: t(d.name, 200), phone: t(d.phone, 40), country: t(d.country, 100), email: t(d.email, 200),
        business: t(d.business, 300), city: t(d.city, 120), service: t(d.service, 300), message: t(d.message, 5000), page: t(d.page, 120),
        submitted_at_ist: t(d.submitted_at, 60), consent: t(d.consent, 300), extra: split(d, kc), submission_id: id }), 15000);
    }
    if (f === "Business Partners") {
      var kb = { name: 1, phone: 1, email: 1, whatsapp: 1, location: 1, partnership: 1, contact_pref: 1, country: 1, service: 1, source: 1, page: 1, submitted_at: 1, consent: 1, submission_id: 1 };
      return within(insert("business_partners", { name: t(d.name, 200), phone: t(d.phone, 40), email: t(d.email, 200), whatsapp: t(d.whatsapp, 60),
        location: t(d.location, 200), partnership: t(d.partnership, 200), contact_pref: t(d.contact_pref, 60), country: t(d.country, 100),
        service: t(d.service, 300), source: t(d.source, 120), page: t(d.page, 120), submitted_at_ist: t(d.submitted_at, 60), consent: t(d.consent, 300),
        extra: split(d, kb), submission_id: id }), 15000);
    }
    if (f === "Newsletter") {
      var em = t(d.email, 200); if (!em) return null;
      return within(insert("newsletter_subscribers", { email: em.toLowerCase(), page: t(d.page, 120), consent: t(d.consent, 300), topic: t(d.requested, 120) }), 15000);
    }
    if (f === "Careers") {
      var type = String(d.cv_type || ""), ext = CV_EXT[type], now = new Date();
      var path = ext && d.cv_data && window.amuwaCvOk(d.cv_data, type) ? "web/" + now.getFullYear() + "/" + ("0" + (now.getMonth() + 1)).slice(-2) + "/" + (id || Date.now().toString(36)) + "-" + slug(d.name) + "." + ext : null;
      var ka = { name: 1, email: 1, phone: 1, applying_as: 1, role: 1, college: 1, message: 1, cv_name: 1, cv_type: 1, page: 1, submission_id: 1 };
      return within((path ? upload(path, String(d.cv_data), type) : Promise.resolve(false)).then(function (cvSaved) {
        var row = { name: t(d.name, 200), email: t(d.email, 200), phone: t(d.phone, 40), applying_as: t(d.applying_as, 120), role: t(d.role, 200),
          college: t(d.college, 300), message: t(d.message, 5000), cv_path: cvSaved ? path : null, cv_name: t(d.cv_name, 200), cv_type: t(type, 120),
          page: t(d.page, 120), extra: split(d, ka), submission_id: id };
        if (!cvSaved) row.extra.cv_upload = "failed: the CV is in the Google Sheet copy (Drive) if the Sheet saved it";
        /* the application only counts as saved in Supabase when the CV file is there too */
        return insert("job_applications", row).then(function (ok) { return ok && cvSaved; });
      }), 45000);
    }
    return null;   /* "Demo booked" updates and anything else stay in the Sheet only */
  }

  window.fetch = function (url, opts) {
    var d = null;
    try { if (url === C.SHEET_URL && opts && opts.method === "POST" && typeof opts.body === "string") d = JSON.parse(opts.body); } catch (e) { d = null; }
    var job = d && !d.website_hp ? save(d) : null;
    if (!job) return nativeFetch.apply(this, arguments);
    var sheet = nativeFetch.apply(this, arguments).then(function (r) {
      return r.clone().json().then(function (j) { return { r: r, j: j }; }, function () { return { r: r, j: null }; });
    }, function (err) { return { err: err }; });
    return Promise.all([job, sheet]).then(function (res) {
      var sb = res[0] === true, sh = res[1];
      window.amuwaLastSave = { supabase: sb, sheet: !!(sh.j && sh.j.ok), form: d.form };
      if (sh.j && sh.j.ok) return sh.r;                                   /* Sheet reply keeps its row number and "already subscribed" */
      if (sb) return new Response(JSON.stringify({ ok: true, saved: "supabase" }), { status: 200, headers: { "Content-Type": "application/json" } });
      if (sh.err) throw sh.err;                                           /* neither place saved it: the form shows its usual message */
      return sh.r;
    });
  };
})();
