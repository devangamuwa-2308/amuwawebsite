/* Amuwa admin panel (amuwa.com/admin)
   Login with email + password only (no two-step code).
   The database only shows leads to a listed admin (supabase/admin.sql). Prices, page text and photos: admin/content.js.
   The login is kept in this browser tab only (sessionStorage) and ends after 30 minutes without activity.
   Add ?demo=1 to the address to see the panel with sample data, without logging in. */
(function () {
  "use strict";
  var C = window.AMUWA_CONFIG || {}, URL_ = String(C.SUPABASE_URL || "").replace(/\/+$/, ""), KEY = C.SUPABASE_KEY;
  var DEMO = /[?&]demo=1\b/.test(location.search) || !URL_ || !KEY;
  var app = document.getElementById("app"), sb = null, me = null;
  var IDLE_MS = idleMin() * 60 * 1000, idleT = null;
  function idleMin() { try { var v = +localStorage.getItem("amuwa-admin-idle"); return [15, 30, 60].indexOf(v) > -1 ? v : 30; } catch (e) { return 30; } }

  if (!DEMO) {
    sb = window.supabase.createClient(URL_, KEY, { auth: { storage: window.sessionStorage, storageKey: "amuwa-admin", persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function when(v) { if (!v) return ""; var d = new Date(v); if (isNaN(d)) return esc(v); return d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
  function digits(p) { return String(p || "").replace(/\D/g, ""); }
  function slug(s) { return String(s || "").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, ""); }
  function toast(t) { var el = $(".ad-toast"); if (!el) { el = document.createElement("div"); el.className = "ad-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); } el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove("on"); }, 2600); }
  var ICON = {
    leads: '<path d="M4 6h16M4 12h16M4 18h10"/>', price: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    pages: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>', blog: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', cv: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><circle cx="12" cy="13" r="2"/><path d="M8.5 18a3.5 3.5 0 0 1 7 0"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', sunny: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2M12 20.5v2M4.6 4.6 6 6M18 18l1.4 1.4M1.5 12h2M20.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', cam: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + "</svg>"; }
  /* a side panel with any content (also used by the price and page editors) */
  function drawer(head, body, foot) {
    var d = $(".ad-drawer");
    d.innerHTML = '<div class="ad-dh"><div>' + head + '</div><button class="ad-x" type="button" aria-label="Close">' + ic("x") + '</button></div><div class="ad-db">' + body + '</div><div class="ad-df"><span></span>' + (foot || "") + "</div>";
    d.classList.add("on"); d.setAttribute("aria-hidden", "false"); $(".ad-scrim").classList.add("on");
    $(".ad-x", d).addEventListener("click", closeDrawer);
    return d;
  }
  var CT = null;
  function content() { return CT || (CT = window.AmuwaContent({ esc: esc, $: $, $$: $$, toast: toast, sb: sb, DEMO: DEMO, URL_: URL_, ic: ic, drawer: drawer, closeDrawer: closeDrawer })); }
  var PS = null;   /* blogs, newsletter, documentation and case studies: admin/posts.js */
  function posts() { return PS || (PS = window.AmuwaPosts({ esc: esc, $: $, $$: $$, toast: toast, sb: sb, DEMO: DEMO, URL_: URL_, ic: ic, drawer: drawer, closeDrawer: closeDrawer, readPhoto: function (f) { return content().readPhoto(f); }, me: function () { return me || {}; } })); }
  function unsaved() { return (CT && CT.isDirty()) || (PS && PS.isDirty()); }
  function brand(sub) { return '<div class="ad-brand"><img src="/assets/img/logo-mark.svg" alt=""><div><b>Amuwa Admin' + (DEMO ? '<span class="ad-demo-tag">DEMO</span>' : "") + "</b><small>" + esc(sub || "amuwa.com") + "</small></div></div>"; }

  /* ---------- what each list shows ---------- */
  var LEAD = ["New", "Contacted", "Converted", "Not interested"], HIRE = ["New", "Shortlisted", "Interview", "Hired", "Not selected"];
  var TABS = {
    enq: { table: "contact_enquiries", label: "Enquiries", statuses: LEAD, title: function (r) { return r.name || "No name"; },
      sub: function (r) { return [r.phone, r.email].filter(Boolean).join(" · "); }, what: function (r) { return r.service || r.message || ""; },
      fields: [["Phone", "phone"], ["Email", "email"], ["Country", "country"], ["Business", "business"], ["City", "city"], ["Interested in", "service"], ["Message", "message"], ["Page", "page"], ["Consent", "consent"]] },
    partners: { table: "business_partners", label: "Business partners", statuses: LEAD, title: function (r) { return r.name || "No name"; },
      sub: function (r) { return [r.phone, r.location].filter(Boolean).join(" · "); }, what: function (r) { return r.partnership || ""; },
      fields: [["Phone", "phone"], ["Email", "email"], ["WhatsApp", "whatsapp"], ["Location", "location"], ["Partnership", "partnership"], ["Prefers", "contact_pref"], ["Country", "country"], ["Page", "page"]] },
    cvs: { table: "job_applications", label: "CVs", statuses: HIRE, title: function (r) { return r.name || "No name"; },
      sub: function (r) { return [r.phone, r.email].filter(Boolean).join(" · "); }, what: function (r) { return [r.applying_as, r.role].filter(Boolean).join(" · "); },
      fields: [["Phone", "phone"], ["Email", "email"], ["Applying as", "applying_as"], ["Role", "role"], ["College / company", "college"], ["Message", "message"], ["CV file", "cv_name"], ["Page", "page"]] },
    news: { table: "newsletter_subscribers", label: "Newsletter", statuses: null, title: function (r) { return r.email; },
      sub: function (r) { return r.page || ""; }, what: function (r) { return r.topic || ""; }, fields: [["Email", "email"], ["Page", "page"], ["Consent", "consent"], ["Topic", "topic"]] }
  };
  var state = { view: "leads", tab: "enq", rows: {}, more: {}, q: "", status: "", days: "all", open: null, sel: {} };

  /* ---------- sample data for ?demo=1 ---------- */
  function demoRows(tab) {
    var names = ["Ravi Shah", "Meena Patil", "Jonathan Pierce", "Aarti Kalange", "Sandeep Baral", "Narasimha H B", "Fatima Khan", "Arjun Mehta", "Priya Nair", "Karan Joshi", "Sneha Desai", "Imran Shaikh"];
    var now = Date.now();
    return names.map(function (n, i) {
      var r = { id: tab + i, received_at: new Date(now - i * 9.5 * 3600e3).toISOString(), name: n, phone: "+91 98" + String(76543210 + i * 1111).slice(0, 8), email: n.split(" ")[0].toLowerCase() + "@example.com", imported_from: i > 8 ? "google_sheet" : null, notes: i === 1 ? "Called, wants a demo on Monday" : "" };
      if (tab === "enq") { r.status = LEAD[i % 4]; r.service = ["WhatsApp Business API", "AI Calling", "AIQR", "Meta Ads"][i % 4]; r.message = i % 3 ? "" : "Need pricing for my shop"; r.page = "contact-us.html"; r.country = "India"; }
      if (tab === "partners") { r.status = LEAD[(i + 1) % 4]; r.partnership = ["Reseller", "Part-Time Partner", "Referral Partner"][i % 3]; r.location = ["Pune", "Navi Mumbai", "Thane"][i % 3]; r.page = "business-partner.html"; }
      if (tab === "cvs") { r.status = HIRE[i % 5]; r.applying_as = ["Student / Intern", "Fresher", "Experienced"][i % 3]; r.role = ["Marketing", "Sales", "Design"][i % 3]; r.cv_name = n.replace(" ", "_") + "_CV.pdf"; r.cv_path = "web/demo.pdf"; }
      if (tab === "news") { r = { id: "n" + i, received_at: r.received_at, email: r.email, page: "newsletter.html", consent: "Newsletter form" }; }
      return r;
    });
  }

  /* ---------- idle logout ---------- */
  function poke() { clearTimeout(idleT); idleT = setTimeout(function () { if (sb) sb.auth.signOut().then(function () { renderLogin("You were signed out after " + idleMin() + " minutes without activity."); }); }, IDLE_MS); }
  ["click", "keydown", "pointermove", "scroll"].forEach(function (ev) { addEventListener(ev, function () { if (me) poke(); }, { passive: true }); });

  /* ---------- 1. login ---------- */
  function renderLogin(msg) {
    me = null;
    var mail = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
    app.innerHTML = '<main class="ad-auth"><div class="ad-orbs" aria-hidden="true">' +
      '<span class="ad-ghost g1"><b></b><b></b><b></b></span><span class="ad-ghost g2"><b></b><b></b></span></div>' +
      '<div class="ad-ring"><span class="ad-ring-hl" aria-hidden="true"></span><form class="ad-card ad-login" id="f-login" novalidate>' +
      '<div class="ad-logo"><img src="/assets/img/logo-mark.svg" alt="" width="44" height="44"></div>' +
      '<h1>Welcome back</h1><p class="lead">Amuwa admin panel</p>' +
      '<label class="ad-f"><span class="sr">Email</span><span class="ad-iw"><i class="ad-ii">' + mail + '</i><input class="ad-in" name="email" type="email" autocomplete="username" inputmode="email" placeholder="you@amuwa.com" required></span></label>' +
      '<label class="ad-f"><span class="sr">Password</span><span class="ad-iw ad-pwf"><i class="ad-ii">' + ic("lock") + '</i><input class="ad-in" name="password" type="password" autocomplete="current-password" placeholder="Your password" required><button type="button" class="ad-eye" aria-label="Show password">' + ic("eye") + "</button></span></label>" +
      '<p class="ad-caps" hidden>Caps Lock is on</p>' +
      '<button class="ad-btn full ad-go" type="submit"><span>Sign in</span></button><p class="ad-msg" role="alert">' + esc(msg || "") + "</p>" +
      "</form></div>" +
      '<p class="ad-foot">' + ic("shield") + "<span>Only Amuwa admins can sign in. You are signed out after " + idleMin() + " minutes without activity.</span></p>" +
      '<a class="ad-back" href="/">← Back to amuwa.com</a></main>';
    document.body.classList.add("is-login"); themeFab();
    var f = $("#f-login"); f.email.focus();
    var eye = $(".ad-eye", f);
    eye.addEventListener("click", function () { var show = f.password.type === "password"; f.password.type = show ? "text" : "password"; eye.setAttribute("aria-label", show ? "Hide password" : "Show password"); eye.classList.toggle("on", show); f.password.focus(); });
    var caps = $(".ad-caps", f);
    f.password.addEventListener("keyup", function (e) { if (e.getModifierState) caps.hidden = !e.getModifierState("CapsLock"); });
    f.password.addEventListener("blur", function () { caps.hidden = true; });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var btn = $(".ad-go", f), m = $(".ad-msg", f);
      m.textContent = "";
      if (!f.email.value.trim() || !f.password.value) { m.textContent = "Enter your email and password."; shake(); return; }
      btn.disabled = true; btn.classList.add("busy"); $("span", btn).textContent = "Signing in…";
      sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value }).then(function (r) {
        btn.disabled = false; btn.classList.remove("busy"); $("span", btn).textContent = "Sign in";
        if (r.error) { m.textContent = /invalid/i.test(r.error.message) ? "Email or password is wrong." : r.error.message; shake(); f.password.select(); return; }
        checkAdmin();
      });
    });
    function shake() { f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake"); }
  }

  function checkAdmin() {
    sb.auth.getUser().then(function (u) {
      var user = u.data && u.data.user; if (!user) { renderLogin(); return; }
      sb.from("admins").select("*").eq("user_id", user.id).maybeSingle().then(function (r) {
        if (!r.data) { sb.auth.signOut().then(function () { renderLogin("This account is not an Amuwa admin."); }); return; }
        me = { id: user.id, email: user.email, name: r.data.display_name || "", avatar: r.data.avatar || "", last: user.last_sign_in_at, created: user.created_at, newEmail: user.new_email || "", profile: "display_name" in r.data }; poke(); renderApp();
      });
    });
  }

  /* ---------- 3. the panel ---------- */
  /* ----- light / dark theme (remembered in this browser) ----- */
  function theme() { try { return localStorage.getItem("amuwa-admin-theme") === "dark" ? "dark" : "light"; } catch (e) { return "light"; } }
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute("content", t === "dark" ? "#161B3D" : "#F6F7FB");
    $$("[data-theme-btn]").forEach(function (b) { b.innerHTML = ic(t === "dark" ? "sunny" : "moon") + (b.dataset.themeBtn === "full" ? "<span>" + (t === "dark" ? "Light mode" : "Dark mode") + "</span>" : ""); b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode"); b.setAttribute("aria-pressed", t === "dark" ? "true" : "false"); });
  }
  function toggleTheme() { var t = theme() === "dark" ? "light" : "dark"; try { localStorage.setItem("amuwa-admin-theme", t); } catch (e) {} applyTheme(t); }
  function themeFab() {   /* the round switch on the login page and on phones */
    var b = document.getElementById("ad-theme-fab");
    if (!b) { b = document.createElement("button"); b.id = "ad-theme-fab"; b.type = "button"; b.className = "ad-theme-fab"; b.setAttribute("data-theme-btn", "icon"); b.addEventListener("click", toggleTheme); document.body.appendChild(b); }
    applyTheme(theme());
  }
  applyTheme(theme());

  function renderApp() {
    var nav = [["leads", "Leads", "leads"], ["prices", "Prices", "price"], ["pages", "Pages & photos", "pages"], ["blog", "Blogs & news", "blog"], ["account", "Account", "me"]];
    app.innerHTML = '<div class="ad-shell"><aside class="ad-side" aria-label="Admin menu">' + brand() +
      nav.map(function (n) { return '<button class="ad-nav" type="button" data-view="' + n[0] + '"' + (state.view === n[0] ? ' aria-current="page"' : "") + ">" + ic(n[2]) + "<span>" + n[1] + "</span>" + (n[3] ? '<span class="soon">Next</span>' : "") + "</button>"; }).join("") +
      '<div class="grow"></div><button class="ad-theme" type="button" data-theme-btn="full"></button><button class="ad-me" type="button" id="b-me">' + face(me, "sm") + "<span><b>" + esc(me.name || me.email) + "</b><small>" + (me.name ? esc(me.email) : "Signed in") + (DEMO ? " (demo)" : "") + "</small>" + '</span></button><span class="ad-ind" aria-hidden="true"></span></aside>' +
      '<main class="ad-main" id="main"></main></div><div class="ad-scrim"></div><aside class="ad-drawer" aria-hidden="true" aria-label="Details"></aside>';
    document.body.classList.remove("is-login"); themeFab(); $(".ad-theme").addEventListener("click", toggleTheme);
    $("#b-me").addEventListener("click", function () { var a = $('.ad-nav[data-view="account"]'); if (a) a.click(); });
    $$(".ad-nav").forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.view === state.view) return; if (unsaved() && !confirm("You have unsaved changes. Leave them without saving?")) return; if (CT) CT.leave(); if (PS) PS.leave(); state.view = b.dataset.view; $$(".ad-nav").forEach(function (x) { x.removeAttribute("aria-current"); }); b.setAttribute("aria-current", "page"); ind(); show(); }); });
    ind(true); addEventListener("resize", function () { ind(true); });
    $(".ad-scrim").addEventListener("click", closeDrawer);
    addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
    show();
  }
  function show() {
    var m = $("#main");
    if (state.view === "leads") return leads(m);
    if (state.view === "account") return account(m);
    if (state.view === "prices") return content().prices(m);
    if (state.view === "pages") return content().pages(m);
    if (state.view === "blog") return posts().view(m);
  }

  /* ----- leads ----- */
  function leads(m) {
    m.innerHTML = '<div class="ad-top"><div><h2>Leads</h2><p>Every form on the website, newest first. Times are India time.</p></div>' +
      '<div style="display:flex;gap:8px"><button class="ad-btn ghost sm" type="button" id="b-refresh">Refresh</button><button class="ad-btn sm" type="button" id="b-export">Export to Excel (CSV)</button></div></div>' +
      '<div class="ad-stats" id="stats">' + [["New leads waiting", "bell", "o"], ["Today", "sun", "b"], ["Last 7 days", "cal", "v"], ["New CVs", "cv", "g"]].map(function (l) { return '<div class="ad-stat"><i class="ad-si c-' + l[2] + '">' + ic(l[1]) + "</i><small>" + l[0] + "</small><b>…</b></div>"; }).join("") + "</div>" +
      '<div class="ad-tabs" role="tablist">' + Object.keys(TABS).map(function (k) { return '<button class="ad-tab" role="tab" type="button" data-tab="' + k + '" aria-selected="' + (state.tab === k) + '">' + TABS[k].label + "<em></em></button>"; }).join("") + "</div>" +
      '<div class="ad-tools"><label class="sr" for="q">Search</label><input class="ad-in ad-search" id="q" type="search" placeholder="Search name, phone, email, message…" value="' + esc(state.q) + '">' +
      '<label class="sr" for="fs">Status</label><select class="ad-in" id="fs"></select>' +
      '<label class="sr" for="fd">Period</label><select class="ad-in" id="fd"><option value="all">All time</option><option value="1">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></div>' +
      '<div class="ad-box" id="list"><div class="ad-empty">Loading…</div></div>' +
      '<div class="ad-selbar" id="selbar" hidden><span id="sel-n"></span><button class="ad-btn ghost sm" type="button" id="sel-clear">Clear</button><button class="ad-btn danger-solid sm" type="button" id="sel-del">' + ic("trash") + 'Delete</button></div>';
    $("#fd").value = state.days;
    $$(".ad-tab").forEach(function (b) { b.addEventListener("click", function () { state.tab = b.dataset.tab; state.status = ""; state.sel = {}; $$(".ad-tab").forEach(function (x) { x.setAttribute("aria-selected", x === b); }); fillStatus(); load(); }); });
    $("#q").addEventListener("input", function () { state.q = this.value; draw(); });
    $("#fs").addEventListener("change", function () { state.status = this.value; draw(); });
    $("#fd").addEventListener("change", function () { state.days = this.value; draw(); });
    $("#b-refresh").addEventListener("click", function () { state.rows = {}; state.sel = {}; stats(); load(); });
    $("#b-export").addEventListener("click", exportCsv);
    $("#sel-clear").addEventListener("click", function () { state.sel = {}; draw(); });
    $("#sel-del").addEventListener("click", function () { askDelete(Object.keys(state.sel)); });
    fillStatus(); stats(); load();
  }
  function fillStatus() { var s = TABS[state.tab].statuses, el = $("#fs"); el.hidden = !s; el.innerHTML = '<option value="">All statuses</option>' + (s || []).map(function (x) { return "<option>" + x + "</option>"; }).join(""); el.value = state.status; }

  function stats() {
    var day = new Date(); day.setHours(0, 0, 0, 0); var week = new Date(Date.now() - 7 * 864e5);
    function count(table, f) {
      if (DEMO) return Promise.resolve(demoRows(table === "job_applications" ? "cvs" : table === "business_partners" ? "partners" : "enq").filter(f.demo).length);
      var q = sb.from(table).select("id", { count: "exact", head: true }); q = f.q(q); return q.then(function (r) { return r.count || 0; });
    }
    var sets = [
      Promise.all(["contact_enquiries", "business_partners", "job_applications"].map(function (t) { return count(t, { q: function (q) { return q.eq("status", "New"); }, demo: function (r) { return r.status === "New"; } }); })),
      Promise.all(["contact_enquiries", "business_partners", "job_applications"].map(function (t) { return count(t, { q: function (q) { return q.gte("received_at", day.toISOString()); }, demo: function (r) { return new Date(r.received_at) >= day; } }); })),
      Promise.all(["contact_enquiries", "business_partners", "job_applications"].map(function (t) { return count(t, { q: function (q) { return q.gte("received_at", week.toISOString()); }, demo: function (r) { return new Date(r.received_at) >= week; } }); })),
      Promise.all([count("job_applications", { q: function (q) { return q.eq("status", "New"); }, demo: function (r) { return r.status === "New"; } })])
    ];
    Promise.all(sets).then(function (v) { var b = $$("#stats b"); v.forEach(function (arr, i) { if (b[i]) b[i].textContent = arr.reduce(function (a, x) { return a + x; }, 0); }); });
  }

  var PAGE = 200;
  function load(append) {
    var tab = state.tab, T = TABS[tab], have = append ? (state.rows[tab] || []).length : 0;
    if (!append && state.rows[tab]) { draw(); return; }
    if (DEMO) { state.rows[tab] = demoRows(tab); state.more[tab] = false; draw(); return; }
    sb.from(T.table).select("*").order("received_at", { ascending: false }).range(have, have + PAGE - 1).then(function (r) {
      if (r.error) { $("#list").innerHTML = '<div class="ad-empty">Could not load: ' + esc(r.error.message) + "</div>"; return; }
      state.rows[tab] = (append ? state.rows[tab] : []).concat(r.data || []); state.more[tab] = (r.data || []).length === PAGE; draw();
    });
  }
  function visible() {
    var rows = state.rows[state.tab] || [], q = state.q.trim().toLowerCase(), qd = digits(q), since = state.days === "all" ? 0 : (state.days === "1" ? new Date().setHours(0, 0, 0, 0) : Date.now() - Number(state.days) * 864e5);
    return rows.filter(function (r) {
      if (state.status && r.status !== state.status) return false;
      if (since && new Date(r.received_at).getTime() < since) return false;
      if (!q) return true;
      var hay = [r.name, r.email, r.phone, r.message, r.service, r.partnership, r.location, r.role, r.notes, r.page].join(" ").toLowerCase();
      return hay.indexOf(q) > -1 || (qd.length > 3 && digits(r.phone).indexOf(qd) > -1);
    });
  }
  function draw() {
    var T = TABS[state.tab], rows = visible(), list = $("#list"); if (!list) return;
    var tabBtn = $('.ad-tab[data-tab="' + state.tab + '"] em'); if (tabBtn) tabBtn.textContent = (state.rows[state.tab] || []).length + (state.more[state.tab] ? "+" : "");
    if (!rows.length) { list.innerHTML = '<div class="ad-empty">' + ((state.rows[state.tab] || []).length ? "Nothing matches these filters." : "No entries yet.") + "</div>"; return; }
    var pill = function (r) { return T.statuses ? '<span class="pill s-' + slug(r.status) + '">' + esc(r.status) + "</span>" : '<span class="pill s-subscribed">Subscribed</span>'; };
    var imp = function (r) { return r.imported_from ? '<span class="pill imp" title="Copied from the Google Sheet">Sheet</span>' : ""; };
    var ck = function (r) { var id = String(r.id); return '<input type="checkbox" class="ad-ck" data-id="' + esc(id) + '"' + (state.sel[id] ? " checked" : "") + ' aria-label="Select ' + esc(T.title(r)) + '">'; };
    var allOn = rows.length && rows.every(function (r) { return state.sel[String(r.id)]; });
    list.innerHTML = '<table class="ad-table"><thead><tr><th class="ck"><input type="checkbox" class="ad-ck" id="ck-all" aria-label="Select all shown"' + (allOn ? " checked" : "") + '></th><th>Received</th><th>Name</th><th>' + (state.tab === "partners" ? "Partnership" : state.tab === "cvs" ? "Applying for" : state.tab === "news" ? "Topic" : "Interested in") + "</th><th>Status</th></tr></thead><tbody>" +
      rows.map(function (r, i) { return '<tr data-i="' + i + '"' + (state.sel[String(r.id)] ? ' class="on"' : "") + '><td class="ck">' + ck(r) + "</td><td>" + when(r.received_at) + "</td><td><b>" + esc(T.title(r)) + "</b>" + imp(r) + "<small>" + esc(T.sub(r)) + '</small></td><td class="clip">' + esc(T.what(r)) + "</td><td>" + pill(r) + "</td></tr>"; }).join("") + "</tbody></table>" +
      '<div class="ad-cards">' + rows.map(function (r, i) { return '<div class="ad-cwrap' + (state.sel[String(r.id)] ? " on" : "") + '"><label class="ad-cck">' + ck(r) + '</label><button class="ad-cardrow" type="button" data-i="' + i + '"><span class="r1"><b>' + esc(T.title(r)) + "</b>" + pill(r) + "</span><small>" + esc(T.sub(r)) + "</small><small>" + esc(T.what(r)) + " · " + when(r.received_at) + "</small></button></div>"; }).join("") + "</div>" +
      (state.more[state.tab] ? '<div class="ad-more"><button class="ad-btn ghost sm" type="button" id="b-more">Load older entries</button></div>' : "");
    $$("[data-i]", list).forEach(function (el) { el.addEventListener("click", function (e) { if (e.target.closest(".ck,.ad-cck")) return; openDrawer(rows[+el.dataset.i]); }); });
    $$(".ad-ck[data-id]", list).forEach(function (c) { c.addEventListener("change", function () { if (c.checked) state.sel[c.dataset.id] = 1; else delete state.sel[c.dataset.id]; draw(); }); });
    var all = $("#ck-all", list); if (all) all.addEventListener("change", function () { rows.forEach(function (r) { if (all.checked) state.sel[String(r.id)] = 1; else delete state.sel[String(r.id)]; }); draw(); });
    var more = $("#b-more"); if (more) more.addEventListener("click", function () { load(true); });
    selbar();
  }
  function selbar() {
    var n = Object.keys(state.sel).length, bar = $("#selbar"); if (!bar) return;
    bar.hidden = !n; $("#sel-n").textContent = n + " selected";
  }
  /* delete: asks once, removes the rows from the database (and their CV files), then checks how many really went */
  function askDelete(ids) {
    if (!ids.length) return;
    var T = TABS[state.tab], n = ids.length, d = drawer('<h3>Delete ' + n + (n === 1 ? " entry" : " entries") + "?</h3><p>" + esc(T.label) + "</p>",
      '<p class="ad-warn">' + ic("trash") + '<span>This removes ' + (n === 1 ? "it" : "them") + " from the database for good. It cannot be undone." + (state.tab === "cvs" ? " The CV files are deleted too." : "") + "</span></p>" +
      '<p class="ad-hint">Copies already saved in the Google Sheet stay there; delete them in the Sheet if you want them gone too.</p>',
      '<button class="ad-btn ghost sm" type="button" id="dl-no">Cancel</button><button class="ad-btn danger-solid sm" type="button" id="dl-yes">Delete ' + n + "</button>");
    $("#dl-no", d).addEventListener("click", closeDrawer);
    $("#dl-yes", d).addEventListener("click", function () { var b = this; b.disabled = true; b.textContent = "Deleting…"; deleteMany(ids).then(function () { closeDrawer(); }); });
    setTimeout(function () { var x = $("#dl-no", d); if (x) x.focus(); }, 50);
  }
  function deleteMany(ids) {
    var T = TABS[state.tab], tab = state.tab, want = ids.map(String), rows = state.rows[tab] || [];
    var finish = function (gone) {
      var g = {}; gone.forEach(function (id) { g[String(id)] = 1; });
      state.rows[tab] = rows.filter(function (x) { return !g[String(x.id)]; });
      want.forEach(function (id) { if (g[id]) delete state.sel[id]; });
      draw(); stats();
      if (gone.length === want.length) toast(gone.length === 1 ? "Deleted" : gone.length + " entries deleted");
      else toast("Deleted " + gone.length + " of " + want.length + ". The rest could not be deleted; sign in again and retry.");
    };
    if (DEMO) { finish(want); return Promise.resolve(); }
    var chunks = []; for (var i = 0; i < want.length; i += 100) chunks.push(want.slice(i, i + 100));
    var gone = [];
    return chunks.reduce(function (p, c) {
      return p.then(function () {
        return sb.from(T.table).delete().in("id", c).select("id").then(function (res) {
          if (res.error) throw res.error;
          (res.data || []).forEach(function (r) { gone.push(String(r.id)); });
        });
      });
    }, Promise.resolve()).then(function () {
      if (tab === "cvs") {
        var paths = rows.filter(function (r) { return gone.indexOf(String(r.id)) > -1 && r.cv_path; }).map(function (r) { return r.cv_path; });
        if (paths.length) return sb.storage.from("cvs").remove(paths).catch(function () {});
      }
    }).then(function () { finish(gone); }).catch(function (e) { if (gone.length) finish(gone); toast("Could not delete: " + (e.message || e)); });
  }

  /* ----- one lead ----- */
  function openDrawer(r) {
    var T = TABS[state.tab], d = $(".ad-drawer"), ph = digits(r.phone), wa = ph.length === 10 ? "91" + ph : ph;
    state.open = r;
    d.innerHTML = '<div class="ad-dh"><div><h3>' + esc(T.title(r)) + "</h3><p>" + when(r.received_at) + (r.imported_from ? " · copied from the Google Sheet" : "") + '</p></div><button class="ad-x" type="button" aria-label="Close">' + ic("x") + "</button></div>" +
      '<div class="ad-db"><div class="ad-acts">' +
      (ph ? '<a class="ad-btn sm" href="tel:+' + esc(wa) + '">Call</a><a class="ad-btn ghost sm" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + esc(wa) + '">WhatsApp</a>' : "") +
      (r.email ? '<a class="ad-btn ghost sm" href="mailto:' + esc(r.email) + '">Email</a>' : "") +
      (state.tab === "cvs" && (r.cv_path || r.cv_drive_url) ? '<button class="ad-btn ghost sm" type="button" id="b-cv">Open CV</button>' : "") + "</div>" +
      '<dl class="ad-dl">' + T.fields.filter(function (f) { return r[f[1]]; }).map(function (f) { return "<dt>" + f[0] + "</dt><dd>" + esc(r[f[1]]) + "</dd>"; }).join("") +
      (r.extra && Object.keys(r.extra).length ? Object.keys(r.extra).map(function (k) { return "<dt>" + esc(k) + "</dt><dd>" + esc(r.extra[k]) + "</dd>"; }).join("") : "") + "</dl>" +
      (T.statuses ? '<label class="ad-f"><span>Status</span><select class="ad-in" id="d-status">' + T.statuses.map(function (s) { return "<option" + (s === r.status ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></label>" +
        '<label class="ad-f"><span>Notes (only you see these)</span><textarea class="ad-in" id="d-notes" maxlength="2000" placeholder="For example: called, wants a demo on Monday">' + esc(r.notes || "") + "</textarea></label>" : "") +
      "</div>" +
      '<div class="ad-df"><button class="ad-btn danger sm" type="button" id="b-del">Delete</button>' + (T.statuses ? '<button class="ad-btn sm" type="button" id="b-save">Save</button>' : "") + "</div>";
    d.classList.add("on"); d.setAttribute("aria-hidden", "false"); $(".ad-scrim").classList.add("on");
    $(".ad-x", d).addEventListener("click", closeDrawer);
    var save = $("#b-save"); if (save) save.addEventListener("click", function () { saveLead(r); });
    var del = $("#b-del"); del.addEventListener("click", function () {
      if (!del.dataset.sure) { del.dataset.sure = "1"; del.textContent = "Click again to delete for good"; setTimeout(function () { if (del.isConnected) { del.dataset.sure = ""; del.textContent = "Delete"; } }, 4000); return; }
      deleteLead(r);
    });
    var cv = $("#b-cv"); if (cv) cv.addEventListener("click", function () { openCv(r); });
    setTimeout(function () { var x = $(".ad-x", d); if (x) x.focus(); }, 50);
  }
  function closeDrawer() { var d = $(".ad-drawer"); if (!d) return; d.classList.remove("on"); d.setAttribute("aria-hidden", "true"); $(".ad-scrim").classList.remove("on"); state.open = null; }
  function saveLead(r) {
    var status = $("#d-status").value, notes = $("#d-notes").value.trim().slice(0, 2000), btn = $("#b-save");
    btn.disabled = true;
    var done = function () { r.status = status; r.notes = notes; btn.disabled = false; toast("Saved"); draw(); stats(); };
    if (DEMO) { done(); return; }
    sb.from(TABS[state.tab].table).update({ status: status, notes: notes || null }).eq("id", r.id).then(function (res) { if (res.error) { btn.disabled = false; toast("Could not save: " + res.error.message); return; } done(); });
  }
  function deleteLead(r) { deleteMany([String(r.id)]).then(function () { closeDrawer(); }); }
  function openCv(r) {
    if (!r.cv_path && r.cv_drive_url) { window.open(r.cv_drive_url, "_blank", "noopener"); return; }
    if (DEMO) { toast("In the real panel this opens " + r.cv_name); return; }
    var w = window.open("", "_blank");
    sb.storage.from("cvs").createSignedUrl(r.cv_path, 60).then(function (res) {
      if (res.error || !res.data) { if (w) w.close(); toast("Could not open the CV: " + (res.error ? res.error.message : "")); return; }
      if (w) { w.opener = null; w.location.href = res.data.signedUrl; } else location.href = res.data.signedUrl;
    });
  }

  /* ----- export ----- */
  function exportCsv() {
    var T = TABS[state.tab], rows = visible(); if (!rows.length) { toast("Nothing to export"); return; }
    var cols = [["Received (India time)", function (r) { return when(r.received_at); }], ["Name", function (r) { return r.name || ""; }]].concat(T.fields.map(function (f) { return [f[0], function (r) { return r[f[1]] || ""; }]; }));
    if (T.statuses) cols.push(["Status", function (r) { return r.status || ""; }], ["Notes", function (r) { return r.notes || ""; }]);
    if (state.tab === "news") cols = cols.filter(function (c) { return c[0] !== "Name"; });
    var cell = function (v) { v = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };  /* stops formulas running in Excel */
    var csv = "﻿" + [cols.map(function (c) { return cell(c[0]); }).join(",")].concat(rows.map(function (r) { return cols.map(function (c) { return cell(c[1](r)); }).join(","); })).join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "Amuwa " + T.label + " " + new Date().toISOString().slice(0, 10) + ".csv"; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast(rows.length + " rows exported");
  }

  /* ----- account ----- */
  function demoMe() {
    var p = {}; try { p = JSON.parse(localStorage.getItem("amuwa-demo-profile") || "{}"); } catch (e) {}
    return { id: "demo", email: "demo@amuwa.com", name: p.name || "", avatar: p.avatar || "", last: new Date(Date.now() - 36e5).toISOString(), created: "2026-12-14T06:30:00Z", profile: true };
  }
  function initials(m) { var s = (m && (m.name || m.email) || "A").trim(); var w = s.split(/[\s@._-]+/).filter(Boolean); return ((w[0] || "A").charAt(0) + (m && m.name && w[1] ? w[1].charAt(0) : "")).toUpperCase(); }
  function face(m, size) { return '<span class="ad-face ' + (size || "") + '">' + (m && m.avatar && /^data:image\/(webp|jpeg|png);base64,/.test(m.avatar) ? '<img alt="" src="' + esc(m.avatar) + '">' : "<i>" + esc(initials(m)) + "</i>") + "</span>"; }
  function refreshMe() { var b = $("#b-me"); if (b) b.innerHTML = face(me, "sm") + "<span><b>" + esc(me.name || me.email) + "</b><small>" + (me.name ? esc(me.email) : "Signed in") + (DEMO ? " (demo)" : "") + "</small>" + "</span>"; }
  /* the sliding "liquid" highlight behind the selected menu item */
  function ind(now) {
    var a = $(".ad-nav[aria-current=page]"), el = $(".ad-ind"); if (!el) return;
    if (!a) { el.style.opacity = 0; return; }
    if (now) el.classList.add("now"); el.style.opacity = 1;
    el.style.width = a.offsetWidth + "px"; el.style.height = a.offsetHeight + "px"; el.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)";
    if (now) requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove("now"); }); });
  }
  function strength(p) {
    var s = 0; if (p.length >= 10) s++; if (p.length >= 14) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
    if (/^(.)\1+$/.test(p) || /password|amuwa|12345|qwerty/i.test(p)) s = Math.min(s, 1);
    return p.length < 10 ? 0 : Math.min(4, s);
  }
  /* a square photo, about 200 x 200, small enough to keep with your profile */
  function avatarFrom(file) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return rej("Please choose a JPG, PNG or WebP photo.");
      if (file.size > 15 * 1024 * 1024) return rej("This photo is larger than 15 MB.");
      var fr = new FileReader(); fr.onerror = function () { rej("Could not read this file."); };
      fr.onload = function () {
        var im = new Image(); im.onerror = function () { rej("This file is not a photo the browser can open."); };
        im.onload = function () {
          var S = 200, c = document.createElement("canvas"), k = Math.min(im.naturalWidth, im.naturalHeight); c.width = c.height = S;
          c.getContext("2d").drawImage(im, (im.naturalWidth - k) / 2, (im.naturalHeight - k) / 2, k, k, 0, 0, S, S);
          var q = .86, out = c.toDataURL("image/webp", q); if (out.indexOf("data:image/webp") !== 0) out = c.toDataURL("image/jpeg", q);
          while (out.length > 65000 && q > .4) { q -= .12; out = c.toDataURL(out.indexOf("webp") > -1 ? "image/webp" : "image/jpeg", q); }
          res(out);
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  function saveProfile(fields) {
    if (DEMO) { var p = { name: me.name, avatar: me.avatar }; Object.keys(fields).forEach(function (k) { p[k === "display_name" ? "name" : k] = fields[k]; }); try { localStorage.setItem("amuwa-demo-profile", JSON.stringify(p)); } catch (e) {} return Promise.resolve(); }
    if (!me.profile) return Promise.reject({ message: "Run account.sql in Supabase first (one time), then sign in again." });
    return sb.from("admins").update(fields).eq("user_id", me.id).select("user_id").then(function (r) { if (r.error) throw r.error; if (!r.data || !r.data.length) throw { message: "Not saved. Run account.sql in Supabase, then sign in again." }; });
  }
  function nicekey(k) { return k === "pricing" ? "Prices" : "Page: " + (k.slice(5) === "index" ? "Home" : (k.charAt(5).toUpperCase() + k.slice(6)).replace(/-/g, " ")); }
  function recent() {
    if (DEMO) {
      var out = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf("amuwa-demo-cms:") === 0) { try { var v = JSON.parse(localStorage.getItem(k)); out.push({ key: k.slice(15), updated_at: v.at, updated_by: "demo@amuwa.com" }); } catch (e) {} } }
      return Promise.resolve(out.sort(function (a, b) { return a.updated_at < b.updated_at ? 1 : -1; }));
    }
    return sb.from("site_content").select("key,updated_at,updated_by").order("updated_at", { ascending: false }).limit(8).then(function (r) { if (r.error) throw r.error; return r.data || []; });
  }
  function account(m) {
    var idle = idleMin();
    m.innerHTML = '<div class="ad-top"><div><h2>Account</h2><p>Your profile, password and sign-in settings.</p></div></div>' +
      '<div class="ad-acc">' +
      /* profile */
      '<section class="ad-gc ad-prof"><div class="ad-gh"><i class="ad-si c-b">' + ic("me") + "</i><h3>Profile</h3></div>" +
      '<div class="ad-profrow"><div class="ad-facewrap" id="acc-face">' + face(me, "lg") + '<button class="ad-camb" type="button" id="acc-photo" aria-label="Change photo">' + ic("cam") + "</button></div>" +
      '<div class="ad-profid"><b id="acc-nm">' + esc(me.name || "Add your name") + "</b><small>" + esc(me.email) + '</small><span class="pill s-converted">Admin</span></div></div>' +
      '<div class="ad-row" style="margin:4px 0 14px"><button class="ad-btn ghost sm" type="button" id="acc-photo2">Change photo</button>' + (me.avatar ? '<button class="ad-btn ghost sm" type="button" id="acc-rmphoto">Remove photo</button>' : "") + "</div>" +
      '<label class="ad-f"><span>Your name (shown in the menu)</span><input class="ad-in" id="acc-name" maxlength="60" autocomplete="name" value="' + esc(me.name) + '" placeholder="For example: Devang Patil"></label>' +
      '<label class="ad-f"><span>Email (used to sign in)</span><input class="ad-in" value="' + esc(me.email) + '" disabled></label>' +
      '<button class="ad-btn sm" type="button" id="acc-savename">Save name</button></section>' +
      /* password */
      '<section class="ad-gc"><div class="ad-gh"><i class="ad-si c-v">' + ic("lock") + "</i><h3>Change password</h3></div>" +
      '<form id="acc-pw" autocomplete="on" novalidate><input type="email" autocomplete="username" value="' + esc(me.email) + '" hidden>' +
      '<label class="ad-f"><span>Current password</span><span class="ad-pwf"><input class="ad-in" name="cur" type="password" autocomplete="current-password" required><button type="button" class="ad-eye" aria-label="Show password">' + ic("eye") + "</button></span></label>" +
      '<label class="ad-f"><span>New password</span><span class="ad-pwf"><input class="ad-in" name="nw" type="password" autocomplete="new-password" minlength="10" required><button type="button" class="ad-eye" aria-label="Show password">' + ic("eye") + "</button></span></label>" +
      '<div class="ad-meter" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="ad-hint" id="acc-str">At least 10 characters. Mix capitals, small letters, numbers and a symbol.</p>' +
      '<label class="ad-f"><span>Type the new password again</span><span class="ad-pwf"><input class="ad-in" name="nw2" type="password" autocomplete="new-password" required><button type="button" class="ad-eye" aria-label="Show password">' + ic("eye") + "</button></span></label>" +
      '<button class="ad-btn sm" type="submit">Change password</button><p class="ad-msg" role="alert"></p></form></section>' +
      /* change email */
      '<section class="ad-gc"><div class="ad-gh"><i class="ad-si c-b">' + ic("mail") + "</i><h3>Change email</h3></div>" +
      '<form id="acc-em" novalidate><p class="ad-hint">You sign in with <b>' + esc(me.email) + "</b>.</p>" +
      (me.newEmail ? '<p class="ad-pending">Waiting for confirmation of <b>' + esc(me.newEmail) + "</b>. Click the link in the email (check spam too).</p>" : "") +
      '<label class="ad-f"><span>New email</span><input class="ad-in" name="nem" type="email" autocomplete="email" inputmode="email" placeholder="name@company.com" required></label>' +
      '<label class="ad-f"><span>Current password</span><span class="ad-pwf"><input class="ad-in" name="cur" type="password" autocomplete="current-password" required><button type="button" class="ad-eye" aria-label="Show password">' + ic("eye") + "</button></span></label>" +
      '<button class="ad-btn sm" type="submit">Send confirmation link</button><p class="ad-msg" role="alert"></p>' +
      '<p class="ad-hint" style="margin-top:10px">Supabase emails a link to your current and your new address. Your email changes once the links are clicked; until then, keep signing in with your current email.</p></form></section>' +
      /* sign-in and safety */
      '<section class="ad-gc"><div class="ad-gh"><i class="ad-si c-g">' + ic("shield") + "</i><h3>Sign-in and safety</h3></div>" +
      '<dl class="ad-dl"><dt>Last sign-in</dt><dd>' + (me.last ? when(me.last) : "Now") + "</dd><dt>Account since</dt><dd>" + (me.created ? when(me.created) : "") + "</dd><dt>This tab</dt><dd>Signed out when you close it</dd></dl>" +
      '<label class="ad-f"><span>Sign me out after no activity for</span><select class="ad-in" id="acc-idle"><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60">1 hour</option></select></label>' +
      '<div class="ad-row"><button class="ad-btn ghost sm" type="button" id="acc-out">Sign out</button><button class="ad-btn danger sm" type="button" id="acc-outall">Sign out on all devices</button></div></section>' +
      /* recent changes */
      '<section class="ad-gc"><div class="ad-gh"><i class="ad-si c-o">' + ic("clock") + "</i><h3>Recent website changes</h3></div><div id=\"acc-recent\" class=\"ad-recent\"><p class=\"ad-hint\">Loading…</p></div></section>" +
      /* quick links */
      '<section class="ad-gc"><div class="ad-gh"><i class="ad-si c-r">' + ic("link") + "</i><h3>Quick links</h3></div><div class=\"ad-links\">" +
      [["Open the website", "/"], ["Pricing page", "/pricing.html"], ["Contact page", "/contact-us.html"], ["Supabase dashboard", "https://supabase.com/dashboard/project/wmearxeriwwhtdgidlnl"]].map(function (l) { return '<a class="ad-link" href="' + esc(l[1]) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(l[0]) + "</span><i>↗</i></a>"; }).join("") +
      '</div><p class="ad-hint" style="margin-top:12px">Forgot your password? In Supabase: Authentication, Users, your account, Send password recovery.</p></section>' +
      "</div>";
    $("#acc-idle").value = String(idle);
    $("#acc-idle").addEventListener("change", function () { try { localStorage.setItem("amuwa-admin-idle", this.value); } catch (e) {} IDLE_MS = +this.value * 60000; poke(); toast("You will be signed out after " + this.options[this.selectedIndex].text + " without activity"); });
    /* photo */
    var pick = function () { var i = document.createElement("input"); i.type = "file"; i.accept = "image/jpeg,image/png,image/webp"; i.addEventListener("change", function () { if (!i.files[0]) return; avatarFrom(i.files[0]).then(function (d) { return saveProfile({ avatar: d }).then(function () { me.avatar = d; refreshMe(); account(m); toast("Photo updated"); }); }).catch(function (e) { toast(String(e && e.message || e)); }); }); i.click(); };
    $("#acc-photo").addEventListener("click", pick); $("#acc-photo2").addEventListener("click", pick);
    var rm = $("#acc-rmphoto"); if (rm) rm.addEventListener("click", function () { saveProfile({ avatar: null }).then(function () { me.avatar = ""; refreshMe(); account(m); toast("Photo removed"); }).catch(function (e) { toast(String(e && e.message || e)); }); });
    $("#acc-savename").addEventListener("click", function () {
      var v = $("#acc-name").value.replace(/\s+/g, " ").trim().slice(0, 60), b = this; b.disabled = true;
      saveProfile({ display_name: v || null }).then(function () { me.name = v; refreshMe(); $("#acc-nm").textContent = v || "Add your name"; toast("Name saved"); }).catch(function (e) { toast(String(e && e.message || e)); }).then(function () { b.disabled = false; });
    });
    /* password */
    $$(".ad-eye", m).forEach(function (b) { b.addEventListener("click", function () { var i = b.previousElementSibling, show = i.type === "password"; i.type = show ? "text" : "password"; b.setAttribute("aria-label", show ? "Hide password" : "Show password"); b.classList.toggle("on", show); }); });
    var f = $("#acc-pw"), msg = $(".ad-msg", f), bars = $$(".ad-meter i", f), words = ["Too short", "Weak", "Fair", "Good", "Strong"];
    f.nw.addEventListener("input", function () { var s = strength(f.nw.value); bars.forEach(function (b, i) { b.className = i < s ? "on s" + s : ""; }); $("#acc-str").textContent = f.nw.value ? words[s] + (/password|amuwa|12345|qwerty/i.test(f.nw.value) ? ". Avoid easy words like amuwa, password or 12345." : s < 3 ? ". Make it longer, or add numbers and a symbol." : ".") : "At least 10 characters. Mix capitals, small letters, numbers and a symbol."; });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); msg.className = "ad-msg"; msg.textContent = "";
      var cur = f.cur.value, nw = f.nw.value, btn = $("button[type=submit]", f);
      if (!cur) { msg.textContent = "Type your current password."; f.cur.focus(); return; }
      if (strength(nw) < 2) { msg.textContent = "Choose a stronger new password (at least 10 characters, with numbers or a symbol)."; f.nw.focus(); return; }
      if (nw !== f.nw2.value) { msg.textContent = "The two new passwords are not the same."; f.nw2.focus(); return; }
      if (nw === cur) { msg.textContent = "The new password must be different from the current one."; return; }
      btn.disabled = true; btn.textContent = "Changing…";
      var done = function () { f.reset(); bars.forEach(function (b) { b.className = ""; }); $("#acc-str").textContent = "At least 10 characters. Mix capitals, small letters, numbers and a symbol."; msg.className = "ad-msg ok"; msg.textContent = "Password changed. Use the new one next time you sign in."; toast("Password changed"); };
      var end = function () { btn.disabled = false; btn.textContent = "Change password"; };
      if (DEMO) { setTimeout(function () { done(); end(); }, 500); return; }
      /* check the current password first, so someone at an unlocked screen cannot change it */
      sb.auth.signInWithPassword({ email: me.email, password: cur }).then(function (r) {
        if (r.error) { msg.textContent = /invalid/i.test(r.error.message) ? "Your current password is wrong." : r.error.message; return; }
        return sb.auth.updateUser({ password: nw }).then(function (u) { if (u.error) { msg.textContent = /different/i.test(u.error.message) ? "The new password must be different from the current one." : u.error.message; return; } done(); });
      }).catch(function (x) { msg.textContent = (x && x.message) || "Could not change the password."; }).then(end);
    });
    /* change email */
    var fe = $("#acc-em"), em = $(".ad-msg", fe);
    fe.addEventListener("submit", function (e) {
      e.preventDefault(); em.className = "ad-msg"; em.textContent = "";
      var nem = fe.nem.value.trim().toLowerCase(), cur = fe.cur.value, b = $("button[type=submit]", fe);
      if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(nem)) { em.textContent = "Enter a valid email address, for example name@company.com."; fe.nem.focus(); return; }
      if (nem === String(me.email).toLowerCase()) { em.textContent = "That is already your email."; return; }
      if (!cur) { em.textContent = "Type your current password."; fe.cur.focus(); return; }
      var ok = function () { fe.reset(); em.className = "ad-msg ok"; em.textContent = "Done. Open the confirmation emails sent to " + me.email + " and " + nem + " and click the links. Check spam too."; me.newEmail = nem; toast("Confirmation link sent"); };
      b.disabled = true; b.textContent = "Sending…";
      var end = function () { b.disabled = false; b.textContent = "Send confirmation link"; };
      if (DEMO) { setTimeout(function () { ok(); end(); }, 500); return; }
      sb.auth.signInWithPassword({ email: me.email, password: cur }).then(function (r) {
        if (r.error) { em.textContent = /invalid/i.test(r.error.message) ? "Your current password is wrong." : r.error.message; return; }
        return sb.auth.updateUser({ email: nem }, { emailRedirectTo: location.origin + "/admin/" }).then(function (u) {
          if (!u.error) return ok();
          var m = u.error.message || "";
          em.textContent = /not authori[sz]ed/i.test(m) ? "Supabase can't email " + nem + " yet. Add that address to your Supabase team (Organization settings, Team), or set up your own email sending (custom SMTP), then try again."
            : /rate|too many|seconds/i.test(m) ? "Supabase has sent too many emails for now. Please try again in an hour."
            : /already|registered|exists/i.test(m) ? "That email is already used by another account."
            : m;
        });
      }).catch(function (x) { em.textContent = (x && x.message) || "Could not send the link."; }).then(end);
    });
    /* sign out */
    $("#acc-out").addEventListener("click", function () { if (DEMO) { toast("Demo: no real login"); return; } sb.auth.signOut().then(function () { renderLogin("You are signed out."); }); });
    var all = $("#acc-outall");
    all.addEventListener("click", function () {
      if (DEMO) { toast("Demo: no real login"); return; }
      if (!all.dataset.sure) { all.dataset.sure = "1"; all.textContent = "Click again to sign out everywhere"; setTimeout(function () { if (all.isConnected) { all.dataset.sure = ""; all.textContent = "Sign out on all devices"; } }, 4000); return; }
      sb.auth.signOut({ scope: "global" }).then(function () { renderLogin("You are signed out on all devices."); });
    });
    /* recent changes */
    recent().then(function (rows) {
      var el = $("#acc-recent"); if (!el) return;
      el.innerHTML = rows.length ? rows.map(function (r) { return '<div class="ad-chgrow"><span><b>' + esc(nicekey(r.key)) + "</b><small>" + esc(when(r.updated_at)) + (r.updated_by ? " · " + esc(r.updated_by) : "") + "</small></span></div>"; }).join("") : '<p class="ad-hint">No changes saved from the admin panel yet.</p>';
    }).catch(function () { var el = $("#acc-recent"); if (el) el.innerHTML = '<p class="ad-hint">Could not load the list.</p>'; });
  }

  /* ---------- start ---------- */
  if (DEMO) { me = demoMe(); renderApp(); return; }
  sb.auth.getSession().then(function (s) {
    if (!s.data.session) { renderLogin(); return; }
    checkAdmin();
  });
})();
