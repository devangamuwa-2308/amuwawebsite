/* Amuwa admin panel: change the website.
   - Prices: every service, plan and price on pricing.html (saved as site_content "pricing").
   - Pages & photos: click any text or photo on any page to change, replace, hide or add (saved as site_content "page:<name>").
   The website reads these with js/cms.js. Changes are live the moment you save. Loaded before admin.js. */
(function () {
  "use strict";
  window.AmuwaContent = function (X) {
    var esc = X.esc, $ = X.$, $$ = X.$$, toast = X.toast, sb = X.sb, DEMO = X.DEMO, URL_ = X.URL_;

    /* ---------- storage: Supabase, or this browser in the demo ---------- */
    function load(key) {
      if (DEMO) { try { var v = JSON.parse(localStorage.getItem("amuwa-demo-cms:" + key) || "null"); return Promise.resolve(v ? { value: v.value, updated_at: v.at, updated_by: "demo@amuwa.com" } : null); } catch (e) { return Promise.resolve(null); } }
      return sb.from("site_content").select("value,updated_at,updated_by").eq("key", key).maybeSingle().then(function (r) { if (r.error) throw r.error; return r.data; });
    }
    function mirror(key, value) { try { if (value == null) localStorage.removeItem("amuwa-cms:" + key); else localStorage.setItem("amuwa-cms:" + key, JSON.stringify(value)); } catch (e) {} }   /* so your own browser shows it at once */
    function save(key, value) {
      if (DEMO) { localStorage.setItem("amuwa-demo-cms:" + key, JSON.stringify({ value: value, at: new Date().toISOString() })); mirror(key, value); return Promise.resolve({ updated_at: new Date().toISOString(), updated_by: "demo@amuwa.com" }); }
      return sb.from("site_content").upsert({ key: key, value: value }).select("updated_at,updated_by").single().then(function (r) { if (r.error) throw r.error; mirror(key, value); return r.data; });
    }
    function drop(key) {
      if (DEMO) { localStorage.removeItem("amuwa-demo-cms:" + key); mirror(key, null); return Promise.resolve(); }
      return sb.from("site_content").delete().eq("key", key).then(function (r) { if (r.error) throw r.error; mirror(key, null); });
    }
    function when(v) { var d = new Date(v); return isNaN(d) ? "" : d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); }
    function inr(n) { return n == null || n === "" ? "Custom quote" : "₹" + Math.round(n).toLocaleString("en-IN"); }
    function uid() { var a = new Uint8Array(6); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
    function pageKey(p) { p = String(p || "").replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop().replace(/\.html$/, "").toLowerCase() || "index"; return /^[a-z0-9-]{1,80}$/.test(p) ? p : ""; }
    function clone(o) { return JSON.parse(JSON.stringify(o)); }
    var dirty = null;   /* a function that says whether the open editor has unsaved changes */
    X.isDirty = function () { return dirty ? dirty() : false; };
    addEventListener("beforeunload", function (e) { if (X.isDirty()) { e.preventDefault(); e.returnValue = ""; } });

    /* ---------- photos: checked, resized and re-saved as WebP before upload ---------- */
    function readPhoto(file) {
      return new Promise(function (res, rej) {
        if (!file) return rej("No file chosen.");
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return rej("Please choose a JPG, PNG or WebP photo.");
        if (file.size > 15 * 1024 * 1024) return rej("This photo is larger than 15 MB. Please choose a smaller one.");
        var fr = new FileReader();
        fr.onerror = function () { rej("Could not read this file."); };
        fr.onload = function () {
          var im = new Image();
          im.onerror = function () { rej("This file is not a photo the browser can open."); };
          im.onload = function () {
            var max = 1600, k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
            var c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h);
            var type = "image/webp", data = c.toDataURL(type, 0.84);
            if (data.indexOf("data:image/webp") !== 0) { type = "image/jpeg"; data = c.toDataURL(type, 0.86); }
            c.toBlob(function (b) { if (!b) return rej("Could not prepare the photo."); res({ blob: b, type: type, data: data, w: w, h: h }); }, type, type === "image/webp" ? 0.84 : 0.86);
          };
          im.src = fr.result;
        };
        fr.readAsDataURL(file);
      });
    }
    function uploadPhoto(file, name) {
      return readPhoto(file).then(function (p) {
        if (DEMO) return p.data;   /* the demo keeps the photo in this browser only */
        var d = new Date(), ext = p.type === "image/webp" ? "webp" : "jpg",
          slug = String(name || "photo").toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || "photo",
          path = "img/" + d.getFullYear() + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + uid() + "-" + slug + "." + ext;
        return sb.storage.from("site-media").upload(path, p.blob, { contentType: p.type, cacheControl: "31536000", upsert: false }).then(function (r) {
          if (r.error) throw r.error.message || "Upload failed.";
          return URL_ + "/storage/v1/object/public/site-media/" + path;
        });
      });
    }
    function pickFile(cb) {
      var i = document.createElement("input"); i.type = "file"; i.accept = "image/jpeg,image/png,image/webp";
      i.addEventListener("change", function () { if (i.files[0]) cb(i.files[0]); }); i.click();
    }

    /* =====================================================================
       PRICES
       ===================================================================== */
    var P = { data: null, saved: "", sec: 0, open: -1, meta: null };
    function defaults() {
      return fetch("/js/pricing-runway.js", { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t) {
        var m = t.match(/var SECTIONS=(\[[\s\S]*?\]);\n/); if (!m) throw "Could not read the original prices.";
        return { v: 1, sections: JSON.parse(m[1]) };
      });
    }
    function prices(m) {
      m.innerHTML = '<div class="ad-top"><div><h2>Prices and services</h2><p id="pr-meta">Loading…</p></div>' +
        '<div class="ad-row"><a class="ad-btn ghost sm" href="/pricing.html" target="_blank" rel="noopener">Open pricing page</a><button class="ad-btn ghost sm" type="button" id="pr-reset">Back to original prices</button></div></div>' +
        '<div id="pr-body"><div class="ad-empty">Loading prices…</div></div>' +
        '<div class="ad-savebar" id="pr-bar" hidden><span>You have unsaved changes</span><button class="ad-btn ghost sm" type="button" id="pr-undo">Discard</button><button class="ad-btn sm" type="button" id="pr-save">Save and publish</button></div>';
      dirty = function () { return P.data && JSON.stringify(P.data) !== P.saved; };
      Promise.all([load("pricing"), defaults()]).then(function (v) {
        var row = v[0], def = v[1];
        P.def = def; P.meta = row;
        P.data = row && row.value && Array.isArray(row.value.sections) ? clone(row.value) : clone(def);
        P.saved = JSON.stringify(P.data); P.open = -1; meta(); drawPrices();
      }).catch(function (e) { $("#pr-body").innerHTML = '<div class="ad-empty">Could not load the prices: ' + esc(e && e.message || e) + "</div>"; });
      $("#pr-save").addEventListener("click", savePrices);
      $("#pr-undo").addEventListener("click", function () { P.data = JSON.parse(P.saved); drawPrices(); });
      var rb = $("#pr-reset");
      rb.addEventListener("click", function () {
        if (!P.meta) { toast("The website already shows the original prices"); return; }
        if (!rb.dataset.sure) { rb.dataset.sure = "1"; rb.textContent = "Click again to confirm"; setTimeout(function () { if (rb.isConnected) { rb.dataset.sure = ""; rb.textContent = "Back to original prices"; } }, 4000); return; }
        drop("pricing").then(function () { P.meta = null; P.data = clone(P.def); P.saved = JSON.stringify(P.data); rb.dataset.sure = ""; rb.textContent = "Back to original prices"; meta(); drawPrices(); toast("The original prices are back on the website"); })
          .catch(function (e) { toast("Could not reset: " + (e.message || e)); });
      });
    }
    function meta() { var el = $("#pr-meta"); if (el) el.textContent = P.meta ? "Live on the website · last saved " + when(P.meta.updated_at) + (P.meta.updated_by ? " by " + P.meta.updated_by : "") : "The website shows the original prices. Change anything below, then Save and publish."; }
    function bar() { var b = $("#pr-bar"); if (b) b.hidden = !dirty(); }
    function drawPrices() {
      var body = $("#pr-body"); if (!body || !P.data) return;
      var S = P.data.sections, sec = S[P.sec] || S[0];
      body.innerHTML = '<div class="ad-tabs" role="tablist">' + S.map(function (s, i) { return '<button class="ad-tab" type="button" role="tab" data-s="' + i + '" aria-selected="' + (i === P.sec) + '">' + esc(s.name) + "<em>" + s.items.filter(function (x) { return !x.hide; }).length + "</em></button>"; }).join("") + "</div>" +
        '<div class="ad-box ad-pad"><div class="ad-grid2"><label class="ad-f"><span>Section heading</span><input class="ad-in" data-k="title" maxlength="160" value="' + esc(sec.title) + '"></label>' +
        '<label class="ad-f"><span>Line under the heading</span><input class="ad-in" data-k="sub" maxlength="200" value="' + esc(sec.sub) + '"></label></div></div>' +
        '<div class="ad-svcs">' + sec.items.map(function (it, i) { return svcCard(it, i); }).join("") + "</div>" +
        '<button class="ad-btn ghost full" type="button" id="pr-add">+ Add a new service to ' + esc(sec.name) + "</button>";
      $$(".ad-tab", body).forEach(function (b) { b.addEventListener("click", function () { P.sec = +b.dataset.s; P.open = -1; drawPrices(); }); });
      $$("[data-k]", body.querySelector(".ad-pad")).forEach(function (inp) { inp.addEventListener("input", function () { sec[inp.dataset.k] = inp.value; bar(); }); });
      $$(".ad-svc", body).forEach(function (card) { bindSvc(card, sec, +card.dataset.i); });
      $("#pr-add").addEventListener("click", function () { addService(sec); });
      bar();
    }
    function svcCard(it, i) {
      var open = i === P.open;
      return '<div class="ad-svc' + (it.hide ? " is-hidden" : "") + (open ? " open" : "") + '" data-i="' + i + '">' +
        '<button class="ad-svch" type="button" aria-expanded="' + open + '"><span class="dot" style="background:' + esc(it.col) + '"></span><b>' + esc(it.name) + "</b>" +
        (it.hide ? '<span class="pill s-not-interested">Hidden</span>' : "") + (it.soon ? '<span class="pill s-contacted">' + esc(it.soon) + "</span>" : "") +
        '<small>' + it.plans.map(function (p) { return (p.from ? "From " : "") + inr(p.p); }).join(" · ") + '</small><i class="chev"></i></button>' +
        (open ? svcForm(it) : "") + "</div>";
    }
    function svcForm(it) {
      return '<div class="ad-svcb">' +
        '<div class="ad-grid2"><label class="ad-f"><span>Service name</span><input class="ad-in" data-f="name" maxlength="80" value="' + esc(it.name) + '"></label>' +
        '<label class="ad-f"><span>Label on the name (optional)</span><input class="ad-in" data-f="soon" maxlength="30" placeholder="For example: Coming soon" value="' + esc(it.soon || "") + '"></label></div>' +
        '<label class="ad-f"><span>Short line under the name</span><input class="ad-in" data-f="tag" maxlength="300" value="' + esc(it.tag) + '"></label>' +
        '<div class="ad-plans"><div class="ad-ph"><span>Plan name</span><span>Price (₹)</span><span>Line under the price</span><span>Badge</span><span title="Shows From before the price">From</span><span title="Selected first">Main</span><span></span></div>' +
        it.plans.map(function (p, k) {
          return '<div class="ad-plan" data-k="' + k + '"><input class="ad-in" data-p="n" maxlength="80" aria-label="Plan name" value="' + esc(p.n) + '">' +
            '<input class="ad-in" data-p="p" inputmode="numeric" aria-label="Price in rupees, empty for custom quote" placeholder="Custom" value="' + (p.p == null ? "" : esc(p.p)) + '">' +
            '<input class="ad-in" data-p="u" maxlength="160" aria-label="Line under the price" placeholder="Line under the price" value="' + esc(p.u) + '">' +
            '<input class="ad-in" data-p="badge" maxlength="40" aria-label="Badge" placeholder="Badge (optional)" value="' + esc(p.badge || "") + '">' +
            '<label class="ad-ck"><input type="checkbox" data-p="from"' + (p.from ? " checked" : "") + '><span class="sr">Show From</span></label>' +
            '<label class="ad-ck"><input type="radio" name="best" data-p="best"' + (p.best ? " checked" : "") + '><span class="sr">Main plan</span></label>' +
            '<button class="ad-icon" type="button" data-rm="' + k + '" aria-label="Remove plan"' + (it.plans.length < 2 ? " disabled" : "") + ">✕</button></div>";
        }).join("") + '<button class="ad-btn ghost sm" type="button" data-addplan>+ Add plan</button></div>' +
        '<label class="ad-f"><span>What is included (one per line)</span><textarea class="ad-in" data-f="inc" rows="4">' + esc((it.inc || []).join("\n")) + "</textarea></label>" +
        '<div class="ad-grid2"><label class="ad-f"><span>Small print under the plans</span><input class="ad-in" data-f="note" maxlength="300" value="' + esc(it.note || "") + '"></label>' +
        '<label class="ad-f"><span>Highlighted note (optional)</span><input class="ad-in" data-f="hlnote" maxlength="200" value="' + esc(it.hlnote || "") + '"></label></div>' +
        '<div class="ad-svcf"><button class="ad-btn ghost sm" type="button" data-act="up">Move up</button><button class="ad-btn ghost sm" type="button" data-act="down">Move down</button>' +
        '<button class="ad-btn ghost sm" type="button" data-act="hide">' + (it.hide ? "Show on website" : "Hide from website") + '</button><span class="grow"></span><button class="ad-btn danger sm" type="button" data-act="del">Delete service</button></div></div>';
    }
    function bindSvc(card, sec, i) {
      var it = sec.items[i];
      $(".ad-svch", card).addEventListener("click", function () { P.open = P.open === i ? -1 : i; drawPrices(); var c = $('.ad-svc[data-i="' + i + '"]'); if (c && P.open === i) c.scrollIntoView({ block: "nearest", behavior: "smooth" }); });
      if (P.open !== i) return;
      $$("[data-f]", card).forEach(function (inp) {
        inp.addEventListener("input", function () {
          var f = inp.dataset.f, v = inp.value;
          if (f === "inc") it.inc = v.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
          else if (f === "soon" || f === "hlnote") { if (v.trim()) it[f] = v; else delete it[f]; }
          else it[f] = v;
          if (f === "name") $(".ad-svch b", card).textContent = v;
          bar();
        });
      });
      $$(".ad-plan", card).forEach(function (row) {
        var p = it.plans[+row.dataset.k];
        $$("[data-p]", row).forEach(function (inp) {
          inp.addEventListener(inp.type === "checkbox" || inp.type === "radio" ? "change" : "input", function () {
            var k = inp.dataset.p;
            if (k === "p") { var raw = inp.value.replace(/[^\d]/g, ""); if (inp.value !== raw) inp.value = raw; p.p = raw === "" ? null : Number(raw); }
            else if (k === "from") { if (inp.checked) p.from = 1; else delete p.from; }
            else if (k === "best") { it.plans.forEach(function (q) { delete q.best; }); p.best = 1; }
            else if (k === "badge") { if (inp.value.trim()) p.badge = inp.value; else delete p.badge; }
            else p[k] = inp.value;
            $(".ad-svch small", card).textContent = it.plans.map(function (q) { return (q.from ? "From " : "") + inr(q.p); }).join(" · ");
            bar();
          });
        });
      });
      $$("[data-rm]", card).forEach(function (b) { b.addEventListener("click", function () { var k = +b.dataset.rm, wasBest = it.plans[k].best; it.plans.splice(k, 1); if (wasBest || !it.plans.some(function (q) { return q.best; })) it.plans[0].best = 1; drawPrices(); }); });
      $("[data-addplan]", card).addEventListener("click", function () { it.plans.push({ n: "New plan", p: null, u: "" }); drawPrices(); });
      $$("[data-act]", card).forEach(function (b) {
        b.addEventListener("click", function () {
          var a = b.dataset.act;
          if (a === "up" && i > 0) { sec.items.splice(i - 1, 0, sec.items.splice(i, 1)[0]); P.open = i - 1; }
          else if (a === "down" && i < sec.items.length - 1) { sec.items.splice(i + 1, 0, sec.items.splice(i, 1)[0]); P.open = i + 1; }
          else if (a === "hide") { if (it.hide) delete it.hide; else it.hide = 1; }
          else if (a === "del") {
            if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Click again to delete"; setTimeout(function () { if (b.isConnected) { b.dataset.sure = ""; b.textContent = "Delete service"; } }, 4000); return; }
            sec.items.splice(i, 1); P.open = -1;
          }
          drawPrices();
        });
      });
    }
    function addService(sec) {
      var all = []; P.data.sections.forEach(function (s) { s.items.forEach(function (x) { all.push(x); }); });
      var d = X.drawer('<h3>New service</h3><p>Add it to ' + esc(sec.name) + ".</p>",
        '<label class="ad-f"><span>Service name</span><input class="ad-in" id="ns-name" maxlength="80" placeholder="For example: Google Ads"></label>' +
        '<label class="ad-f"><span>Phone picture and colours, copied from</span><select class="ad-in" id="ns-like">' + all.map(function (x, k) { return '<option value="' + k + '">' + esc(x.name) + "</option>"; }).join("") + "</select></label>" +
        '<label class="ad-f"><span>Price (₹), empty for custom quote</span><input class="ad-in" id="ns-price" inputmode="numeric"></label>' +
        '<label class="ad-f"><span>Line under the price</span><input class="ad-in" id="ns-u" maxlength="160" placeholder="For example: per month"></label>' +
        '<p class="ad-hint">The phone picture on the pricing page is copied from the service you choose. Its three pins can be changed later by your developer.</p>',
        '<button class="ad-btn sm" type="button" id="ns-ok">Add service</button>');
      $("#ns-name", d).focus();
      $("#ns-ok", d).addEventListener("click", function () {
        var name = $("#ns-name", d).value.trim(); if (!name) { $("#ns-name", d).focus(); toast("Type a service name"); return; }
        var like = all[+$("#ns-like", d).value], raw = $("#ns-price", d).value.replace(/[^\d]/g, ""),
          anchor = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "service", used = {};
        all.forEach(function (x) { used[x.anchor] = 1; });
        var a = anchor, n = 2; while (used[a]) a = anchor + "-" + n++;
        sec.items.push({ name: name, anchor: a, screen: like.screen, tone: like.tone, col: like.col, tint: like.tint, ic: like.ic, tag: "", inc: [], note: "", pins: clone(like.pins || []),
          plans: [{ n: "Plan", p: raw === "" ? null : Number(raw), u: $("#ns-u", d).value.trim(), best: 1 }] });
        P.open = sec.items.length - 1; X.closeDrawer(); drawPrices();
        var c = $('.ad-svc[data-i="' + P.open + '"]'); if (c) c.scrollIntoView({ block: "center", behavior: "smooth" });
      });
    }
    function savePrices() {
      var btn = $("#pr-save"), bad = [];
      P.data.sections.forEach(function (s) { s.items.forEach(function (it) { if (!it.name.trim()) bad.push("a service without a name"); it.plans.forEach(function (p) { if (!String(p.n || "").trim()) bad.push(it.name + ": a plan without a name"); }); }); });
      if (bad.length) { toast("Please fix: " + bad[0]); return; }
      btn.disabled = true; btn.textContent = "Saving…";
      save("pricing", P.data).then(function (r) { P.meta = r; P.saved = JSON.stringify(P.data); meta(); bar(); toast("Saved. The pricing page shows the new prices now."); })
        .catch(function (e) { toast("Could not save: " + (e.message || e)); })
        .then(function () { btn.disabled = false; btn.textContent = "Save and publish"; });
    }

    /* =====================================================================
       PAGES & PHOTOS
       ===================================================================== */
    var G = { pages: null, page: "index", edits: [], saved: "[]", meta: null, sel: null, w: null, device: "desktop" };
    var NAMES = { index: "Home", pricing: "Pricing", "contact-us": "Contact us", "about-us": "About us" };
    function nice(k) { return NAMES[k] || (k.charAt(0).toUpperCase() + k.slice(1)).replace(/-/g, " ").replace(/\b(ai|crm|api|rcs|qr|aiqr|sms|faq)\b/gi, function (w) { return w.toUpperCase(); }); }
    function pageList() {
      if (G.pages) return Promise.resolve(G.pages);
      return fetch("/sitemap.xml", { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t) {
        var seen = {}, list = [];
        (t.match(/<loc>[^<]+<\/loc>/g) || []).forEach(function (l) { var k = pageKey(l.replace(/<\/?loc>/g, "").replace(/^https?:\/\/[^/]+/, "")); if (k && !seen[k]) { seen[k] = 1; list.push(k); } });
        var first = ["index", "pricing", "about-us", "contact-us"];
        list.sort(function (a, b) { var ia = first.indexOf(a), ib = first.indexOf(b); if (ia > -1 || ib > -1) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); return nice(a).localeCompare(nice(b)); });
        return (G.pages = list.length ? list : first);
      }).catch(function () { return (G.pages = ["index", "pricing", "about-us", "contact-us"]); });
    }
    function pages(m) {
      m.innerHTML = '<div class="ad-top"><div><h2>Pages and photos</h2><p id="pg-meta">Click any text or photo on the page to change it.</p></div>' +
        '<div class="ad-row"><label class="sr" for="pg-sel">Page</label><select class="ad-in" id="pg-sel"><option>Loading…</option></select>' +
        '<div class="ad-seg" role="group" aria-label="Preview size"><button type="button" data-dev="desktop" aria-pressed="true">Computer</button><button type="button" data-dev="phone" aria-pressed="false">Phone</button></div>' +
        '<a class="ad-btn ghost sm" id="pg-open" target="_blank" rel="noopener">Open page</a></div></div>' +
        '<div class="ad-editor dev-' + G.device + '"><div class="ad-frame"><iframe id="pg-frame" title="Page preview for editing"></iframe><div class="ad-frame-load">Loading page…</div></div>' +
        '<aside class="ad-panel" id="pg-panel" aria-label="Selected item"></aside></div>' +
        '<div class="ad-savebar" id="pg-bar" hidden><span id="pg-count"></span><button class="ad-btn ghost sm" type="button" id="pg-undo">Discard</button><button class="ad-btn sm" type="button" id="pg-save">Save and publish</button></div>';
      dirty = function () { return JSON.stringify(G.edits) !== G.saved; };
      $$("[data-dev]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.dev === G.device); b.addEventListener("click", function () { G.device = b.dataset.dev; $$("[data-dev]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); $(".ad-editor").className = "ad-editor dev-" + G.device; fit(); }); });
      if (window.ResizeObserver) new ResizeObserver(fit).observe($(".ad-frame"));
      $("#pg-save").addEventListener("click", savePage);
      $("#pg-undo").addEventListener("click", function () { G.edits = JSON.parse(G.saved); select(null); reapply(); pgBar(); });
      pageList().then(function (list) {
        var s = $("#pg-sel"); if (!s) return;
        s.innerHTML = list.map(function (k) { return '<option value="' + esc(k) + '">' + esc(nice(k)) + "</option>"; }).join("");
        if (list.indexOf(G.page) < 0) G.page = list[0]; s.value = G.page;
        s.addEventListener("change", function () {
          if (dirty() && !confirm("You have unsaved changes on " + nice(G.page) + ". Leave them without saving?")) { s.value = G.page; return; }
          G.page = s.value; openPage();
        });
        openPage();
      });
    }
    /* "Computer" shows the page as a 1280 px wide screen, scaled down to fit */
    function fit() {
      var fr = $(".ad-frame"), f = $("#pg-frame"); if (!fr || !f) return;
      if (G.device === "desktop") { var s = Math.min(1, fr.clientWidth / 1280); f.style.width = "1280px"; f.style.height = Math.round(fr.clientHeight / s) + "px"; f.style.transform = "scale(" + s + ")"; }
      else { f.style.width = ""; f.style.height = ""; f.style.transform = ""; }
    }
    function url(k) { return "/" + (k === "index" ? "index" : k) + ".html"; }
    function openPage() {
      var f = $("#pg-frame"); if (!f) return;
      G.sel = null; G.w = null; panel(); $(".ad-frame-load").hidden = false;
      $("#pg-open").href = url(G.page);
      load("page:" + G.page).then(function (row) {
        G.meta = row; G.edits = row && row.value && Array.isArray(row.value.edits) ? clone(row.value.edits) : []; G.saved = JSON.stringify(G.edits); pgMeta(); pgBar();
        f.onload = function () { hook(f); };
        fit();
        f.src = url(G.page) + "?cms-edit=1";
      }).catch(function (e) { toast("Could not load this page's changes: " + (e.message || e)); });
    }
    function pgMeta() { var el = $("#pg-meta"); if (el) el.textContent = G.meta ? "Changes live on this page · last saved " + when(G.meta.updated_at) + (G.meta.updated_by ? " by " + G.meta.updated_by : "") : "Click any text or photo on the page to change it."; }
    function pgBar() {
      var b = $("#pg-bar"); if (!b) return;
      b.hidden = !dirty(); $("#pg-count").textContent = "Unsaved changes on " + nice(G.page);
      panel();
    }

    var HOVER_CSS = "html.cms-edit [data-cms-hover]{outline:2px dashed #3B5BC4!important;outline-offset:2px;cursor:pointer}" +
      "html.cms-edit [data-cms-sel]{outline:2px solid #6D3FD0!important;outline-offset:2px;box-shadow:0 0 0 6px rgba(109,63,208,.14)!important}" +
      "html.cms-edit [contenteditable=true]{cursor:text;outline:2px solid #2E9E6B!important;outline-offset:3px;caret-color:#2E9E6B}" +
      "html.cms-edit dialog,html.cms-edit .consent,html.cms-edit .wa-float,html.cms-edit .ag-launch,html.cms-edit #ag-panel,html.cms-edit .ag-hi{display:none!important}html.cms-edit *{scroll-behavior:auto!important}";
    function hook(f) {
      var w = f.contentWindow, d = f.contentDocument;
      if (!w || !w.AmuwaCms || !w.AmuwaCms.map) { $(".ad-frame-load").textContent = "This page cannot be edited here."; return; }
      G.w = w; $(".ad-frame-load").hidden = true;
      var st = d.createElement("style"); st.textContent = HOVER_CSS; d.head.appendChild(st);
      reapply();
      var hov = null;
      d.addEventListener("mouseover", function (e) { var t = target(e.target); if (hov && hov !== t) hov.removeAttribute("data-cms-hover"); hov = t; if (t && !t.isContentEditable) t.setAttribute("data-cms-hover", ""); }, true);
      d.addEventListener("mouseout", function () { if (hov) hov.removeAttribute("data-cms-hover"); hov = null; }, true);
      var stop = function (e) { if (e.target.isContentEditable) return; e.preventDefault(); e.stopPropagation(); };
      ["pointerdown", "mousedown", "touchstart", "dblclick", "submit", "auxclick"].forEach(function (t) { d.addEventListener(t, function (e) { if (e.target.isContentEditable) return; if (t !== "touchstart" && t !== "pointerdown" && t !== "mousedown") e.preventDefault(); e.stopPropagation(); }, { capture: true, passive: false }); });
      d.addEventListener("click", function (e) { if (e.target.isContentEditable) { e.preventDefault(); return; } stop(e); var t = target(e.target); if (t) select(t, true); }, true);
      d.addEventListener("keydown", function (e) {
        var el = e.target; if (!el.isContentEditable) return;
        if (e.key === "Enter") { e.preventDefault(); d.execCommand("insertLineBreak"); }
        if (e.key === "Escape") { e.preventDefault(); finishText(); }
      }, true);
      d.addEventListener("paste", function (e) { if (!e.target.isContentEditable) return; e.preventDefault(); var t = (e.clipboardData || w.clipboardData).getData("text/plain"); d.execCommand("insertText", false, t); }, true);
    }
    function info(el) { return G.w && G.w.AmuwaCms.map.get(el); }
    function textOnly(el) {
      var ok = { B: 1, STRONG: 1, EM: 1, I: 1, U: 1, BR: 1, SPAN: 1, SMALL: 1, SUP: 1, SUB: 1, MARK: 1, A: 1 };
      if (!(el.textContent || "").trim()) return false;
      var all = el.getElementsByTagName("*"); for (var i = 0; i < all.length; i++) if (!ok[all[i].tagName]) return false;
      return true;
    }
    /* plain text you can type into: a heading, paragraph or one link/button; a row of several buttons is a block, not text */
    function editable(el) { return textOnly(el) && el.querySelectorAll("a,button").length <= (/^(A|BUTTON)$/.test(el.tagName) ? 0 : 1); }
    /* what a click means: a photo, the nearest block of plain text, or else the element itself (to hide it or add a photo after it) */
    function target(el) {
      if (!el || el.nodeType !== 1 || !G.w) return null;
      if (el.closest && el.closest("svg")) el = el.closest("svg").parentElement;
      var img = el.tagName === "IMG" ? el : null;
      if (!img && el.tagName === "PICTURE") img = el.querySelector("img");
      if (img && info(img)) return img;
      /* the whole heading or paragraph, not just one word of it: climb while the bigger block is still plain text */
      for (var e = el; e && e !== G.w.document.body; e = e.parentElement) if (info(e) && editable(e)) {
        while (!/^(A|BUTTON)$/.test(e.tagName) && e.parentElement && e.parentElement !== G.w.document.body && info(e.parentElement) && editable(e.parentElement)) e = e.parentElement;
        return e;
      }
      for (e = el; e && e !== G.w.document.body; e = e.parentElement) if (info(e)) return e;
      return null;
    }
    function kind(el) {
      if (!el) return "";
      var t = el.tagName;
      if (t === "IMG") return "Photo";
      if (/^H[1-6]$/.test(t)) return "Heading";
      if (t === "A" || t === "BUTTON") return el.classList.contains("btn") || t === "BUTTON" ? "Button" : "Link";
      if (t === "P") return "Paragraph";
      if (t === "LI") return "List item";
      if (/^(SECTION|HEADER|FOOTER|NAV|ARTICLE)$/.test(t)) return "Section";
      return editable(el) ? "Text" : "Block";
    }
    function editFor(el, t) { var i = info(el); return i && G.edits.filter(function (x) { return x.s === i.s && x.t === t; })[0]; }
    function setEdit(el, t, fields) {
      var i = info(el); if (!i) return;
      var x = editFor(el, t);
      if (!x) { x = { id: uid(), s: i.s, g: i.g, t: t }; G.edits.push(x); }
      Object.keys(fields).forEach(function (k) { x[k] = fields[k]; });
      x.l = label(el, t);
      pgBar();
    }
    function removeEdit(id) { G.edits = G.edits.filter(function (x) { return x.id !== id; }); reapply(); pgBar(); }
    function label(el, t) { var s = (el.getAttribute && el.getAttribute("alt")) || (el.textContent || "").replace(/\s+/g, " ").trim(); s = s.length > 46 ? s.slice(0, 44) + "…" : s; return { text: "Text", href: "Link", img: "Photo replaced", hide: "Hidden", addimg: "Photo added below" }[t] + (s ? ": " + s : ""); }
    function reapply() { if (G.w) { finishText(true); var sel = G.sel; G.w.AmuwaCms.apply({ edits: G.edits }); if (sel) { sel.setAttribute("data-cms-sel", ""); } } }

    function finishText(quiet) {
      var el = G.editing; if (!el) return; G.editing = null;
      el.contentEditable = "false"; el.removeAttribute("contenteditable");
      var before = el.getAttribute("data-cms-before"), now = G.w.AmuwaCms.clean(el.innerHTML); el.removeAttribute("data-cms-before");
      if (now !== before) { setEdit(el, "text", { v: now }); if (!quiet) toast("Text changed. Save and publish when you are ready."); }
    }
    function select(el, fromClick) {
      finishText();
      if (G.sel && G.sel.isConnected) G.sel.removeAttribute("data-cms-sel");
      G.sel = el || null;
      if (el) {
        el.setAttribute("data-cms-sel", ""); el.removeAttribute("data-cms-hover");
        if (fromClick && kind(el) !== "Photo" && editable(el)) startText(el);
      }
      panel();
    }
    function startText(el) {
      el.setAttribute("data-cms-before", G.w.AmuwaCms.clean(el.innerHTML));
      el.contentEditable = "true"; G.editing = el; el.focus();
      try { var r = G.w.document.createRange(); r.selectNodeContents(el); r.collapse(false); var s = G.w.getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) {}
    }
    function panel() {
      var p = $("#pg-panel"); if (!p) return;
      var el = G.sel;
      var list = G.edits.length ? '<div class="ad-chg"><h4>Changes on this page</h4>' + G.edits.map(function (x) { return '<div class="ad-chgrow"><span>' + esc(x.l || x.t) + '</span><button class="ad-icon" type="button" data-undo="' + esc(x.id) + '" aria-label="Undo this change">↺</button></div>'; }).join("") + "</div>" : "";
      if (!el) {
        p.innerHTML = '<div class="ad-pin"><h3>Click anything on the page</h3><ul class="ad-tips"><li><b>Text:</b> click it and type. Press Esc or click elsewhere when done.</li><li><b>Photo:</b> click it to replace it, change its description or remove it.</li><li><b>Section or card:</b> click it to hide it or add a photo below it. Use “Select the bigger area” to pick the whole block.</li><li>Prices on the Pricing page are changed in <b>Prices</b>.</li></ul></div>' + list;
        p.classList.remove("on");
      } else {
        var k = kind(el), links = el.querySelectorAll ? el.querySelectorAll("a") : [], link = el.closest("a") || (links.length === 1 ? links[0] : null), hid = editFor(el, "hide"), isImg = k === "Photo", txt = editable(el) && !isImg;
        p.innerHTML = '<div class="ad-pin"><div class="ad-pinh"><span class="pill s-new">' + k + '</span><button class="ad-x" type="button" id="pe-close" aria-label="Close">' + X.ic("x") + "</button></div>" +
          (txt ? '<p class="ad-hint">' + (G.editing === el ? "Type on the page now. Bold and links are kept. Press Esc when done." : "Click the text on the page to type.") + "</p>" : "") +
          (isImg ? '<div class="ad-thumb"><img alt="" src="' + esc(el.currentSrc || el.src) + '"></div><button class="ad-btn sm full" type="button" id="pe-replace">Replace photo</button>' +
            '<label class="ad-f"><span>Photo description (for Google and screen readers)</span><input class="ad-in" id="pe-alt" maxlength="300" value="' + esc(el.getAttribute("alt") || "") + '"></label>' : "") +
          (link ? '<label class="ad-f"><span>Link goes to</span><input class="ad-in" id="pe-href" maxlength="600" value="' + esc(link.getAttribute("href") || "") + '" placeholder="https://… or contact-us.html"></label>' : "") +
          '<div class="ad-pinacts">' + (txt && G.editing !== el ? '<button class="ad-btn ghost sm" type="button" id="pe-type">Change text</button>' : "") +
          (G.editing === el ? '<button class="ad-btn sm" type="button" id="pe-done">Done</button>' : "") +
          '<button class="ad-btn ghost sm" type="button" id="pe-addimg">Add a photo below</button>' +
          '<button class="ad-btn ghost sm" type="button" id="pe-hide">' + (hid ? "Show again" : isImg ? "Remove photo" : "Hide from website") + "</button>" +
          (el.parentElement && info(el.parentElement) ? '<button class="ad-btn ghost sm" type="button" id="pe-up">Select the bigger area</button>' : "") + "</div></div>" + list;
        p.classList.add("on");
        $("#pe-close", p).addEventListener("click", function () { select(null); });
        var b;
        if ((b = $("#pe-type", p))) b.addEventListener("click", function () { startText(el); panel(); });
        if ((b = $("#pe-done", p))) b.addEventListener("click", function () { finishText(); panel(); });
        if ((b = $("#pe-up", p))) b.addEventListener("click", function () { var u = el.parentElement; while (u && !info(u)) u = u.parentElement; if (u) select(u); });
        if ((b = $("#pe-hide", p))) b.addEventListener("click", function () { if (hid) removeEdit(hid.id); else { setEdit(el, "hide", {}); reapply(); select(null); toast(isImg ? "Photo removed. Save and publish when you are ready." : "Hidden. Save and publish when you are ready."); } });
        if ((b = $("#pe-replace", p))) b.addEventListener("click", function () { pickFile(function (file) { toast("Uploading photo…"); uploadPhoto(file, file.name).then(function (u) { var a = $("#pe-alt"); setEdit(el, "img", { v: u, a: a ? a.value : el.getAttribute("alt") || "" }); reapply(); panel(); toast("Photo replaced. Save and publish when you are ready."); }).catch(function (e) { toast(String(e && e.message || e)); }); }); });
        if ((b = $("#pe-addimg", p))) b.addEventListener("click", function () { pickFile(function (file) { toast("Uploading photo…"); uploadPhoto(file, file.name).then(function (u) { var i = info(el); G.edits.push({ id: uid(), s: i.s, g: i.g, t: "addimg", v: u, a: "", l: label(el, "addimg") }); reapply(); pgBar(); toast("Photo added. Save and publish when you are ready."); }).catch(function (e) { toast(String(e && e.message || e)); }); }); });
        var alt = $("#pe-alt", p); if (alt) alt.addEventListener("change", function () { var x = editFor(el, "img"); if (x) x.a = alt.value; else setEdit(el, "img", { v: el.getAttribute("src"), a: alt.value }); reapply(); pgBar(); });
        var href = $("#pe-href", p); if (href) href.addEventListener("change", function () {
          var v = href.value.trim(); if (!G.w.AmuwaCms.safeUrl(v)) { toast("That link does not look right. Use https://…, a page name like contact-us.html, tel: or mailto:"); return; }
          var target = info(link) ? link : el; setEdit(target, "href", { v: v }); reapply(); toast("Link changed. Save and publish when you are ready.");
        });
      }
      $$("[data-undo]", p).forEach(function (b) { b.addEventListener("click", function () { removeEdit(b.dataset.undo); if (G.sel && !G.sel.isConnected) select(null); }); });
    }
    function savePage() {
      finishText(true);
      var btn = $("#pg-save"); btn.disabled = true; btn.textContent = "Saving…";
      var key = "page:" + G.page, done = function (r) { G.meta = r; G.saved = JSON.stringify(G.edits); pgMeta(); pgBar(); toast("Saved. " + nice(G.page) + " shows the changes now."); };
      (G.edits.length ? save(key, { v: 1, edits: G.edits }) : drop(key).then(function () { return null; }))
        .then(done).catch(function (e) { toast("Could not save: " + (e.message || e)); })
        .then(function () { btn.disabled = false; btn.textContent = "Save and publish"; });
    }

    return { prices: prices, pages: pages, readPhoto: readPhoto, isDirty: X.isDirty, leave: function () { if (G.w) finishText(true); dirty = null; } };
  };
})();
