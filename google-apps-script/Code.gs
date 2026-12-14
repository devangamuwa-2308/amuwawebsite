/**
 * Amuwa Corporation: website forms -> Google Sheet + emails (v14: health check shows details only with a private code. v13: CV files must really be PDF/Word, error log keeps no CV file or keys. v12: Business Partner applicants get their own confirmation email. v11: Business Partner enquiries get their own "Business Partners" tab. v10: a hidden BCC copy of every lead alert goes to TEAM_BCC; the To address never sees it)
 * ----------------------------------------------------------
 * What this does
 *  1. Saves every website form to your Google Sheet (one tab per form).
 *  2. Emails your team an alert for each new lead.
 *  3. Emails the customer a thank-you confirmation straight away (if they gave an email).
 *  4. Emails the customer a friendly reminder after a few days if the lead is still "New".
 *
 * Setup (full guide in GOOGLE-SHEETS-SETUP.md)
 *  - Paste this file into Extensions > Apps Script of your sheet.
 *  - Edit the CONFIG block below.
 *  - Run setupTrigger once (turns on the daily reminder check).
 *  - Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 *  - Paste the Web app URL into assets/js/config.js (SHEET_URL).
 */

var CONFIG = {
  SHEET_ID: "",                        // leave blank when the script is created from inside the sheet
  TEAM_EMAIL: "ceo@amuwa.com",         // who gets new-lead alerts, shown in the To line ("" to switch off)
  TEAM_BCC: "devang.amuwa@gmail.com",  // also gets every alert, hidden (blind copy): the To address never sees it
  CAREERS_EMAIL: "ceo@amuwa.com",      // who gets job applications (the CV is attached to the email)
  CAREERS_CC: "",                      // copy of every job application, e.g. "info@amuwa.com" ("" for no copy)
  BRAND: "Amuwa Corporation",
  REPLY_TO: "ceo@amuwa.com",           // customer replies go here
  PHONE: "+91 99307 60924",
  WHATSAPP: "https://wa.me/919930760924",
  WEBSITE: "https://amuwa.com",

  SEND_CONFIRMATION: true,             // thank-you email right after the form is submitted
  SEND_REMINDER: true,                 // reminder email if the lead is still "New"
  REMINDER_AFTER_DAYS: 2,              // how many days to wait before the reminder
  REMINDER_HOUR: 10                    // daily check runs around this hour (script time zone)
};

var LABELS = {
  name: "Name", phone: "Phone", country: "Country", email: "Email", business: "Business", city: "City",
  service: "Interested in", message: "Message", page: "Page", submitted_at: "Submitted at (IST)", consent: "Consent",
  // Business Partner form (own tab: "Business Partners")
  partnership: "Partnership type", whatsapp: "WhatsApp", location: "Location", contact_pref: "Preferred contact", source: "Enquiry source"
};
var STATUS_COL = "Status";
var NEWSLETTER_TAB = "Newsletter Subscribers";
var PARTNER_TAB = "Business Partners";       // "Join Us as a Business Partner" form
var CAREERS_TAB = "Job Applications";          // CVs from the "Join our team" form
var CV_FOLDER = "Amuwa Website CVs";           // Google Drive folder the CV files are saved in (created automatically)
var CV_TYPES = { "application/pdf": "pdf", "application/msword": "doc", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx" };
var CV_MAX_BYTES = 5 * 1024 * 1024;
var ALLOWED_TABS = { "Website Leads": 1, "Contact Enquiries": 1, "Newsletter": 1, "Careers": 1, "Demo booked": 1, "Business Partners": 1 };   // forms the website may write to
var EXTRA_COLS = [STATUS_COL, "Confirmation sent", "Reminder sent"];
var STATUSES = ["New", "Contacted", "Converted", "Not interested"];

/* ===================================================================== */
/* 1. Receive a form submission                                           */
/* ===================================================================== */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(15000); } catch (x) { return json_({ ok: false, error: "busy" }); }
  try {
    var p = readParams_(e);
    if (p.website_hp) return json_({ ok: true, ignored: true });          // honeypot: quietly ignore bots
    delete p.website_hp;
    // flood guard: more than 120 submissions in one hour means a bot, so stop saving and sending emails until the hour is over
    var rc = CacheService.getScriptCache(), rn = Number(rc.get("flood_h") || 0) + 1; rc.put("flood_h", String(rn), 3600);
    if (rn > 120) return json_({ ok: false, error: "busy" });
    var sid = String(p.submission_id || "").slice(0, 40); delete p.submission_id;
    var cache = CacheService.getScriptCache();
    if (sid && cache.get("sub_" + sid)) return json_({ ok: true, duplicate: true });
    var tab = ALLOWED_TABS[String(p.form || "")] ? String(p.form) : "Website Leads";   // only known tabs
    if (tab === "Newsletter") return subscribe_(p, sid, cache);
    if (tab === "Careers") return apply_(p, sid, cache);
    if (tab === "Demo booked") return demoBooked_(p);

    var bad = validateLead_(p);
    if (bad.length) return json_({ ok: false, error: "validation", fields: bad });
    // same person sending the same enquiry again within 10 minutes (double click, back button, new tab)
    var fp = "fp_" + String(p.phone || "").replace(/\D/g, "").slice(-12) + "_" + hash_(String(p.message || "") + "|" + String(p.service || ""));
    if (cache.get(fp)) return json_({ ok: true, duplicate: true });

    var ss = book_();
    var sh = ss.getSheetByName(tab) || ss.insertSheet(tab);
    var keys = Object.keys(p).filter(function (k) { return k !== "form" && LABELS[k]; });
    var headers = ensureHeaders_(sh, keys);
    var byLabel = {};
    keys.forEach(function (k) { byLabel[LABELS[k] || k] = clean_(k, p[k]); });
    byLabel[STATUS_COL] = "New";
    var row = headers.map(function (h) { return h === "Received at" ? new Date() : (byLabel[h] || ""); });
    sh.appendRow(row);
    var rowIndex = sh.getLastRow();
    if (sid) cache.put("sub_" + sid, "1", 21600);
    cache.put(fp, "1", 600);

    try { if (CONFIG.TEAM_EMAIL) notifyTeam_(tab, keys, p, ss); } catch (mailErr) { logError_(mailErr, e); }
    try {
      if (CONFIG.SEND_CONFIRMATION && isEmail_(p.email)) {
        if (tab === PARTNER_TAB) sendCustomerEmail_(p.email, "We've received your Business Partner enquiry", partnerConfirmationHtml_(p));
        else sendCustomerEmail_(p.email, "Thanks for contacting " + CONFIG.BRAND, confirmationHtml_(p));
        setCell_(sh, rowIndex, headers, "Confirmation sent", new Date());
      }
    } catch (mailErr2) { logError_(mailErr2, e); }        // the lead is saved even if an email fails
    return json_({ ok: true, row: rowIndex, tab: tab });
  } catch (err) {
    logError_(err, e);
    return json_({ ok: false, error: "server" });
  } finally {
    lock.releaseLock();
  }
}

/* Newsletter: one row per email address in the "Newsletter Subscribers" tab */
function subscribe_(p, sid, cache) {
  var email = String(p.email || "").trim().toLowerCase();
  if (!isEmail_(email) || email.length > 254) return json_({ ok: false, error: "validation", fields: ["email"] });
  var ss = book_();
  var sh = ss.getSheetByName(NEWSLETTER_TAB) || ss.insertSheet(NEWSLETTER_TAB);
  if (sh.getLastRow() === 0) { sh.appendRow(["Email", "Status", "Source page", "Consent", "Subscribed at", "Requested"]); sh.setFrozenRows(1); }
  var last = sh.getLastRow();
  if (last > 1) {
    var emails = sh.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < emails.length; i++) if (String(emails[i][0]).toLowerCase() === email) {
      var req = clean_("requested", p.requested || "");
      if (req) { var cell = sh.getRange(i + 2, 6); var had = String(cell.getValue() || ""); if (had.indexOf(req) < 0) cell.setValue(had ? had + "; " + req : req); }
      if (sid) cache.put("sub_" + sid, "1", 21600);
      return json_({ ok: true, already: true });
    }
  }
  sh.appendRow([email, "Subscribed", clean_("page", p.page), clean_("consent", p.consent || "Newsletter form"), new Date(), clean_("requested", p.requested || "")]);
  if (sid) cache.put("sub_" + sid, "1", 21600);
  return json_({ ok: true, subscribed: true, row: sh.getLastRow() });
}

/* Careers: CV saved to Google Drive, one row per application in the "Job Applications" tab */
function apply_(p, sid, cache) {
  var f = [], name = String(p.name || "").trim(), email = String(p.email || "").trim().toLowerCase(), digits = String(p.phone || "").replace(/\D/g, "");
  if (!name || name.length > 120) f.push("name");
  if (!isEmail_(email)) f.push("email");
  if (digits.length < 7 || digits.length > 15) f.push("phone");
  var type = String(p.cv_type || ""), ext = CV_TYPES[type], bytes = null;
  if (!ext || !p.cv_data) f.push("cv");
  else { try { bytes = Utilities.base64Decode(String(p.cv_data)); } catch (x) { f.push("cv"); } }
  if (bytes && bytes.length > CV_MAX_BYTES) f.push("cv_size");
  if (bytes && !cvLooksReal_(bytes, type)) f.push("cv");   // the file's first bytes must match its type (a renamed .exe or script is refused)
  if (f.length) return json_({ ok: false, error: "validation", fields: f });

  var safe = name.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "_").slice(0, 60) || "Applicant";
  var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd_HHmm");
  var blob = Utilities.newBlob(bytes, type, "CV_" + safe + "_" + stamp + "." + ext), cvUrl = "";
  try {                                 // save a copy in Google Drive (needs Drive permission, see the setup steps)
    var it = DriveApp.getFoldersByName(CV_FOLDER), folder = it.hasNext() ? it.next() : DriveApp.createFolder(CV_FOLDER);
    cvUrl = folder.createFile(blob).getUrl();
  } catch (driveErr) { logError_(driveErr, null); cvUrl = "Not saved to Drive: CV attached to the email"; }

  var ss = book_(), sh = ss.getSheetByName(CAREERS_TAB) || ss.insertSheet(CAREERS_TAB);
  var head = ["Received at", "Name", "Email", "Phone", "Applying as", "Role", "College / Company", "Message", "CV", "Page", "Status"];
  if (sh.getLastRow() === 0) {
    sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1, 1, 1, head.length).setFontWeight("bold");
    sh.getRange(2, head.length, 999, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(["New", "Shortlisted", "Interview", "Hired", "Not selected"], true).build());
  }
  sh.appendRow([new Date(), clean_("name", name), email, clean_("phone", p.phone), clean_("as", p.applying_as), clean_("role", p.role),
                clean_("college", p.college), clean_("message", p.message), cvUrl, clean_("page", p.page), "New"]);
  if (sid) cache.put("sub_" + sid, "1", 21600);
  try {
    var to = CONFIG.CAREERS_EMAIL || CONFIG.TEAM_EMAIL;
    if (to) MailApp.sendEmail({ to: to, cc: CONFIG.CAREERS_CC || "", replyTo: email, name: CONFIG.BRAND + " website",
      subject: "New job application: " + name + (p.applying_as ? " (" + p.applying_as + ")" : ""),
      attachments: [blob],
      htmlBody: shell_("<h2 style='margin:0 0 10px'>New job application</h2><p><b>" + esc_(name) + "</b> &middot; " + esc_(p.applying_as || "") + (p.role ? " &middot; " + esc_(p.role) : "") +
        "<br>" + esc_(email) + " &middot; " + esc_(p.phone || "") + (p.college ? "<br>" + esc_(p.college) : "") + "</p>" + (p.message ? "<p>" + esc_(p.message) + "</p>" : "") +
        "<p>The CV is attached to this email. Reply to this email to answer the applicant directly.</p>" + (/^https?:/.test(cvUrl) ? button_(cvUrl, "Open the CV in Google Drive") : "")) });
    if (CONFIG.SEND_CONFIRMATION) sendCustomerEmail_(email, "We received your application",
      shell_("<p>Hi " + esc_(firstName_(name)) + ",</p><p>Thank you for applying to " + esc_(CONFIG.BRAND) + ". We've received your CV and our team will review it. If your profile matches a role, we'll contact you.</p><p>All the best,<br>Team " + esc_(CONFIG.BRAND) + "</p>"));
  } catch (mailErr) { logError_(mailErr, null); }
  return json_({ ok: true, row: sh.getLastRow(), tab: CAREERS_TAB });
}

/* PDF starts with "%PDF", old Word (.doc) with D0 CF 11 E0, Word .docx with "PK" (a zip) */
function cvLooksReal_(b, type) {
  var x = function (i) { return b[i] & 255; };
  if (b.length < 4) return false;
  if (type === "application/pdf") return x(0) === 0x25 && x(1) === 0x50 && x(2) === 0x44 && x(3) === 0x46;
  if (type === "application/msword") return x(0) === 0xD0 && x(1) === 0xCF && x(2) === 0x11 && x(3) === 0xE0;
  return x(0) === 0x50 && x(1) === 0x4B && x(2) === 0x03 && x(3) === 0x04;
}

function validateLead_(p) {
  var f = [];
  var name = String(p.name || "").trim(), business = String(p.business || "").trim(), digits = String(p.phone || "").replace(/\D/g, "");
  if (!name || name.length > 120) f.push("name");
  if (digits.length < 7 || digits.length > 15) f.push("phone");
  if (business.length > 160) f.push("business");   // optional: the website form no longer asks for it
  if (p.email && !isEmail_(p.email)) f.push("email");
  if (String(p.message || "").length > 3000) f.push("message");
  return f;
}
function hash_(s) {
  var d = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, s);
  return d.map(function (b) { return ((b & 255) + 256).toString(16).slice(1); }).join("").slice(0, 16);
}

/* Health check. Public: only "ok". Full details (emails, tabs, quota) only with your private code:
   add the Script property HEALTH_CHECK_KEY (any long random text), then open  .../exec?check=YOUR_CODE  */
function doGet(e) {
  var given = String(e && e.parameter && e.parameter.check || "");
  var key = String(PropertiesService.getScriptProperties().getProperty("HEALTH_CHECK_KEY") || "");
  if (!key || given.length < 16 || given !== key) return json_({ ok: true });
  var out = { ok: true, version: "v14", alertsTo: CONFIG.TEAM_EMAIL, alertsBcc: CONFIG.TEAM_BCC, careersTo: CONFIG.CAREERS_EMAIL };
  try { var ss = book_(); out.sheet = ss.getName(); out.tabs = ss.getSheets().map(function (s) { return s.getName(); }); }
  catch (err) { out.ok = false; out.sheetError = String(err && err.message || err); }
  try { out.emailsLeftToday = MailApp.getRemainingDailyQuota(); } catch (err) { out.emailError = String(err); }
  out.reminderTrigger = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === "sendReminders"; });
  out.timeZone = Session.getScriptTimeZone();
  return json_(out);
}

function readParams_(e) {
  var p = {};
  if (e && e.postData && e.postData.contents) {
    try { var j = JSON.parse(e.postData.contents); if (j && typeof j === "object") p = j; } catch (x) {}
  }
  if (e && e.parameter) Object.keys(e.parameter).forEach(function (k) { if (p[k] == null) p[k] = e.parameter[k]; });
  Object.keys(p).forEach(function (k) { p[k] = p[k] == null ? "" : String(p[k]); });
  return p;
}

function logError_(err, e) {
  try {
    var ss = book_(); var sh = ss.getSheetByName("Form Errors") || ss.insertSheet("Form Errors");
    if (sh.getLastRow() === 0) sh.appendRow(["Time", "Error", "Data received"]);
    sh.appendRow([new Date(), String(err && err.stack || err), safeLog_(e)]);
    if (CONFIG.TEAM_EMAIL) MailApp.sendEmail(CONFIG.TEAM_EMAIL, "Website form error", String(err && err.stack || err));
  } catch (x) {}
}

/* What the error log keeps of a submission: the fields, never the CV file or a key/token/password */
function safeLog_(e) {
  try {
    var raw = e && e.postData ? String(e.postData.contents) : JSON.stringify((e && e.parameter) || {}), o = JSON.parse(raw);
    Object.keys(o).forEach(function (k) {
      if (k === "cv_data") o[k] = "[CV file removed from the log]";
      else if (/key|token|secret|password|authorization/i.test(k)) o[k] = "[removed]";
      else o[k] = String(o[k]).slice(0, 300);
    });
    return JSON.stringify(o).slice(0, 2000);
  } catch (x) { return "[could not read the submission]"; }
}

/* ===================================================================== */
/* 2. Daily reminder check (runs from the trigger made by setupTrigger)   */
/* ===================================================================== */
function sendReminders() {
  if (!CONFIG.SEND_REMINDER) return;
  var ss = book_();
  var waitMs = CONFIG.REMINDER_AFTER_DAYS * 24 * 60 * 60 * 1000;
  var now = Date.now();
  var sent = 0;

  ss.getSheets().forEach(function (sh) {
    if (sh.getLastRow() < 2 || sh.getName() === PARTNER_TAB) return;      // partner applicants don't get the customer reminder
    var data = sh.getDataRange().getValues();
    var headers = data[0];
    var c = function (name) { return headers.indexOf(name); };
    if (c("Received at") < 0 || c(STATUS_COL) < 0 || c("Email") < 0 || c("Reminder sent") < 0) return;

    for (var r = 1; r < data.length; r++) {
      var row = data[r];
      var received = row[c("Received at")];
      var status = String(row[c(STATUS_COL)] || "").trim();
      var email = String(row[c("Email")] || "").trim();
      var already = row[c("Reminder sent")];
      if (status !== "New" || already || !isEmail_(email)) continue;
      if (!(received instanceof Date) || now - received.getTime() < waitMs) continue;
      if (MailApp.getRemainingDailyQuota() < 2) return;

      var name = c("Name") >= 0 ? row[c("Name")] : "";
      var service = c("Interested in") >= 0 ? row[c("Interested in")] : "";
      sendCustomerEmail_(email, "Still looking to grow your business, " + firstName_(name) + "?", reminderHtml_(name, service));
      sh.getRange(r + 1, c("Reminder sent") + 1).setValue(new Date());
      sent++;
    }
  });
  Logger.log("Reminders sent: " + sent);
}

/* Run this ONCE from the editor: creates the daily reminder trigger. */
function setupTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "sendReminders") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("sendReminders").timeBased().everyDays(1).atHour(CONFIG.REMINDER_HOUR).create();
  Logger.log("Daily reminder check is on.");
}

/* ===================================================================== */
/* Emails                                                                 */
/* ===================================================================== */
function sendCustomerEmail_(to, subject, html) {
  MailApp.sendEmail({
    to: to, subject: subject, htmlBody: html, name: CONFIG.BRAND, replyTo: CONFIG.REPLY_TO,
    body: html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  });
}

function notifyTeam_(tab, keys, p, ss) {
  var lines = keys.map(function (k) { return (LABELS[k] || k) + ": " + p[k]; });
  MailApp.sendEmail({
    to: CONFIG.TEAM_EMAIL,
    bcc: CONFIG.TEAM_BCC || "",
    subject: tab === PARTNER_TAB ? "New Business Partner enquiry: " + (p.partnership || "Partner") + (p.name ? " - " + p.name : "")
                                 : "New website lead: " + tab + (p.name ? " - " + p.name : ""),
    body: lines.join("\n") + "\n\nOpen the sheet: " + ss.getUrl() +
          "\n\nTip: change the Status column from New to Contacted once you call, so no reminder goes out."
  });
}

function shell_(inner) {
  return '<div style="font-family:Arial,Helvetica,sans-serif;background:#F5F6FA;padding:24px">' +
    '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #E3E6EF">' +
    '<div style="background:#3B3F9E;color:#ffffff;padding:18px 24px;font-size:18px;font-weight:bold">' + CONFIG.BRAND + '</div>' +
    '<div style="padding:24px;color:#1E2152;font-size:15px;line-height:1.6">' + inner + '</div>' +
    '<div style="padding:16px 24px;background:#F5F6FA;color:#5F6580;font-size:12px">We help the world to find you.<br>' +
    CONFIG.PHONE + ' &middot; ' + CONFIG.REPLY_TO + '</div></div></div>';
}
function button_(href, text) {
  return '<a href="' + href + '" style="display:inline-block;background:#3B3F9E;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:bold;margin:6px 6px 0 0">' + text + '</a>';
}
function confirmationHtml_(p) {
  var svc = p.service ? " about <b>" + esc_(p.service) + "</b>" : "";
  return shell_(
    '<p>Hi ' + esc_(firstName_(p.name)) + ',</p>' +
    '<p>Thank you for contacting ' + CONFIG.BRAND + svc + '. We\'ve received your details and our team will call you within one working day.</p>' +
    '<p>Want to talk sooner? Chat with us on WhatsApp or call ' + CONFIG.PHONE + '.</p>' +
    button_(CONFIG.WHATSAPP, "Chat on WhatsApp") + button_(CONFIG.WEBSITE, "Visit our website") +
    '<p style="margin-top:20px">Warm regards,<br>Team ' + CONFIG.BRAND + '</p>');
}
/* Business Partner applicants: confirms the enquiry reached Amuwa, repeats what they sent, says what happens next */
function partnerConfirmationHtml_(p) {
  var row = function (label, value) {
    return value ? '<tr><td width="42%" style="padding:6px 10px 6px 0;color:#5F6580;vertical-align:top">' + label + '</td><td style="padding:6px 0;color:#1E2152;font-weight:bold;word-break:break-word;overflow-wrap:anywhere">' + esc_(value) + '</td></tr>' : "";
  };
  var how = { "Phone call": "a phone call", "WhatsApp": "WhatsApp", "Email": "email" }[p.contact_pref] || "phone or WhatsApp";
  var wa = String(p.whatsapp || "");
  return shell_(
    '<p>Hi ' + esc_(firstName_(p.name)) + ',</p>' +
    '<p>Thank you for your interest in partnering with ' + CONFIG.BRAND + '. Your Business Partner enquiry has reached us, and our team will contact you by <b>' + how + '</b> within one working day (Monday to Saturday, 10:00 AM to 07:00 PM).</p>' +
    '<p style="margin:18px 0 6px;font-weight:bold">What you sent us</p>' +
    '<div style="background:#F5F6FA;border-radius:10px;padding:8px 14px"><table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;font-size:14px;table-layout:fixed">' +
      row("Partnership type", p.partnership) + row("Name", p.name) + row("Mobile", String(p.phone || "").replace(/^'/, "")) +
      row("WhatsApp", wa && !/^same/i.test(wa) ? wa : "Same as mobile") + row("Email", p.email) + row("Location", p.location) +
      row("Preferred contact", p.contact_pref) +
    '</table></div>' +
    '<p style="margin:18px 0 6px;font-weight:bold">What happens next</p>' +
    '<ol style="margin:0 0 6px 18px;padding:0">' +
      '<li>We contact you within one working day.</li>' +
      '<li>We walk you through the ' + esc_(p.partnership || "partnership") + ' model: how it works, what you need to start, and the terms.</li>' +
      '<li>If it fits, we help you get started with ' + CONFIG.BRAND + '.</li>' +
    '</ol>' +
    '<p>Questions before then? Call ' + CONFIG.PHONE + ', message us on WhatsApp, or simply reply to this email.</p>' +
    button_(CONFIG.WHATSAPP, "Chat on WhatsApp") + button_("tel:" + CONFIG.PHONE.replace(/\s+/g, ""), "Call " + CONFIG.PHONE) +
    '<p style="margin-top:20px">Warm regards,<br>Team ' + CONFIG.BRAND + '</p>' +
    '<p style="font-size:12px;color:#5F6580">If you didn\'t send this enquiry, you can ignore this email.</p>');
}
function reminderHtml_(name, service) {
  var svc = service ? " about <b>" + esc_(service) + "</b>" : "";
  return shell_(
    '<p>Hi ' + esc_(firstName_(name)) + ',</p>' +
    '<p>A few days ago you asked us' + svc + '. We\'d love to show you how it could work for your business.</p>' +
    '<p>Reply to this email with a good time to call, or message us on WhatsApp and we\'ll set up a free demo.</p>' +
    button_(CONFIG.WHATSAPP, "Book a free demo on WhatsApp") +
    '<p style="margin-top:20px">If you\'ve already spoken with us, please ignore this note.<br>Team ' + CONFIG.BRAND + '</p>');
}

/* ===================================================================== */
/* Helpers                                                                */
/* ===================================================================== */
function book_() {
  var ss = CONFIG.SHEET_ID ? SpreadsheetApp.openById(CONFIG.SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("This script is not attached to a Google Sheet. Open your sheet > Extensions > Apps Script and paste the code there, or put the sheet ID in CONFIG.SHEET_ID.");
  return ss;
}

function ensureHeaders_(sh, keys) {
  var lastCol = sh.getLastColumn();
  var headers = lastCol ? sh.getRange(1, 1, 1, lastCol).getValues()[0] : [];
  if (!headers.length || headers[0] === "") { headers = ["Received at"]; sh.getRange(1, 1).setValue("Received at"); sh.setFrozenRows(1); }
  keys.map(function (k) { return LABELS[k] || k; }).concat(EXTRA_COLS).forEach(function (label) {
    if (headers.indexOf(label) === -1) { headers.push(label); sh.getRange(1, headers.length).setValue(label); }
  });
  sh.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#EEF0FB");
  var sc = headers.indexOf(STATUS_COL) + 1;
  sh.getRange(2, sc, Math.max(sh.getMaxRows() - 1, 1), 1)
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  return headers;
}
function setCell_(sh, row, headers, label, value) { var c = headers.indexOf(label); if (c >= 0) sh.getRange(row, c + 1).setValue(value); }
function clean_(key, v) {
  v = (v == null ? "" : String(v)).slice(0, 3000).trim();
  if (key === "phone" && v) return v.charAt(0) === "+" ? "'" + v : "'+91 " + v.replace(/\D/g, "").slice(-10);
  if (/^[=+\-@]/.test(v)) return "'" + v;
  return v;
}
function isEmail_(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim()); }
function firstName_(n) { n = String(n || "").trim(); return n ? n.split(/\s+/)[0] : "there"; }
function esc_(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ===================================================================== */
/* Tests you can run from the editor                                      */
/* ===================================================================== */
// 1. Run testSubmit: a test row appears in the sheet and the thank-you email arrives at the address below.
function testSubmit() {
  doPost({ parameter: { form: "Contact Enquiries", name: "Test Lead", phone: "9999999999", email: CONFIG.TEAM_EMAIL,
    business: "Test Store", service: "AI QR", message: "Testing the website form", page: "contact", submitted_at: new Date().toString() } });
}
// 2. Run testReminderNow to send reminders immediately to every eligible "New" lead (ignores the waiting days).
// 3. Run testApplication to check the "Join our team" form without the website (saves a tiny sample CV to Drive).
function testApplication() {
  var sample = Utilities.base64Encode(Utilities.newBlob("%PDF-1.4 sample", "application/pdf").getBytes());
  var res = doPost({ postData: { contents: JSON.stringify({ form: "Careers", name: "Test Student", email: CONFIG.TEAM_EMAIL, phone: "+91 9876543210",
    applying_as: "Student / Intern", role: "Marketing", college: "Test College", message: "Test application", cv_type: "application/pdf", cv_name: "test.pdf", cv_data: sample,
    page: "test", submission_id: "test-" + Date.now() }) } });
  Logger.log(res.getContent());
}
function testReminderNow() { var d = CONFIG.REMINDER_AFTER_DAYS; CONFIG.REMINDER_AFTER_DAYS = 0; sendReminders(); CONFIG.REMINDER_AFTER_DAYS = d; }


/* ===================================================================== */
/* Calendly: the visitor booked a demo right after sending the contact form */
/* ===================================================================== */
function demoBooked_(p) {
  var ss = book_(), sh = ss.getSheetByName("Contact Enquiries");
  if (!sh || sh.getLastRow() < 2) return json_({ ok: false, error: "no enquiries yet" });
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  ["Demo booked", "Demo booking link"].forEach(function (label) {
    if (head.indexOf(label) < 0) { sh.getRange(1, head.length + 1).setValue(label).setFontWeight("bold"); head.push(label); }
  });
  var phoneCol = head.indexOf(LABELS.phone) + 1, emailCol = head.indexOf(LABELS.email) + 1;
  var digits = function (v) { return String(v || "").replace(/\D/g, "").slice(-10); };
  var want = digits(p.phone), wantEmail = String(p.email || "").toLowerCase().trim();
  function matches(r) {
    if (r < 2 || r > sh.getLastRow()) return false;
    var ph = phoneCol ? digits(sh.getRange(r, phoneCol).getValue()) : "", em = emailCol ? String(sh.getRange(r, emailCol).getValue()).toLowerCase().trim() : "";
    return (want && ph === want) || (wantEmail && em === wantEmail);
  }
  /* the row the form was saved in; if that doesn't match (or wasn't sent), the newest row with the same phone or email */
  var row = parseInt(p.row, 10);
  if (!matches(row)) {
    row = 0;
    for (var r = sh.getLastRow(); r >= Math.max(2, sh.getLastRow() - 300); r--) { if (matches(r)) { row = r; break; } }
  }
  if (!row) return json_({ ok: false, error: "enquiry not found" });
  var when = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "d MMM yyyy, h:mm a");
  sh.getRange(row, head.indexOf("Demo booked") + 1).setValue("Yes (booked " + when + ")");
  var link = String(p.event_uri || "").slice(0, 300);
  if (/^https:\/\/api\.calendly\.com\//.test(link)) sh.getRange(row, head.indexOf("Demo booking link") + 1).setValue(link);
  try {
    if (CONFIG.TEAM_EMAIL) MailApp.sendEmail({ to: CONFIG.TEAM_EMAIL, bcc: CONFIG.TEAM_BCC || "", subject: "Demo booked on Calendly (row " + row + ")",
      htmlBody: "A website enquiry just booked a demo on Calendly.<br>Row " + row + " in the Contact Enquiries tab is marked <b>Demo booked</b>.<br>Phone: " +
        clean_("phone", p.phone) + (wantEmail ? "<br>Email: " + wantEmail : "") + "<br><br>See the time in your Calendly account and calendar." });
  } catch (mailErr) { logError_(mailErr, { postData: { contents: JSON.stringify(p) } }); }
  return json_({ ok: true, row: row, demo: true });
}

/* ===================================================================== */
/* Test the Business Partner form from the editor                         */
/* Choose testPartner in the function menu, click Run, then read the log. */
/* ===================================================================== */
function testPartner() {
  var res = doPost({ postData: { contents: JSON.stringify({
    form: "Business Partners", name: "Test Partner", phone: "+91 9876543210", email: CONFIG.TEAM_EMAIL,
    whatsapp: "Same as mobile", location: "Ulwe, Navi Mumbai", partnership: "Part-Time Partner",
    contact_pref: "WhatsApp", country: "India", service: "Business Partner (Part-Time Partner)",
    source: "Business Partner", page: "test", submitted_at: new Date().toString(),
    submission_id: "test-" + Date.now() }) } });
  Logger.log("Reply: " + res.getContent());
  var fe = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Form Errors");
  if (fe && fe.getLastRow() > 1) Logger.log("Latest error: " + fe.getRange(fe.getLastRow(), 2).getValue());
}
