/**
 * Amuwa: copy the rows that are already in this Google Sheet into Supabase (one time, safe to run again).
 * ----------------------------------------------------------
 * Add this as a second file in the same Apps Script project as Code.gs (Editor > + > Script > name it SupabaseImport).
 *
 * Before the first run, add two Script properties (Project Settings (gear icon) > Script properties > Add script property):
 *   SUPABASE_URL         https://YOUR-PROJECT.supabase.co
 *   SUPABASE_SECRET_KEY  sb_secret_...   (Supabase > Project Settings > API Keys > Secret keys)
 * The secret key stays inside Google's script settings. Never put it in the website or in this file.
 *
 * Then choose importSheetToSupabase in the function menu and click Run.
 *   - Copies the tabs: Contact Enquiries, Website Leads, Business Partners, Job Applications, Newsletter Subscribers.
 *   - CVs saved in Google Drive are copied into the private Supabase "cvs" bucket (folder sheet/), and the Drive link is kept too.
 *   - Running it again never makes double rows: each row gets a fingerprint (import_key) and repeats are skipped.
 *   - Google stops a script after 6 minutes. If the log says "Run again to continue", click Run again: it carries on where it stopped.
 * To start again from the top (for example after deleting the rows in Supabase), run resetSupabaseImport, then importSheetToSupabase.
 */

var SB_TABS = [
  { tab: "Contact Enquiries", table: "contact_enquiries", form: "Contact Enquiries" },
  { tab: "Website Leads", table: "contact_enquiries", form: "Website Leads" },
  { tab: "Business Partners", table: "business_partners" },
  { tab: "Job Applications", table: "job_applications" },
  { tab: "Newsletter Subscribers", table: "newsletter_subscribers" }
];

/* Sheet column title -> Supabase column (any other column goes into "extra") */
var SB_COLUMNS = {
  contact_enquiries: { "Received at": "received_at", "Name": "name", "Phone": "phone", "Country": "country", "Email": "email", "Business": "business",
    "City": "city", "Interested in": "service", "Message": "message", "Page": "page", "Submitted at (IST)": "submitted_at_ist", "Consent": "consent", "Status": "status" },
  business_partners: { "Received at": "received_at", "Name": "name", "Phone": "phone", "Email": "email", "WhatsApp": "whatsapp", "Location": "location",
    "Partnership type": "partnership", "Preferred contact": "contact_pref", "Country": "country", "Interested in": "service", "Enquiry source": "source",
    "Page": "page", "Submitted at (IST)": "submitted_at_ist", "Consent": "consent", "Status": "status" },
  job_applications: { "Received at": "received_at", "Name": "name", "Email": "email", "Phone": "phone", "Applying as": "applying_as", "Role": "role",
    "College / Company": "college", "Message": "message", "CV": "cv_drive_url", "Page": "page", "Status": "status" },
  newsletter_subscribers: { "Email": "email", "Source page": "page", "Consent": "consent", "Subscribed at": "received_at", "Requested": "topic" }
};

function importSheetToSupabase() {
  var props = PropertiesService.getScriptProperties();
  /* spaces, line breaks or quotes copied around a value are removed */
  var url = String(props.getProperty("SUPABASE_URL") || "").replace(/["'\s]/g, "").replace(/\/+$/, "");
  var key = String(props.getProperty("SUPABASE_SECRET_KEY") || "").replace(/["'\s]/g, "");
  if (!url || !key) throw new Error("Add the Script properties SUPABASE_URL and SUPABASE_SECRET_KEY first (Project Settings > Script properties).");
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)) throw new Error("SUPABASE_URL should look like https://abcdefgh.supabase.co (it is: " + url + ")");
  if (key.indexOf("sb_secret_") !== 0) throw new Error("SUPABASE_SECRET_KEY must start with sb_secret_ (it starts with " + key.slice(0, 12) + "...). Copy the Secret key, not the publishable key.");
  Logger.log("Using " + url + " with the secret key " + key.slice(0, 14) + "... (" + key.length + " characters)");
  var started = Date.now(), ss = book_(), report = [];
  for (var t = 0; t < SB_TABS.length; t++) {
    var cfg = SB_TABS[t], sh = ss.getSheetByName(cfg.tab);
    if (!sh || sh.getLastRow() < 2) { report.push(cfg.tab + ": nothing to copy"); continue; }
    var doneKey = "sb_import_" + cfg.tab, from = Number(props.getProperty(doneKey) || 1) + 1, last = sh.getLastRow();
    if (from > last) { report.push(cfg.tab + ": already copied (" + (last - 1) + " rows)"); continue; }
    var values = sh.getRange(1, 1, last, sh.getLastColumn()).getValues(), head = values[0].map(String), batch = [], copied = 0, cvs = 0;
    for (var r = from; r <= last; r++) {
      var row = sbRow_(cfg, head, values[r - 1]);
      if (row) {
        if (cfg.table === "job_applications" && row.cv_drive_url && /^https?:/.test(row.cv_drive_url)) { var path = sbCopyCv_(url, key, row); if (path) { row.cv_path = path; cvs++; } }
        batch.push(row);
      }
      var timeUp = Date.now() - started > 4.5 * 60 * 1000;
      if (batch.length >= 100 || r === last || timeUp) {
        if (batch.length) {
          try { sbInsert_(url, key, cfg.table, batch); }
          catch (err) {
            /* an older newsletter table that already holds the same email twice cannot skip repeats: leave this tab, carry on with the rest */
            if (cfg.table === "newsletter_subscribers" && /unique or exclusion constraint/i.test(String(err))) {
              report.push(cfg.tab + ": skipped, because the Supabase newsletter table already has repeated emails. Remove the repeats there, run setup.sql again, then run this again.");
              batch = []; copied = -1; break;
            }
            throw err;
          }
          copied += batch.length; batch = [];
        }
        props.setProperty(doneKey, String(r));
        if (timeUp && r < last) {
          report.push(cfg.tab + ": copied " + copied + " rows so far" + (cvs ? " and " + cvs + " CVs" : ""));
          Logger.log(report.join("\n") + "\n\nGoogle's time limit is near. Run importSheetToSupabase again to continue.");
          return;
        }
      }
    }
    if (copied < 0) continue;
    report.push(cfg.tab + ": " + copied + " rows sent" + (cvs ? ", " + cvs + " CV files copied" : "") + " (rows already in Supabase are skipped, never doubled)");
  }
  Logger.log(report.join("\n") + "\n\nDone. Open Supabase > Table Editor to see the rows.");
}

/* Start the copy again from the first row of every tab (rows already in Supabase are still skipped, never doubled) */
function resetSupabaseImport() {
  var props = PropertiesService.getScriptProperties();
  SB_TABS.forEach(function (c) { props.deleteProperty("sb_import_" + c.tab); });
  Logger.log("Reset. Run importSheetToSupabase to copy from the first row again.");
}

function sbRow_(cfg, head, vals) {
  var map = SB_COLUMNS[cfg.table], row = {}, extra = {}, any = false;
  for (var c = 0; c < head.length; c++) {
    var label = head[c], v = vals[c];
    if (v === "" || v == null || !label) continue;
    any = true;
    var col = map[label];
    if (col === "received_at") { row.received_at = v instanceof Date ? v.toISOString() : sbDate_(v); continue; }
    v = v instanceof Date ? Utilities.formatDate(v, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm") : String(v).trim();
    if (col) row[col] = v.slice(0, col === "message" ? 5000 : 1000); else extra[label] = v.slice(0, 1000);
  }
  if (!any) return null;
  if (cfg.table === "newsletter_subscribers") {
    if (!row.email) return null;
    row.email = row.email.toLowerCase();
    if (!row.received_at) row.received_at = new Date().toISOString();
    row.imported_from = "google_sheet";
    return row;                                   /* one row per email: repeats are skipped by the email itself */
  }
  if (cfg.form) row.form = cfg.form;
  if (!row.received_at) { row.received_at = new Date().toISOString(); extra["Received at"] = "missing in the sheet"; }
  if (!row.status) row.status = "New";
  row.extra = extra;
  row.imported_from = "google_sheet";
  row.import_key = sbKey_(cfg.tab, row);
  /* the same columns on every row, so one request can carry many rows */
  Object.keys(map).forEach(function (h) { if (!(map[h] in row)) row[map[h]] = null; });
  if (cfg.table === "job_applications" && !("cv_path" in row)) row.cv_path = null;
  if (cfg.form && !("form" in row)) row.form = cfg.form;
  return row;
}

function sbKey_(tab, row) {
  var s = [tab, row.received_at || "", String(row.phone || "").replace(/\D/g, "").slice(-10), String(row.email || "").toLowerCase(), String(row.name || "").toLowerCase()].join("|");
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s).map(function (b) { return ("0" + (b & 255).toString(16)).slice(-2); }).join("").slice(0, 40);
}

function sbDate_(v) { var d = new Date(v); return isNaN(d.getTime()) ? null : d.toISOString(); }

function sbInsert_(url, key, table, rows) {
  var conflict = table === "newsletter_subscribers" ? "email" : "import_key";
  /* the same keys in every row (PostgREST needs that for a multi-row insert) */
  var keys = {}; rows.forEach(function (r) { Object.keys(r).forEach(function (k) { keys[k] = 1; }); });
  rows = rows.map(function (r) { var o = {}; Object.keys(keys).forEach(function (k) { o[k] = k in r ? r[k] : (k === "extra" ? {} : null); }); return o; });
  var res = UrlFetchApp.fetch(url + "/rest/v1/" + table + "?on_conflict=" + conflict, {
    method: "post", contentType: "application/json", muteHttpExceptions: true,
    headers: { apikey: key, Prefer: "resolution=ignore-duplicates,return=minimal" },
    payload: JSON.stringify(rows)
  });
  var code = res.getResponseCode();
  if (code === 401) throw new Error("Supabase did not accept the secret key (401). In Supabase > Project Settings > API Keys > Secret keys, click the copy icon next to the key, paste it again as SUPABASE_SECRET_KEY, save, and run again. If that key was deleted or replaced, use the current one.");
  if (code >= 300) throw new Error("Supabase refused the rows for " + table + " (" + code + "): " + res.getContentText().slice(0, 400));
}

/* Copy one CV from Google Drive into the private "cvs" bucket; returns its path, or "" if it could not be copied */
function sbCopyCv_(url, key, row) {
  try {
    var m = /\/d\/([\w-]{20,})/.exec(row.cv_drive_url) || /[?&]id=([\w-]{20,})/.exec(row.cv_drive_url);
    if (!m) return "";
    var blob = DriveApp.getFileById(m[1]).getBlob(), type = blob.getContentType();
    var ext = { "application/pdf": "pdf", "application/msword": "doc", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx" }[type];
    if (!ext) return "";
    var path = "sheet/" + (row.import_key || sbKey_("Job Applications", row)) + "." + ext;
    var res = UrlFetchApp.fetch(url + "/storage/v1/object/cvs/" + path, {
      method: "post", contentType: type, payload: blob.getBytes(), muteHttpExceptions: true,
      headers: { apikey: key, "x-upsert": "true" }
    });
    return res.getResponseCode() < 300 ? path : "";
  } catch (e) { return ""; }
}
