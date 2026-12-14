/* Amuwa admin panel (amuwa.com/admin)
   Login with email + password, then the two-step code from an authenticator app (MFA).
   The database only shows leads to a listed admin who has passed the code (supabase/admin.sql).
   The login is kept in this browser tab only (sessionStorage) and ends after 30 minutes without activity.
   Add ?demo=1 to the address to see the panel with sample data, without logging in. */
(function () {
  "use strict";
  var C = window.AMUWA_CONFIG || {}, URL_ = String(C.SUPABASE_URL || "").replace(/\/+$/, ""), KEY = C.SUPABASE_KEY;
  var DEMO = /[?&]demo=1\b/.test(location.search) || !URL_ || !KEY;
  var app = document.getElementById("app"), sb = null, me = null;
  var IDLE_MS = 30 * 60 * 1000, idleT = null;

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
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + "</svg>"; }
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
  var state = { view: "leads", tab: "enq", rows: {}, more: {}, q: "", status: "", days: "all", open: null };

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
  function poke() { clearTimeout(idleT); idleT = setTimeout(function () { if (sb) sb.auth.signOut().then(function () { renderLogin("You were signed out after 30 minutes without activity."); }); }, IDLE_MS); }
  ["click", "keydown", "pointermove", "scroll"].forEach(function (ev) { addEventListener(ev, function () { if (me) poke(); }, { passive: true }); });

  /* ---------- 1. login ---------- */
  function renderLogin(msg) {
    me = null;
    app.innerHTML = '<main class="ad-auth"><form class="ad-card" id="f-login" novalidate>' + brand("Admin panel") +
      '<h1>Sign in</h1><p class="lead">For the Amuwa team only.</p>' +
      '<label class="ad-f"><span>Email</span><input class="ad-in" name="email" type="email" autocomplete="username" required></label>' +
      '<label class="ad-f"><span>Password</span><input class="ad-in" name="password" type="password" autocomplete="current-password" required></label>' +
      '<button class="ad-btn full" type="submit">Continue</button><p class="ad-msg" role="alert">' + esc(msg || "") + "</p></form></main>";
    var f = $("#f-login"); f.email.focus();
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var btn = $("button", f), m = $(".ad-msg", f);
      m.textContent = ""; btn.disabled = true;
      sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value }).then(function (r) {
        btn.disabled = false;
        if (r.error) { m.textContent = /invalid/i.test(r.error.message) ? "Email or password is wrong." : r.error.message; return; }
        afterPassword();
      });
    });
  }

  /* ---------- 2. two-step code ---------- */
  function afterPassword() {
    sb.auth.mfa.listFactors().then(function (r) {
      var f = (r.data && r.data.totp || []).filter(function (x) { return x.status === "verified"; })[0];
      if (f) renderCode(f.id); else enroll();
    });
  }
  function enroll() {
    sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "Amuwa admin " + new Date().toISOString().slice(0, 10) }).then(function (r) {
      if (r.error) { renderLogin(r.error.message); return; }
      var t = r.data.totp, qr = String(t.qr_code || "");
      /* Supabase sends "data:image/svg+xml;utf-8,<svg…>" with the picture unencoded; re-encode it so every browser shows it */
      if (/^data:image\/svg\+xml/.test(qr)) { var svg = qr; while (/^data:/.test(svg)) svg = svg.slice(svg.indexOf(",") + 1); try { if (/%3C/i.test(svg.slice(0, 6))) svg = decodeURIComponent(svg); } catch (e) {} qr = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); }
      app.innerHTML = '<main class="ad-auth"><form class="ad-card" id="f-code" novalidate>' + brand("Two-step login, one-time setup") +
        '<h1>Protect your login</h1><ol class="ad-steps"><li>Open Google Authenticator or Microsoft Authenticator on your phone.</li><li>Tap <b>+</b> and scan this code.</li><li>Type the 6-digit number it shows.</li></ol>' +
        '<div class="ad-qr"><img alt="QR code for your authenticator app" src="' + esc(qr) + '"></div>' +
        '<p class="lead" style="margin-bottom:6px">Can\'t scan? Type this key in the app:</p><p class="ad-secret">' + esc(t.secret) + "</p>" +
        '<label class="ad-f"><span>6-digit code</span><input class="ad-in ad-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label>' +
        '<button class="ad-btn full" type="submit">Turn on and continue</button><p class="ad-msg" role="alert"></p></form></main>';
      bindCode(r.data.id);
    });
  }
  function renderCode(factorId) {
    app.innerHTML = '<main class="ad-auth"><form class="ad-card" id="f-code" novalidate>' + brand("Two-step login") +
      '<h1>Enter your code</h1><p class="lead">Open your authenticator app and type the 6-digit code for Amuwa.</p>' +
      '<label class="ad-f"><span>6-digit code</span><input class="ad-in ad-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label>' +
      '<button class="ad-btn full" type="submit">Sign in</button><p class="ad-msg" role="alert"></p>' +
      '<button class="ad-btn ghost full" type="button" id="b-back" style="margin-top:8px">Use another account</button></form></main>';
    $("#b-back").addEventListener("click", function () { sb.auth.signOut().then(function () { renderLogin(); }); });
    bindCode(factorId);
  }
  function bindCode(factorId) {
    var f = $("#f-code"); f.code.focus();
    f.code.addEventListener("input", function () { f.code.value = f.code.value.replace(/\D/g, "").slice(0, 6); });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var btn = $("button[type=submit]", f), m = $(".ad-msg", f);
      if (f.code.value.length !== 6) { m.textContent = "Type the 6 digits."; return; }
      btn.disabled = true; m.textContent = "";
      sb.auth.mfa.challengeAndVerify({ factorId: factorId, code: f.code.value }).then(function (r) {
        btn.disabled = false;
        if (r.error) { m.textContent = "That code didn't work. Wait for a new code and try again."; f.code.value = ""; f.code.focus(); return; }
        checkAdmin();
      });
    });
  }
  function checkAdmin() {
    sb.auth.getUser().then(function (u) {
      var user = u.data && u.data.user; if (!user) { renderLogin(); return; }
      sb.from("admins").select("user_id").eq("user_id", user.id).maybeSingle().then(function (r) {
        if (!r.data) { sb.auth.signOut().then(function () { renderLogin("This account is not an Amuwa admin."); }); return; }
        me = { email: user.email }; poke(); renderApp();
      });
    });
  }

  /* ---------- 3. the panel ---------- */
  function renderApp() {
    var nav = [["leads", "Leads", "leads"], ["prices", "Prices", "price", 1], ["pages", "Pages & text", "pages", 1], ["blog", "Blogs", "blog", 1], ["account", "Account", "me"]];
    app.innerHTML = '<div class="ad-shell"><aside class="ad-side" aria-label="Admin menu">' + brand() +
      nav.map(function (n) { return '<button class="ad-nav" type="button" data-view="' + n[0] + '"' + (state.view === n[0] ? ' aria-current="page"' : "") + ">" + ic(n[2]) + "<span>" + n[1] + "</span>" + (n[3] ? '<span class="soon">Next</span>' : "") + "</button>"; }).join("") +
      '<div class="grow"></div><div class="ad-me"><b>' + esc(me ? me.email : "demo@amuwa.com") + "</b>Signed in" + (DEMO ? " (demo)" : ", two-step login on") + "</div></aside>" +
      '<main class="ad-main" id="main"></main></div><div class="ad-scrim"></div><aside class="ad-drawer" aria-hidden="true" aria-label="Details"></aside>';
    $$(".ad-nav").forEach(function (b) { b.addEventListener("click", function () { state.view = b.dataset.view; $$(".ad-nav").forEach(function (x) { x.removeAttribute("aria-current"); }); b.setAttribute("aria-current", "page"); show(); }); });
    $(".ad-scrim").addEventListener("click", closeDrawer);
    addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
    show();
  }
  function show() {
    var m = $("#main");
    if (state.view === "leads") return leads(m);
    if (state.view === "account") return account(m);
    var t = { prices: ["Prices and services", "Change plan prices and add or hide services. The pricing page updates the moment you save."],
              pages: ["Pages and text", "Click any heading, paragraph, button or picture on any page to change it. Changes are live the moment you save."],
              blog: ["Blogs and new pages", "Write blog posts and new pages with pictures. They appear on the website the moment you publish."] }[state.view];
    m.innerHTML = '<div class="ad-top"><div><h2>' + t[0] + '</h2><p>Coming in the next part of the admin panel.</p></div></div><div class="ad-soon"><h3>Being built next</h3><p>' + t[1] + "</p></div>";
  }

  /* ----- leads ----- */
  function leads(m) {
    m.innerHTML = '<div class="ad-top"><div><h2>Leads</h2><p>Every form on the website, newest first. Times are India time.</p></div>' +
      '<div style="display:flex;gap:8px"><button class="ad-btn ghost sm" type="button" id="b-refresh">Refresh</button><button class="ad-btn sm" type="button" id="b-export">Export to Excel (CSV)</button></div></div>' +
      '<div class="ad-stats" id="stats">' + ["New leads waiting", "Today", "Last 7 days", "New CVs"].map(function (l) { return '<div class="ad-stat"><small>' + l + "</small><b>…</b></div>"; }).join("") + "</div>" +
      '<div class="ad-tabs" role="tablist">' + Object.keys(TABS).map(function (k) { return '<button class="ad-tab" role="tab" type="button" data-tab="' + k + '" aria-selected="' + (state.tab === k) + '">' + TABS[k].label + "<em></em></button>"; }).join("") + "</div>" +
      '<div class="ad-tools"><label class="sr" for="q">Search</label><input class="ad-in ad-search" id="q" type="search" placeholder="Search name, phone, email, message…" value="' + esc(state.q) + '">' +
      '<label class="sr" for="fs">Status</label><select class="ad-in" id="fs"></select>' +
      '<label class="sr" for="fd">Period</label><select class="ad-in" id="fd"><option value="all">All time</option><option value="1">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></div>' +
      '<div class="ad-box" id="list"><div class="ad-empty">Loading…</div></div>';
    $("#fd").value = state.days;
    $$(".ad-tab").forEach(function (b) { b.addEventListener("click", function () { state.tab = b.dataset.tab; state.status = ""; $$(".ad-tab").forEach(function (x) { x.setAttribute("aria-selected", x === b); }); fillStatus(); load(); }); });
    $("#q").addEventListener("input", function () { state.q = this.value; draw(); });
    $("#fs").addEventListener("change", function () { state.status = this.value; draw(); });
    $("#fd").addEventListener("change", function () { state.days = this.value; draw(); });
    $("#b-refresh").addEventListener("click", function () { state.rows = {}; stats(); load(); });
    $("#b-export").addEventListener("click", exportCsv);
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
    list.innerHTML = '<table class="ad-table"><thead><tr><th>Received</th><th>Name</th><th>' + (state.tab === "partners" ? "Partnership" : state.tab === "cvs" ? "Applying for" : state.tab === "news" ? "Topic" : "Interested in") + "</th><th>Status</th></tr></thead><tbody>" +
      rows.map(function (r, i) { return '<tr data-i="' + i + '"><td>' + when(r.received_at) + "</td><td><b>" + esc(T.title(r)) + "</b>" + imp(r) + "<small>" + esc(T.sub(r)) + '</small></td><td class="clip">' + esc(T.what(r)) + "</td><td>" + pill(r) + "</td></tr>"; }).join("") + "</tbody></table>" +
      '<div class="ad-cards">' + rows.map(function (r, i) { return '<button class="ad-cardrow" type="button" data-i="' + i + '"><span class="r1"><b>' + esc(T.title(r)) + "</b>" + pill(r) + "</span><small>" + esc(T.sub(r)) + "</small><small>" + esc(T.what(r)) + " · " + when(r.received_at) + "</small></button>"; }).join("") + "</div>" +
      (state.more[state.tab] ? '<div class="ad-more"><button class="ad-btn ghost sm" type="button" id="b-more">Load older entries</button></div>' : "");
    $$("[data-i]", list).forEach(function (el) { el.addEventListener("click", function () { openDrawer(rows[+el.dataset.i]); }); });
    var more = $("#b-more"); if (more) more.addEventListener("click", function () { load(true); });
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
  function deleteLead(r) {
    var T = TABS[state.tab];
    var gone = function () { state.rows[state.tab] = (state.rows[state.tab] || []).filter(function (x) { return x.id !== r.id; }); closeDrawer(); draw(); stats(); toast("Deleted"); };
    if (DEMO) { gone(); return; }
    sb.from(T.table).delete().eq("id", r.id).then(function (res) {
      if (res.error) { toast("Could not delete: " + res.error.message); return; }
      if (state.tab === "cvs" && r.cv_path) sb.storage.from("cvs").remove([r.cv_path]);
      gone();
    });
  }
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
  function account(m) {
    m.innerHTML = '<div class="ad-top"><div><h2>Account</h2><p>' + esc(me ? me.email : "demo@amuwa.com") + "</p></div></div>" +
      '<div class="ad-soon"><h3>Security</h3><p>Two-step login is on. Each login needs your password and the 6-digit code from your authenticator app. ' +
      "You are signed out automatically after 30 minutes without activity, and when you close this tab.</p>" +
      '<p>To change your password: Supabase dashboard, Authentication, Users, your account, Send password recovery.</p>' +
      '<button class="ad-btn danger" type="button" id="b-out">Sign out</button></div>';
    $("#b-out").addEventListener("click", function () { if (DEMO) { toast("Demo: no real login"); return; } sb.auth.signOut().then(function () { renderLogin("You are signed out."); }); });
  }

  /* ---------- start ---------- */
  if (DEMO) { me = { email: "demo@amuwa.com" }; renderApp(); return; }
  sb.auth.getSession().then(function (s) {
    if (!s.data.session) { renderLogin(); return; }
    sb.auth.mfa.getAuthenticatorAssuranceLevel().then(function (a) {
      if (a.data && a.data.currentLevel === "aal2") checkAdmin(); else afterPassword();
    });
  });
})();
