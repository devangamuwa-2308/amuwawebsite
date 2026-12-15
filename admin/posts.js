/* Amuwa admin panel: Blogs, Newsletter, Documentation and Case studies.
   Write a post (headings, photos, links) or upload a PDF, or both. "Publish" asks the "posts" Edge Function
   to turn it into a real page on amuwa.com (saved to GitHub, so Google can read it) and to add it to its list page.
   Newsletters can then be emailed to subscribers through Brevo (test to yourself first).
   Drafts are saved in the Supabase "posts" table (admins only). Files go to the "posts" storage bucket.
   Loaded before admin.js. */
(function () {
  "use strict";
  window.AmuwaPosts = function (X) {
    var esc = X.esc, $ = X.$, $$ = X.$$, toast = X.toast, sb = X.sb, DEMO = X.DEMO, URL_ = X.URL_, ic = X.ic;
    var KINDS = {
      blog: { name: "Blog post", many: "Blogs", file: "blog-", list: "blogs.html", col: "blue", hint: "A guide or article for the Blogs page." },
      newsletter: { name: "Newsletter", many: "Newsletter", file: "newsletter-", list: "newsletter.html", col: "violet", hint: "A monthly issue. Can also be emailed to subscribers." },
      docs: { name: "Guide", many: "Documentation", file: "guide-", list: "documentation.html", col: "green", hint: "A setup guide or checklist for the Documentation page." },
      "case": { name: "Case study", many: "Case studies", file: "case-study-", list: "case-studies.html", col: "orange", hint: "A client story for the Case Studies page." }
    };
    var FIELDS = ["kind", "title", "slug", "category", "summary", "cover_url", "body_html", "pdf_url", "pdf_name", "author_name", "author_role"];
    var S = { rows: null, filter: "all", post: null, saved: "", busy: false };
    var dirty = function () { return !!S.post && JSON.stringify(pick(S.post)) !== S.saved; };
    addEventListener("beforeunload", function (e) { if (dirty()) { e.preventDefault(); e.returnValue = ""; } });

    function pick(p) { var o = {}; FIELDS.forEach(function (k) { o[k] = p[k] == null ? "" : p[k]; }); return o; }
    function when(v) { var d = new Date(v); return isNaN(d) ? "" : d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }); }
    function slugify(s) { return String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, ""); }
    function uid() { var a = new Uint8Array(6); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
    function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
    function pageUrl(p) { return "/" + KINDS[p.kind].file + p.slug + ".html"; }
    function status(p) {
      if (p.status !== "published") return ['<span class="pill s-new">Draft</span>', "Draft"];
      if (p.dirty) return ['<span class="pill s-contacted">Live · changes not published</span>', "Live"];
      return ['<span class="pill s-converted">Live</span>' + (p.emailed_at ? ' <span class="pill s-subscribed">Emailed</span>' : ""), "Live"];
    }

    /* ---------- database (or this browser in the demo) ---------- */
    function demoAll() { try { return JSON.parse(localStorage.getItem("amuwa-demo-posts") || "[]"); } catch (e) { return []; } }
    function demoPut(rows) { localStorage.setItem("amuwa-demo-posts", JSON.stringify(rows)); }
    function list() {
      if (DEMO) return Promise.resolve(demoAll());
      return sb.from("posts").select("id,kind,title,slug,category,summary,cover_url,status,dirty,page_path,published_at,updated_at,updated_by,emailed_at").order("updated_at", { ascending: false }).then(function (r) { if (r.error) throw r.error; return r.data; });
    }
    function getOne(id) {
      if (DEMO) return Promise.resolve(demoAll().filter(function (p) { return p.id === id; })[0]);
      return sb.from("posts").select("*").eq("id", id).single().then(function (r) { if (r.error) throw r.error; return r.data; });
    }
    function save(p) {
      var row = pick(p); FIELDS.forEach(function (k) { if (row[k] === "") row[k] = k === "kind" || k === "title" || k === "slug" ? row[k] : null; });
      if (DEMO) {
        var all = demoAll(), now = new Date().toISOString(), cur = all.filter(function (x) { return x.id === p.id; })[0];
        if (all.some(function (x) { return x.slug === row.slug && x.id !== p.id; })) return Promise.reject("Another post already uses this web address.");
        if (cur) { var ch = JSON.stringify(pick(cur)) !== JSON.stringify(pick(row)); Object.assign(cur, row, { updated_at: now, dirty: cur.dirty || ch }); }
        else { cur = Object.assign({ id: "demo-" + uid(), status: "draft", dirty: true, created_at: now, updated_at: now }, row); all.unshift(cur); }
        demoPut(all); return Promise.resolve(cur);
      }
      var q = p.id ? sb.from("posts").update(row).eq("id", p.id) : sb.from("posts").insert(row);
      return q.select("*").single().then(function (r) {
        if (r.error) throw /posts_slug_key|duplicate key/.test(r.error.message) ? "Another post already uses this web address. Change it and save again." : r.error.message;
        return r.data;
      });
    }
    function remove(p) {
      if (DEMO) { demoPut(demoAll().filter(function (x) { return x.id !== p.id; })); return Promise.resolve(); }
      return sb.from("posts").delete().eq("id", p.id).then(function (r) { if (r.error) throw r.error.message; })
        .then(function () {   /* tidy up its files (best effort) */
          var mark = "/storage/v1/object/public/posts/", paths = [];
          [p.cover_url, p.pdf_url].concat((String(p.body_html || "").match(/src="[^"]+"/g) || []).map(function (s) { return s.slice(5, -1); })).forEach(function (u) { var i = String(u || "").indexOf(mark); if (i > -1) paths.push(decodeURIComponent(u.slice(i + mark.length))); });
          if (paths.length) return sb.storage.from("posts").remove(paths).then(function () {}, function () {});
        });
    }
    /* the server step: publish, unpublish, preview, newsletter emails */
    function fn(action, id) {
      if (DEMO) return Promise.reject("This is the demo: publishing and emails work once you are signed in.");
      return sb.functions.invoke("posts", { body: { action: action, id: id } }).then(function (r) {
        if (!r.error) return r.data;
        var c = r.error.context;
        if (c && typeof c.json === "function") return c.json().then(function (j) { throw j && j.error || r.error.message; }, function () { throw r.error.message; });
        throw /Failed to send|fetch/i.test(r.error.message) ? "Could not reach the publishing service. Is the \"posts\" Edge Function deployed?" : r.error.message;
      });
    }

    /* ---------- files ---------- */
    function pickFile(accept, cb) { var i = document.createElement("input"); i.type = "file"; i.accept = accept; i.addEventListener("change", function () { if (i.files[0]) cb(i.files[0]); }); i.click(); }
    function upPhoto(file) {
      return X.readPhoto(file).then(function (ph) {
        if (DEMO) return { url: ph.data, w: ph.w, h: ph.h };
        var d = new Date(), ext = ph.type === "image/webp" ? "webp" : "jpg", name = slugify(file.name.replace(/\.[a-z0-9]+$/i, "")).slice(0, 30) || "photo",
          path = "img/" + d.getFullYear() + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + uid() + "-" + name + "." + ext;
        return sb.storage.from("posts").upload(path, ph.blob, { contentType: ph.type, cacheControl: "31536000", upsert: false }).then(function (r) {
          if (r.error) throw r.error.message || "Upload failed."; return { url: URL_ + "/storage/v1/object/public/posts/" + path, w: ph.w, h: ph.h };
        });
      });
    }
    function upPdf(file) {
      if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") return Promise.reject("Please choose a PDF file.");
      if (file.size > 25 * 1048576) return Promise.reject("This PDF is larger than 25 MB. Please make it smaller (for example with “Reduce file size” when saving).");
      return file.slice(0, 5).text().then(function (head) {
        if (head !== "%PDF-") throw "This file is not a real PDF.";
        if (DEMO) return { url: "#demo-pdf", name: file.name, size: file.size };
        var d = new Date(), path = "pdf/" + d.getFullYear() + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + (slugify(file.name.replace(/\.pdf$/i, "")).slice(0, 60) || "file") + "-" + uid() + ".pdf";
        return sb.storage.from("posts").upload(path, file, { contentType: "application/pdf", cacheControl: "31536000", upsert: false }).then(function (r) {
          if (r.error) throw r.error.message || "Upload failed."; return { url: URL_ + "/storage/v1/object/public/posts/" + path, name: file.name, size: file.size };
        });
      });
    }

    /* ---------- pasted or typed text: keep only simple formatting (the server checks again) ---------- */
    var OK = { P: 1, H2: 1, H3: 1, H4: 1, UL: 1, OL: 1, LI: 1, STRONG: 1, B: 1, EM: 1, I: 1, U: 1, BR: 1, A: 1, BLOCKQUOTE: 1, FIGURE: 1, FIGCAPTION: 1, IMG: 1, HR: 1 };
    var SWAP = { H1: "H2", H5: "H4", H6: "H4", DIV: "P" }, GONE = { SCRIPT: 1, STYLE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, SVG: 1, META: 1, LINK: 1, TITLE: 1, HEAD: 1, NOSCRIPT: 1, BUTTON: 1, INPUT: 1, SELECT: 1, TEXTAREA: 1 };
    function clean(html) {
      var doc = new DOMParser().parseFromString("<body>" + html + "</body>", "text/html"), out = document.createElement("div");
      (function walk(from, to) {
        Array.prototype.forEach.call(from.childNodes, function (n) {
          if (n.nodeType === 3) { to.appendChild(document.createTextNode(n.nodeValue)); return; }
          if (n.nodeType !== 1 || GONE[n.tagName]) return;
          var t = SWAP[n.tagName] || n.tagName;
          if (t === "P" && to.closest && to.tagName === "LI") t = "";        /* no paragraphs inside list items */
          if (!OK[t]) { walk(n, to); return; }
          var el = document.createElement(t);
          if (t === "A") { var h = n.getAttribute("href") || ""; if (/^(https?:|mailto:|tel:|\/|#|[a-z0-9-]+\.html)/i.test(h.trim())) el.setAttribute("href", h.trim()); }
          if (t === "IMG") { var s = n.getAttribute("src") || ""; if (!/^https:\/\//i.test(s) && !(DEMO && /^data:image\//.test(s))) return; el.setAttribute("src", s); el.setAttribute("alt", n.getAttribute("alt") || ""); ["width", "height"].forEach(function (k) { var v = n.getAttribute(k); if (/^\d{1,4}$/.test(v || "")) el.setAttribute(k, v); }); }
          walk(n, el); to.appendChild(el);
        });
      })(doc.body, out);
      return out.innerHTML.replace(/<p><\/p>|<p><br><\/p>(?=<p><br><\/p>)/g, "").trim();
    }

    /* =====================================================================
       LIST
       ===================================================================== */
    var M = null;
    function view(m) {
      M = m; S.post = null; dirty = function () { return false; };
      m.innerHTML = '<div class="ad-top"><div><h2>Blogs, newsletters and guides</h2><p>Write or upload, then publish. Published posts become real pages on amuwa.com and appear on their list page.</p></div>' +
        '<div class="ad-row"><button class="ad-btn sm" type="button" id="po-new">+ New post</button></div></div>' +
        '<div class="ad-tabs" role="tablist" id="po-tabs"></div><div id="po-list"><div class="ad-empty">Loading…</div></div>';
      $("#po-new").addEventListener("click", chooseKind);
      list().then(function (rows) { S.rows = rows; drawList(); })
        .catch(function (e) { $("#po-list").innerHTML = '<div class="ad-empty">Could not load posts: ' + esc(e && e.message || e) + (/posts|relation|schema/i.test(String(e && e.message || e)) ? "<br>Run supabase/posts.sql in Supabase first." : "") + "</div>"; });
    }
    function drawList() {
      var rows = S.rows || [], tabs = [["all", "All"]].concat(Object.keys(KINDS).map(function (k) { return [k, KINDS[k].many]; }));
      $("#po-tabs").innerHTML = tabs.map(function (t) { var n = t[0] === "all" ? rows.length : rows.filter(function (r) { return r.kind === t[0]; }).length; return '<button class="ad-tab" role="tab" type="button" data-f="' + t[0] + '" aria-selected="' + (S.filter === t[0]) + '">' + t[1] + "<em>" + n + "</em></button>"; }).join("");
      $$("#po-tabs .ad-tab").forEach(function (b) { b.addEventListener("click", function () { S.filter = b.dataset.f; drawList(); }); });
      var show = rows.filter(function (r) { return S.filter === "all" || r.kind === S.filter; }), el = $("#po-list");
      if (!show.length) { el.innerHTML = '<div class="ad-box ad-po-empty">' + ic("blog") + "<h3>" + (rows.length ? "Nothing here yet" : "Your first post") + "</h3><p>Write a blog post, a newsletter, a guide or a case study, or upload a PDF.</p><button class=\"ad-btn\" type=\"button\" id=\"po-new2\">+ New post</button></div>"; $("#po-new2").addEventListener("click", chooseKind); return; }
      el.innerHTML = '<div class="ad-posts">' + show.map(function (r) {
        var st = status(r);
        return '<div class="ad-post">' + (r.cover_url ? '<img class="ad-po-cv" src="' + esc(r.cover_url) + '" alt="" loading="lazy">' : '<span class="ad-po-cv k-' + KINDS[r.kind].col + '">' + ic("blog") + "</span>") +
          '<button class="ad-po-main" type="button" data-id="' + esc(r.id) + '"><span class="ad-po-k">' + esc(KINDS[r.kind].name) + (r.category ? " · " + esc(r.category) : "") + "</span><b>" + esc(r.title) + "</b><small>" + st[0] + " <span>Changed " + esc(when(r.updated_at)) + "</span></small></button>" +
          (r.status === "published" ? '<a class="ad-btn ghost sm" href="' + esc(pageUrl(r)) + '" target="_blank" rel="noopener">View</a>' : "") +
          '<button class="ad-btn sm" type="button" data-edit="' + esc(r.id) + '">Edit</button></div>';
      }).join("") + "</div>";
      $$("[data-id],[data-edit]", el).forEach(function (b) { b.addEventListener("click", function () { open(b.dataset.id || b.dataset.edit); }); });
    }
    function chooseKind() {
      var d = X.drawer("<h3>What would you like to add?</h3><p>You can write it here, upload a PDF, or both.</p>",
        '<div class="ad-kinds">' + Object.keys(KINDS).map(function (k) { var K = KINDS[k]; return '<button class="ad-kind k-' + K.col + '" type="button" data-k="' + k + '"><span>' + ic("blog") + "</span><b>" + K.name + "</b><small>" + K.hint + "</small></button>"; }).join("") + "</div>");
      $$(".ad-kind", d).forEach(function (b) { b.addEventListener("click", function () { X.closeDrawer(); edit({ kind: b.dataset.k, title: "", slug: "", category: "", summary: "", body_html: "", author_name: X.me().name || "", author_role: "" }); }); });
    }
    function open(id) { getOne(id).then(edit).catch(function (e) { toast("Could not open: " + (e.message || e)); }); }

    /* =====================================================================
       EDITOR
       ===================================================================== */
    function edit(p) {
      S.post = p; S.saved = JSON.stringify(pick(p)); var K = KINDS[p.kind], live = p.status === "published", autoSlug = !p.slug;
      dirty = function () { return !!S.post && JSON.stringify(pick(S.post)) !== S.saved; };
      M.innerHTML = '<div class="ad-top"><div><button class="ad-back" type="button" id="po-back">← All posts</button><h2>' + (p.id ? "Edit " + K.name.toLowerCase() : "New " + K.name.toLowerCase()) + '</h2><p id="po-meta"></p></div>' +
        '<div class="ad-row">' + (live ? '<a class="ad-btn ghost sm" href="' + esc(pageUrl(p)) + '" target="_blank" rel="noopener">View on website</a>' : "") + "</div></div>" +
        '<div class="ad-box ad-pad ad-po-form">' +
        '<label class="ad-f"><span>Title</span><input class="ad-in ad-in-lg" id="f-title" maxlength="140" placeholder="For example: 5 ways to reply faster on WhatsApp" value="' + esc(p.title) + '"></label>' +
        '<label class="ad-f"><span>Web address</span><span class="ad-url"><em>amuwa.com/' + K.file + '</em><input class="ad-in" id="f-slug" maxlength="80" value="' + esc(p.slug) + '"' + (live ? ' disabled title="Unpublish first to change the address"' : "") + "><em>.html</em></span></label>" +
        '<div class="ad-grid2"><label class="ad-f"><span>' + (p.kind === "case" ? "Industry" : "Topic label") + ' <i>(optional)</i></span><input class="ad-in" id="f-category" maxlength="40" placeholder="' + (p.kind === "case" ? "For example: Jewellery" : "For example: WhatsApp API") + '" value="' + esc(p.category || "") + '"></label>' +
        '<label class="ad-f"><span>Written by <i>(optional)</i></span><input class="ad-in" id="f-author_name" maxlength="80" placeholder="Name" value="' + esc(p.author_name || "") + '"></label></div>' +
        '<label class="ad-f"><span>Their role <i>(optional)</i></span><input class="ad-in" id="f-author_role" maxlength="120" placeholder="For example: Founder &amp; Managing Director" value="' + esc(p.author_role || "") + '"></label>' +
        '<label class="ad-f"><span>Short summary <i id="sum-n"></i></span><textarea class="ad-in" id="f-summary" maxlength="300" rows="3" placeholder="One or two sentences. Shows on Google, on the list page and at the top of the post.">' + esc(p.summary || "") + "</textarea></label>" +
        '<div class="ad-f"><span>Cover photo <i>(optional)</i></span><div class="ad-cover" id="po-cover"></div></div></div>' +
        '<div class="ad-box ad-pad"><div class="ad-f"><span>Writing <i>(you can write here, upload a PDF below, or both)</i></span>' +
        '<div class="ad-rtebar" role="toolbar" aria-label="Formatting">' +
        tb("h2", "Heading", "H") + tb("h3", "Smaller heading", "h") + tb("p", "Normal text", "¶") + '<i></i>' + tb("bold", "Bold", "<b>B</b>") + tb("italic", "Italic", "<em>I</em>") + '<i></i>' +
        tb("ul", "Bullet list", "•≡") + tb("ol", "Numbered list", "1≡") + tb("quote", "Quote", "❝") + '<i></i>' + tb("link", "Link", ic("link")) + tb("photo", "Add a photo", "+ Photo") + tb("clear", "Remove formatting", "⌫") + "</div>" +
        '<div class="ad-rte" id="f-body" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Writing" data-ph="Start writing… Use Heading for each section. Paste from Word or Google Docs keeps headings, bold and lists."></div></div>' +
        '<div class="ad-f"><span>PDF <i>(optional, up to 25 MB)</i></span><div id="po-pdf"></div></div></div>' +
        (p.kind === "newsletter" ? '<div class="ad-box ad-pad ad-mailbox" id="po-mail"></div>' : "") +
        '<div class="ad-savebar ad-po-bar"><span id="po-state"></span>' + (p.id ? '<button class="ad-btn ghost sm danger" type="button" id="po-del" aria-label="Delete">' + ic("trash") + "<span>Delete</span></button>" : "") +
        (live ? '<button class="ad-btn ghost sm" type="button" id="po-unpub">Unpublish</button>' : "") +
        '<button class="ad-btn ghost sm" type="button" id="po-prev" aria-label="Preview">' + ic("eye") + '<span>Preview</span></button><button class="ad-btn ghost sm" type="button" id="po-save">Save draft</button>' +
        '<button class="ad-btn sm" type="button" id="po-pub">' + (live ? "Update website" : "Publish") + "</button></div>";

      var body = $("#f-body"); body.innerHTML = p.body_html || "";
      meta(); cover(); pdf(); if (p.kind === "newsletter") mail();
      ["title", "category", "author_name", "author_role", "summary"].forEach(function (k) {
        $("#f-" + k).addEventListener("input", function (e) { p[k] = e.target.value; if (k === "title" && autoSlug && !live) { p.slug = slugify(p.title); $("#f-slug").value = p.slug; } if (k === "summary") sumN(); bar(); });
      });
      $("#f-slug").addEventListener("input", function (e) { autoSlug = false; p.slug = slugify(e.target.value); bar(); });
      $("#f-slug").addEventListener("blur", function (e) { e.target.value = p.slug; });
      sumN();
      body.addEventListener("input", function () { p.body_html = body.innerHTML.replace(/^(<p><br><\/p>|<br>)$/, ""); bar(); });
      body.addEventListener("paste", function (e) {
        var cd = e.clipboardData; if (!cd) return; e.preventDefault();
        var h = cd.getData("text/html"), t = cd.getData("text/plain");
        var html = h ? clean(h) : esc(t).split(/\n{2,}/).map(function (para) { return "<p>" + para.replace(/\n/g, "<br>") + "</p>"; }).join("");
        document.execCommand("insertHTML", false, html); p.body_html = body.innerHTML; bar();
      });
      $$(".ad-rtebar button").forEach(function (b) { b.addEventListener("mousedown", function (e) { e.preventDefault(); }); b.addEventListener("click", function () { tool(b.dataset.t); }); });
      $("#po-back").addEventListener("click", function () { if (dirty() && !confirm("You have unsaved changes. Leave them without saving?")) return; view(M); });
      $("#po-save").addEventListener("click", function () { doSave().then(function (ok) { if (ok) toast("Draft saved"); }); });
      $("#po-pub").addEventListener("click", publish);
      $("#po-prev").addEventListener("click", preview);
      if ($("#po-del")) $("#po-del").addEventListener("click", askDelete);
      if ($("#po-unpub")) $("#po-unpub").addEventListener("click", unpublish);
      bar();
      if (!p.id) $("#f-title").focus();
    }
    function tb(t, label, inner) { return '<button type="button" data-t="' + t + '" title="' + label + '" aria-label="' + label + '">' + inner + "</button>"; }
    function tool(t) {
      var body = $("#f-body"); body.focus();
      if (t === "h2" || t === "h3" || t === "p") document.execCommand("formatBlock", false, t.toUpperCase());
      else if (t === "quote") document.execCommand("formatBlock", false, "BLOCKQUOTE");
      else if (t === "bold" || t === "italic") document.execCommand(t);
      else if (t === "ul") document.execCommand("insertUnorderedList");
      else if (t === "ol") document.execCommand("insertOrderedList");
      else if (t === "clear") { document.execCommand("removeFormat"); document.execCommand("formatBlock", false, "P"); }
      else if (t === "link") {
        var sel = getSelection(), had = sel && String(sel).trim(), r = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
        var u = prompt(had ? "Link address for “" + String(sel).slice(0, 40) + "” (for example https://… or pricing.html)" : "Select some words first, then click Link.", had ? "https://" : "");
        if (!had || !u) return; u = u.trim();
        if (!/^(https?:\/\/|mailto:|tel:|\/|[a-z0-9-]+\.html)/i.test(u)) { toast("Use a full link (https://…) or a page such as pricing.html"); return; }
        sel.removeAllRanges(); sel.addRange(r); document.execCommand("createLink", false, u);
      } else if (t === "photo") {
        var sel2 = getSelection(), keep = sel2.rangeCount && body.contains(sel2.anchorNode) ? sel2.getRangeAt(0).cloneRange() : null;
        pickFile("image/jpeg,image/png,image/webp", function (f) {
          toast("Uploading photo…");
          upPhoto(f).then(function (ph) {
            var alt = (prompt("Describe the photo in a few words (for Google and people who use screen readers):", "") || "").replace(/["<>]/g, "").slice(0, 140);
            body.focus(); var s = getSelection(); if (keep) { s.removeAllRanges(); s.addRange(keep); } else { s.selectAllChildren(body); s.collapseToEnd(); }
            document.execCommand("insertHTML", false, '<figure><img src="' + esc(ph.url) + '" alt="' + esc(alt) + '" width="' + ph.w + '" height="' + ph.h + '"></figure><p><br></p>');
            S.post.body_html = body.innerHTML; bar(); toast("Photo added");
          }).catch(function (e) { toast(String(e && e.message || e)); });
        });
        return;
      }
      S.post.body_html = body.innerHTML; bar();
    }
    function sumN() { var n = (S.post.summary || "").length, el = $("#sum-n"); if (el) { el.textContent = "(" + n + " / 300" + (n > 0 && n < 50 ? " · a little longer is better for Google" : "") + ")"; } }
    function meta() {
      var p = S.post, el = $("#po-meta"); if (!el) return;
      el.innerHTML = p.id ? status(p)[0] + " · " + (p.status === "published" ? 'Live at <a href="' + esc(pageUrl(p)) + '" target="_blank" rel="noopener">amuwa.com' + esc(pageUrl(p)) + "</a> · " : "") + "Last saved " + esc(when(p.updated_at)) + (p.updated_by ? " by " + esc(p.updated_by) : "") : "Not saved yet";
    }
    function bar() {
      var st = $("#po-state"), p = S.post; if (!st || !p) return;
      st.textContent = dirty() ? "Unsaved changes" : p.status === "published" && p.dirty ? "Saved · not on the website yet" : p.status === "published" ? "Everything is live" : p.id ? "Draft saved" : "";
      st.className = dirty() ? "warn" : "";
    }
    function cover() {
      var p = S.post, el = $("#po-cover");
      el.innerHTML = p.cover_url ? '<img src="' + esc(p.cover_url) + '" alt=""><div class="ad-row"><button class="ad-btn ghost sm" type="button" data-c="pick">Change photo</button><button class="ad-btn ghost sm" type="button" data-c="del">Remove</button></div>'
        : '<button class="ad-drop" type="button" data-c="pick">' + ic("cv") + "<b>Add a cover photo</b><small>JPG, PNG or WebP. A wide photo (about 1600 × 900) looks best.</small></button>";
      $$("[data-c]", el).forEach(function (b) {
        b.addEventListener("click", function () {
          if (b.dataset.c === "del") { p.cover_url = ""; cover(); bar(); return; }
          pickFile("image/jpeg,image/png,image/webp", function (f) { b.disabled = true; toast("Uploading photo…"); upPhoto(f).then(function (ph) { p.cover_url = ph.url; cover(); bar(); toast("Cover photo added"); }).catch(function (e) { b.disabled = false; toast(String(e && e.message || e)); }); });
        });
      });
    }
    function pdf() {
      var p = S.post, el = $("#po-pdf");
      el.innerHTML = p.pdf_url ? '<div class="ad-pdf"><span class="ad-pdf-ic">PDF</span><div><label class="ad-f"><span>Name shown on the button</span><input class="ad-in" id="f-pdf_name" maxlength="120" value="' + esc(p.pdf_name || "") + '"></label>' +
        '<div class="ad-row">' + (DEMO ? "" : '<a class="ad-btn ghost sm" href="' + esc(p.pdf_url) + '" target="_blank" rel="noopener">Open</a>') + '<button class="ad-btn ghost sm" type="button" data-d="pick">Replace</button><button class="ad-btn ghost sm" type="button" data-d="del">Remove</button></div></div></div>'
        : '<button class="ad-drop" type="button" data-d="pick">' + ic("cv") + "<b>Upload a PDF</b><small>Readers can open or download it from the page" + (p.kind === "newsletter" ? " and from the email" : "") + ".</small></button>";
      var nm = $("#f-pdf_name"); if (nm) nm.addEventListener("input", function () { p.pdf_name = nm.value; bar(); });
      $$("[data-d]", el).forEach(function (b) {
        b.addEventListener("click", function () {
          if (b.dataset.d === "del") { p.pdf_url = ""; p.pdf_name = ""; pdf(); bar(); return; }
          pickFile("application/pdf,.pdf", function (f) {
            b.disabled = true; toast("Uploading " + f.name + " (" + kb(f.size) + ")…");
            upPdf(f).then(function (r) { p.pdf_url = r.url; if (!p.pdf_name) p.pdf_name = r.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").slice(0, 120); pdf(); bar(); toast("PDF uploaded"); })
              .catch(function (e) { b.disabled = false; toast(String(e && e.message || e)); });
          });
        });
      });
    }
    function check(forPublish) {
      var p = S.post;
      if ((p.title || "").trim().length < 3) return "Add a title (at least 3 letters).";
      if (!p.slug) return "Add a web address.";
      if (forPublish && !(p.summary || "").trim()) return "Add a short summary before publishing.";
      if (forPublish && !(p.pdf_url || String(p.body_html || "").replace(/<[^>]*>/g, "").trim() || /<img/.test(p.body_html || ""))) return "Write something or upload a PDF before publishing.";
      return "";
    }
    function doSave() {
      var p = S.post, err = check(false); if (err) { toast(err); return Promise.resolve(false); }
      if (!dirty() && p.id) return Promise.resolve(true);
      p.body_html = clean($("#f-body").innerHTML);
      busy(true);
      return save(p).then(function (row) { Object.assign(p, row); S.saved = JSON.stringify(pick(p)); busy(false); meta(); bar(); return true; })
        .catch(function (e) { busy(false); toast("Could not save: " + (e && e.message || e)); return false; });
    }
    function busy(on) { S.busy = on; $$(".ad-po-bar button").forEach(function (b) { b.disabled = on; }); }
    function confirmBox(title, text, yes, danger) {
      return new Promise(function (res) {
        var d = X.drawer("<h3>" + title + "</h3>", text, '<button class="ad-btn ghost" type="button" id="cf-no">Cancel</button><button class="ad-btn ' + (danger ? "danger-solid" : "") + '" type="button" id="cf-yes">' + yes + "</button>");
        var done = function (v) { X.closeDrawer(); res(v); };
        $("#cf-no", d).addEventListener("click", function () { done(false); }); $("#cf-yes", d).addEventListener("click", function () { done(true); }); $(".ad-x", d).addEventListener("click", function () { res(false); });
      });
    }
    function publish() {
      var p = S.post, err = check(true), live = p.status === "published"; if (err) { toast(err); return; }
      doSave().then(function (ok) {
        if (!ok) return;
        return confirmBox(live ? "Update the page on the website?" : "Publish to the website?",
          "<p>" + (live ? "The page at <b>amuwa.com" + esc(pageUrl(p)) + "</b> will show your latest changes." : "This creates the page <b>amuwa.com" + esc(pageUrl(p)) + "</b> and adds it to the " + esc(KINDS[p.kind].many) + " page.") + "</p>" +
          '<p class="ad-hint">It goes live within a few minutes, when your hosting picks up the update from GitHub.</p>', live ? "Update website" : "Publish").then(function (yes) {
          if (!yes) return;
          busy(true); $("#po-state").textContent = live ? "Updating the website…" : "Publishing…";
          return fn("publish", p.id).then(function (r) {
            busy(false); Object.assign(p, { status: "published", dirty: false, page_path: r.path, published_at: p.published_at || new Date().toISOString() });
            toast(live ? "Website updated" : "Published. Live in a few minutes"); edit(p);
          }).catch(function (e) { busy(false); bar(); toast("Not published: " + (e && e.message || e)); });
        });
      });
    }
    function unpublish() {
      var p = S.post;
      confirmBox("Take this page off the website?", "<p>The page <b>amuwa.com" + esc(pageUrl(p)) + "</b> and its card on the " + esc(KINDS[p.kind].many) + " page will be removed. Your writing stays here as a draft.</p>", "Unpublish", true).then(function (yes) {
        if (!yes) return; busy(true);
        fn("unpublish", p.id).then(function () { busy(false); Object.assign(p, { status: "draft", page_path: null, dirty: true }); toast("Taken off the website"); edit(p); })
          .catch(function (e) { busy(false); toast("Could not unpublish: " + (e && e.message || e)); });
      });
    }
    function askDelete() {
      var p = S.post, live = p.status === "published";
      confirmBox("Delete this " + KINDS[p.kind].name.toLowerCase() + "?", '<div class="ad-warn">' + ic("trash") + "<span>" + (live ? "It is also taken off the website. " : "") + "The writing, cover photo and PDF are deleted for good. This cannot be undone.</span></div>", "Delete", true).then(function (yes) {
        if (!yes) return; busy(true);
        (live ? fn("unpublish", p.id) : Promise.resolve()).then(function () { p.status = "draft"; return remove(p); })
          .then(function () { busy(false); S.saved = JSON.stringify(pick(p)); toast("Deleted"); view(M); })
          .catch(function (e) { busy(false); toast("Could not delete: " + (e && e.message || e)); });
      });
    }
    function preview() {
      var p = S.post;
      doSave().then(function (ok) {
        if (!ok) return;
        var ov = document.createElement("div"); ov.className = "ad-prev"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Preview");
        ov.innerHTML = '<div class="ad-prev-bar"><b>Preview</b><span>How the page will look on the website</span><div class="ad-seg" role="group" aria-label="Screen size"><button type="button" data-w="100%" aria-pressed="true">Computer</button><button type="button" data-w="390px" aria-pressed="false">Phone</button></div><button class="ad-btn sm" type="button" data-x>Close</button></div><div class="ad-prev-in"><div class="ad-empty">Building the preview…</div></div>';
        document.body.appendChild(ov); document.body.classList.add("no-scroll");
        var close = function () { ov.remove(); document.body.classList.remove("no-scroll"); removeEventListener("keydown", esc_); }, esc_ = function (e) { if (e.key === "Escape") close(); };
        addEventListener("keydown", esc_); $("[data-x]", ov).addEventListener("click", close);
        (DEMO ? demoPreview(p) : fn("preview", p.id).then(function (r) { return r.html; })).then(function (html) {
          html = html.replace(/<head>/i, '<head><base href="' + location.origin + '/"><style>.rv,.reveal,[data-rv]{opacity:1!important;transform:none!important}</style>').replace(/<script\b[\s\S]*?<\/script>/gi, "");
          var f = document.createElement("iframe"); f.setAttribute("sandbox", "allow-same-origin"); f.title = "Preview of the page"; f.srcdoc = html;
          var box = $(".ad-prev-in", ov); box.innerHTML = ""; box.appendChild(f);
          $$(".ad-seg button", ov).forEach(function (b) { b.addEventListener("click", function () { f.style.width = b.dataset.w; $$(".ad-seg button", ov).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
        }).catch(function (e) { $(".ad-prev-in", ov).innerHTML = '<div class="ad-empty">Could not build the preview: ' + esc(e && e.message || e) + "</div>"; });
      });
    }
    function demoPreview(p) {
      return fetch("/blogs.html").then(function (r) { return r.text(); }).then(function (t) {
        return t.replace(/<main id="main">[\s\S]*<\/main>/, '<main id="main"><section class="pg-hero"><div class="wrap"><p class="bcat">' + esc(p.category || KINDS[p.kind].name) + "</p><h1>" + esc(p.title) + '</h1><p class="sub">' + esc(p.summary || "") + '</p></div></section><section class="sec"><div class="wrap"><article class="post">' + (p.cover_url ? '<figure class="post-cover"><img src="' + esc(p.cover_url) + '" alt=""></figure>' : "") + clean(p.body_html || "") + "</article></div></section></main>");
      });
    }

    /* ---------- newsletter emails ---------- */
    function mail() {
      var p = S.post, el = $("#po-mail"); if (!el) return;
      var ready = p.status === "published" && !p.dirty;
      el.innerHTML = '<div class="ad-mail-h">' + ic("mail") + "<div><h3>Email it to subscribers</h3><p id=\"ml-st\">" + (ready ? "Checking…" : "Publish this newsletter first (with your latest changes). Then you can send a test to yourself and email it to everyone.") + "</p></div></div>" +
        '<div class="ad-row"><button class="ad-btn ghost sm" type="button" id="ml-test"' + (ready ? "" : " disabled") + ">Send a test to me</button>" +
        '<button class="ad-btn sm" type="button" id="ml-send"' + (ready ? "" : " disabled") + ">Email subscribers</button></div>" +
        '<p class="ad-hint">Sent by Brevo from your newsletter address. Every email has an Unsubscribe link. Brevo\'s free plan sends up to 300 emails a day: if you have more subscribers, click Email subscribers again the next day to continue. Nobody gets it twice.</p>';
      if (!ready) return;
      var st = $("#ml-st"), refresh = function () { return fn("email_status", p.id).then(function (r) { st.innerHTML = r.sent >= r.total && r.total ? "<b>Sent to all " + r.total + " subscribers.</b>" : r.sent ? "Sent to <b>" + r.sent + "</b> of " + r.total + " subscribers so far." : "Not emailed yet · <b>" + r.total + "</b> subscribers"; $("#ml-send").textContent = r.sent && r.sent < r.total ? "Continue sending" : "Email subscribers"; $("#ml-send").disabled = !!r.total && r.sent >= r.total; return r; }).catch(function (e) { st.textContent = String(e && e.message || e); }); };
      refresh();
      $("#ml-test").addEventListener("click", function () {
        var b = this; b.disabled = true; fn("email_test", p.id).then(function (r) { b.disabled = false; toast("Test sent to " + r.to + ". Check your inbox (and spam)."); }).catch(function (e) { b.disabled = false; toast("Test not sent: " + (e && e.message || e)); });
      });
      $("#ml-send").addEventListener("click", function () {
        var b = this;
        refresh().then(function (r) {
          if (!r) return;
          var left = r.total - r.sent;
          confirmBox("Email this newsletter to " + left + " subscriber" + (left === 1 ? "" : "s") + "?", "<p><b>" + esc(p.title) + "</b></p><p>Emails cannot be taken back once sent. Did you send a test to yourself and check it?</p>", "Send now").then(function (yes) {
            if (!yes) return; b.disabled = true; st.textContent = "Sending… please keep this page open.";
            fn("email_send", p.id).then(function (x) {
              toast(x.remaining ? "Sent " + x.sent + ". " + x.remaining + " left" + (x.limitReached ? " for tomorrow (daily limit)" : "") : "Sent to everyone");
              if (!x.remaining) p.emailed_at = new Date().toISOString(); refresh();
            }).catch(function (e) { b.disabled = false; st.textContent = ""; toast("Not sent: " + (e && e.message || e)); refresh(); });
          });
        });
      });
    }

    return { view: view, isDirty: function () { return dirty(); }, leave: function () { S.post = null; dirty = function () { return false; }; } };
  };
})();
