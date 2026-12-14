/* Amuwa website: shows the text, link and photo changes saved in the admin panel (amuwa.com/admin).
   It runs right after config.js and before the other page scripts, so it sees each page exactly as the HTML wrote it.
   Every change remembers a fingerprint of the original element: if the page's HTML has since changed, that change is
   skipped instead of landing in the wrong place. Changed text keeps only simple formatting (bold, italic, line breaks,
   safe links), so nothing saved here can run code on the page. */
(function () {
  "use strict";
  var C = window.AMUWA_CONFIG || {}, U = String(C.SUPABASE_URL || "").replace(/\/+$/, ""), K = C.SUPABASE_KEY;
  var LS = "amuwa-cms:", d = document;

  /* ---------- shared helpers (the admin panel uses the same ones) ---------- */
  function pageKey(p) {
    try { p = decodeURIComponent(p || ""); } catch (e) {}
    p = p.replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop().replace(/\.html$/, "").toLowerCase();
    p = p || "index";
    return /^[a-z0-9-]{1,80}$/.test(p) ? p : "";
  }
  function hash(s) { var x = 5381; for (var i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return (x >>> 0).toString(36); }
  function sig(el) { return hash(el.tagName + "|" + (el.tagName === "IMG" ? el.getAttribute("src") || "" : el.innerHTML)); }
  function safeUrl(v) {
    v = String(v == null ? "" : v).trim(); if (!v || v.length > 600) return "";
    if (/^#[\w-]*$/.test(v)) return v;
    try { var u = new URL(v, location.href); return /^(https?|mailto|tel):$/.test(u.protocol) ? v : ""; } catch (e) { return ""; }
  }
  function imgUrl(v) {
    v = String(v || "");
    if (U && v.indexOf(U + "/storage/v1/object/public/site-media/") === 0 && !/[\s"'<>]/.test(v)) return v;
    if (!U && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(v)) return v;   /* demo only (no Supabase): photos kept in the browser */
    return /^\/?assets\/[\w\/.-]+\.(webp|jpe?g|png|svg|gif|avif)$/i.test(v) ? v : "";
  }
  var INLINE = { B: 1, STRONG: 1, EM: 1, I: 1, U: 1, BR: 1, SPAN: 1, SMALL: 1, SUP: 1, SUB: 1, MARK: 1, A: 1 };
  function clean(html) {
    var src = new DOMParser().parseFromString("<div>" + String(html || "") + "</div>", "text/html").body.firstChild, out = d.createElement("div");
    (function walk(from, to) {
      Array.prototype.forEach.call(from ? from.childNodes : [], function (n) {
        if (n.nodeType === 3) { to.appendChild(d.createTextNode(n.nodeValue)); return; }
        if (n.nodeType !== 1) return;
        if (!INLINE[n.tagName]) { walk(n, to); return; }
        var e = d.createElement(n.tagName), c = n.getAttribute("class");
        if (c && /^[\w -]{1,120}$/.test(c)) e.setAttribute("class", c);
        if (n.tagName === "A") { var h = safeUrl(n.getAttribute("href")); if (h) e.setAttribute("href", h); if (n.getAttribute("target") === "_blank") { e.setAttribute("target", "_blank"); e.setAttribute("rel", "noopener"); } }
        walk(n, e); to.appendChild(e);
      });
    })(src, out);
    return out.innerHTML;
  }
  /* path from the nearest unique id (or body), counting same-tag siblings: the same on every load of the same HTML */
  function path(el) {
    var parts = [];
    while (el && el !== d.body && el.nodeType === 1) {
      if (el.id && /^[A-Za-z][\w-]*$/.test(el.id) && d.querySelectorAll("#" + el.id).length === 1) { parts.unshift("#" + el.id); return parts.join(">"); }
      var i = 1, s = el; while ((s = s.previousElementSibling)) if (s.tagName === el.tagName) i++;
      parts.unshift(el.tagName.toLowerCase() + ":nth-of-type(" + i + ")"); el = el.parentElement;
    }
    parts.unshift("body"); return parts.join(">");
  }
  function find(sel) { try { return d.querySelector(sel); } catch (e) { return null; } }

  /* ---------- applying changes ---------- */
  var undo = [];   /* how to put back what we changed, if newer changes arrive while the page is open */
  function restore() { while (undo.length) { try { undo.pop()(); } catch (e) {} } }
  function apply(data) {
    var edits = data && Array.isArray(data.edits) ? data.edits.slice(0, 2000) : [], plan = [];
    /* check every fingerprint first, then change: so a change inside a block does not break the check of the block */
    edits.forEach(function (x) { if (!x || typeof x.s !== "string") return; var el = find(x.s), m = api.map && api.map.get(el); if (el && (!x.g || (m ? m.g : sig(el)) === x.g)) plan.push([x, el]); });
    var order = { text: 0, href: 1, img: 2, addimg: 3, hide: 4 };
    plan.sort(function (a, b) { return (order[a[0].t] || 0) - (order[b[0].t] || 0); });
    plan.forEach(function (p) {
      var x = p[0], el = p[1];
      if (x.t === "text" && typeof x.v === "string") { var old = el.innerHTML; el.innerHTML = clean(x.v); undo.push(function () { el.innerHTML = old; }); }
      else if (x.t === "href") { el = find(x.s) || el; var h = safeUrl(x.v), oh = el.getAttribute("href");   /* found again: a text change may have rebuilt this link */ if (h) { el.setAttribute("href", h); undo.push(function () { el.setAttribute("href", oh); }); } }
      else if (x.t === "img" && el.tagName === "IMG") {
        var u = imgUrl(x.v); if (!u) return;
        var before = { src: el.getAttribute("src"), srcset: el.getAttribute("srcset"), sizes: el.getAttribute("sizes"), alt: el.getAttribute("alt"), of: el.style.objectFit },
          pic = el.parentElement && el.parentElement.tagName === "PICTURE" ? el.parentElement : null,
          sources = pic ? Array.prototype.slice.call(pic.querySelectorAll("source")) : [];
        sources.forEach(function (s) { s.remove(); });
        el.removeAttribute("srcset"); el.removeAttribute("sizes"); el.setAttribute("src", u); el.style.objectFit = "cover";
        if (typeof x.a === "string") el.setAttribute("alt", x.a.slice(0, 300));
        undo.push(function () { sources.forEach(function (s) { pic.insertBefore(s, el); }); ["src", "srcset", "sizes", "alt"].forEach(function (k) { if (before[k] == null) el.removeAttribute(k); else el.setAttribute(k, before[k]); }); el.style.objectFit = before.of; });
      }
      else if (x.t === "addimg") {
        var v = imgUrl(x.v); if (!v) return;
        var f = d.createElement("figure"), im = d.createElement("img");
        if (!d.getElementById("cms-fig-css")) { var st = d.createElement("style"); st.id = "cms-fig-css"; st.textContent = ".cms-fig{margin:18px 0}.cms-fig img{display:block;width:100%;max-width:720px;height:auto;border-radius:16px;margin:0 auto}"; d.head.appendChild(st); }
        f.className = "cms-fig"; im.src = v; im.alt = typeof x.a === "string" ? x.a.slice(0, 300) : ""; im.loading = "lazy"; im.decoding = "async";
        f.appendChild(im); el.parentNode.insertBefore(f, el.nextSibling); undo.push(function () { f.remove(); });
      }
      else if (x.t === "hide") { var od = el.style.getPropertyValue("display"), op = el.style.getPropertyPriority("display"); el.style.setProperty("display", "none", "important"); el.setAttribute("data-cms-hidden", ""); undo.push(function () { el.style.setProperty("display", od, op); el.removeAttribute("data-cms-hidden"); }); }
    });
    return plan.length;
  }

  var api = window.AmuwaCms = { pageKey: pageKey, hash: hash, sig: sig, path: path, clean: clean, safeUrl: safeUrl, imgUrl: imgUrl, apply: function (x) { restore(); return apply(x); }, page: pageKey(location.pathname) };

  /* ---------- edit mode: only inside the admin panel's preview ---------- */
  var edit = false;
  if (/[?&]cms-edit=1\b/.test(location.search) && window.parent !== window) {
    try { edit = parent.location.origin === location.origin && /^\/admin(\/|$)/.test(parent.location.pathname); } catch (e) { edit = false; }
  }
  if (edit) {
    /* fingerprint every element now, before any other script touches the page */
    var map = new WeakMap(), skip = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1, LINK: 1, META: 1 };
    Array.prototype.forEach.call(d.body.getElementsByTagName("*"), function (el) {
      if (skip[el.tagName] || el.closest("svg") && el.tagName.toLowerCase() !== "svg") return;
      map.set(el, { s: path(el), g: sig(el) });
    });
    api.map = map; api.edit = true;
    d.documentElement.classList.add("cms-edit");
    return;   /* the admin panel applies the saved changes itself */
  }

  /* ---------- normal visit ---------- */
  var page = api.page, pricing = !!d.getElementById("prw-root"), keys = [];
  if (page) keys.push("page:" + page);
  if (pricing) keys.push("pricing");
  if (!keys.length) return;
  function read(k) { try { return JSON.parse(localStorage.getItem(LS + k) || "null"); } catch (e) { return null; } }
  function write(k, v) { try { if (v == null) localStorage.removeItem(LS + k); else localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }

  /* 1. last saved version from this browser, at once (no waiting, no flash on repeat visits) */
  var cached = page ? read("page:" + page) : null, shown = JSON.stringify(cached);
  if (cached) apply(cached);
  if (pricing) window.AMUWA_PRICING = read("pricing");

  /* 2. the newest version from Supabase; if it changed, show it now and remember it */
  if (!U || !K || !window.fetch) return;
  var ctl = window.AbortController ? new AbortController() : null;
  setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
  fetch(U + "/rest/v1/site_content?select=key,value&key=in.(" + keys.map(encodeURIComponent).join(",") + ")",
    { headers: { apikey: K, Authorization: "Bearer " + K }, cache: "no-store", signal: ctl ? ctl.signal : undefined })
    .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
    .then(function (rows) {
      var got = {}; (rows || []).forEach(function (r) { got[r.key] = r.value; });
      if (page) {
        var fresh = got["page:" + page] || null, s = JSON.stringify(fresh);
        write("page:" + page, fresh);
        if (s !== shown) { restore(); if (fresh) apply(fresh); shown = s; }
      }
      if (pricing) {
        var pr = got.pricing || null;
        write("pricing", pr);
        if (JSON.stringify(pr) !== JSON.stringify(window.AMUWA_PRICING || null)) { window.AMUWA_PRICING = pr; d.dispatchEvent(new CustomEvent("amuwa:pricing")); }
      }
    })
    .catch(function () {});
})();
