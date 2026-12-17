/* Amuwa Website: header, dropdowns, mobile menu, coming-soon pages, counters */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

  /* header shadow after scrolling */
  var hdr = $(".hdr"), onScroll = function () { hdr.classList.toggle("scrolled", window.scrollY > 6); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* dropdowns: hover on laptops; click/tap and keyboard everywhere */
  $$(".ni").forEach(function (ni) {
    var b = $(".nt", ni);
    b.addEventListener("click", function () {
      var open = !ni.classList.contains("open");
      $$(".ni.open").forEach(function (x) { x.classList.remove("open"); $(".nt", x).setAttribute("aria-expanded", "false"); });
      ni.classList.toggle("open", open); b.setAttribute("aria-expanded", String(open));
    });
    if (fine) { ni.addEventListener("mouseleave", function () { ni.classList.remove("open"); b.setAttribute("aria-expanded", "false"); }); }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".ni")) $$(".ni.open").forEach(function (x) { x.classList.remove("open"); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") $$(".ni.open").forEach(function (x) { x.classList.remove("open"); }); });

  /* mobile menu */
  var burger = $(".burger"), drawer = $(".drawer");
  burger.addEventListener("click", function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute("aria-expanded", String(o)); });
  $$(".drawer a[href^='#']").forEach(function (a) { a.addEventListener("click", function () { if (!a.dataset.soon) { drawer.hidden = true; burger.setAttribute("aria-expanded", "false"); } }); });

  /* pages that come later open a short "coming soon" note */
  var soon = $("dialog.soon");
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-soon]"); if (!a) return;
    e.preventDefault(); $("h3", soon).textContent = a.dataset.soon + ": coming soon";
    if (soon.showModal) soon.showModal(); else soon.setAttribute("open", "");
  });
  $("[data-close]", soon).addEventListener("click", function () { soon.close(); });
  soon.addEventListener("click", function (e) { if (e.target === soon) soon.close(); });

  /* numbers count up once, when they come into view */
  $$("[data-count]").forEach(function (el) {
    var to = +el.dataset.count, suf = el.dataset.suffix || "", plain = !!el.dataset.plain;
    var fmt = function (v) { return (plain ? String(Math.round(v)) : Math.round(v).toLocaleString("en-IN")) + suf; };
    if (reduce || !("IntersectionObserver" in window)) { el.textContent = fmt(to); return; }
    el.textContent = fmt(0);
    var o = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; o.disconnect(); var t0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - t0) / 1400), ease = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * ease); if (k < 1) requestAnimationFrame(step); })(t0); }, { threshold: .6 });
    o.observe(el);
  });
  $$("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });
})();

/* ===== trial 3D effects: partner line + services strip ===== */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var trust = document.querySelector(".trust"); if (!trust) return;
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js3d");
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { trust.classList.add("in"); io.disconnect(); } }, { threshold: .35 });
    io.observe(trust);
  } else trust.classList.add("in");
  /* tilt toward the pointer (laptops) */
  if (fine && !reduce) Array.prototype.forEach.call(trust.querySelectorAll(".tb"), function (tb) {
    tb.addEventListener("pointermove", function (e) {
      var r = tb.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tb.classList.add("hot"); tb.style.setProperty("--ry", (x * 18).toFixed(2) + "deg"); tb.style.setProperty("--rx", (-y * 22).toFixed(2) + "deg");
      tb.style.setProperty("--mx", (x + .5) * 100 + "%"); tb.style.setProperty("--my", (y + .5) * 100 + "%");
    });
    tb.addEventListener("pointerleave", function () { tb.classList.remove("hot"); tb.style.setProperty("--rx", "0deg"); tb.style.setProperty("--ry", "0deg"); });
  });
  /* phones: each badge does its 3D pop when it reaches the middle of the screen */
  if (!fine && !reduce && "IntersectionObserver" in window) {
    var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("hot", e.isIntersecting); }); }, { rootMargin: "-40% 0px -40% 0px" });
    Array.prototype.forEach.call(trust.querySelectorAll(".tb"), function (tb) { io2.observe(tb); });
  }
})();

/* close the dropdown after an item is chosen (stays closed until the pointer leaves) */
(function () {
  var ns = document.querySelectorAll(".ni");
  Array.prototype.forEach.call(ns, function (ni) {
    var t = ni.querySelector(".nt");
    t.addEventListener("click", function () { ni.classList.remove("shut"); });
    ni.addEventListener("mouseleave", function () { ni.classList.remove("shut"); });
    Array.prototype.forEach.call(ni.querySelectorAll(".dd-i"), function (a) {
      a.addEventListener("click", function () {
        ni.classList.remove("open"); t.setAttribute("aria-expanded", "false"); ni.classList.add("shut");
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      });
    });
  });
})();

/* Products menu: clicking a category shows its products */
(function () {
  "use strict";
  Array.prototype.forEach.call(document.querySelectorAll(".dd-tabs"), function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll(".dt-tab")), panels = box.querySelectorAll(".dt-panel");
    function show(k, focus) {
      tabs.forEach(function (t, i) { var on = i === k; t.classList.toggle("on", on); t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
      Array.prototype.forEach.call(panels, function (p, i) { var on = i === k; p.classList.toggle("on", on); p.hidden = !on; });
      if (focus) tabs[k].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function (e) { e.stopPropagation(); show(i); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); show((i + 1) % tabs.length, true); }
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); show((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
  });
})();

/* AIQR animation player: steps through scan -> sign-up -> link hub while it is on screen */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  Array.prototype.forEach.call(document.querySelectorAll("[data-play]"), function (box) {
    var marks = Array.prototype.slice.call(box.querySelectorAll("[data-i]")), max = marks.reduce(function (m, e) { return Math.max(m, +e.dataset.i); }, 0);
    var ms = +box.dataset.play || 2000, hold = +box.dataset.hold || 2600, rest = +box.dataset.rest || 1200, step = -1, t = null;
    var sync = box.id ? Array.prototype.slice.call(document.querySelectorAll('[data-sync="' + box.id + '"] > li')) : [];
    function show() { marks.forEach(function (el) { el.classList.toggle("show", +el.dataset.i <= step); }); box.dataset.step = step; sync.forEach(function (li, i) { li.classList.toggle("on", i === Math.max(step, 0)); }); }
    if (reduce) { step = max; show(); return; }
    function tick() { step++; if (step > max) { step = -1; show(); t = setTimeout(tick, rest); return; } show(); t = setTimeout(tick, step === max ? hold : ms); }
    if (!("IntersectionObserver" in window)) { tick(); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { if (!t) t = setTimeout(tick, 300); } else { clearTimeout(t); t = null; } }); }, { threshold: .25 }).observe(box);
  });
})();

/* About Us: logos bloom out of the Amuwa logo when the section comes into view; 3D tilt on logo cards */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  /* every time the section comes into view, the logos spiral out of the Amuwa logo (smooth, frame by frame); reset once it has left the screen */
  Array.prototype.forEach.call(document.querySelectorAll("[data-bloom]"), function (bl) {
    if (reduce || !("IntersectionObserver" in window) || !window.requestAnimationFrame) { bl.classList.add("in"); return; }
    bl.classList.add("js-bloom");
    var petals = Array.prototype.slice.call(bl.querySelectorAll(".bl-p")), raf = 0, start = 0;
    var cw = bl.classList.contains("dept") ? -1 : 1;                 /* departments turn clockwise */
    var DUR = 1700, GAP = 95, TURN = 150;
    function ease(t) { return 1 - Math.pow(1 - t, 4); }                /* fast start, very soft landing */
    function radius() { return (matchMedia("(max-width:560px)").matches ? 0.36 : 0.38) * bl.clientWidth; }
    function place(p, e) {
      var a = parseFloat(p.style.getPropertyValue("--a")) || 0, r = radius() * e;
      var ang = (a + cw * TURN * (1 - e) * (bl.classList.contains("dept") ? 1 : -1)) * Math.PI / 180;
      var x = Math.sin(ang) * r, y = -Math.cos(ang) * r, s = 0.15 + 0.85 * e;
      p.style.transform = "translate(-50%,-50%) translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) scale(" + s.toFixed(3) + ")";
      p.style.opacity = Math.min(1, e * 2.2).toFixed(3);
    }
    function frame(now) {
      if (!start) start = now;
      var done = true;
      petals.forEach(function (p, i) {
        var t = Math.min(1, Math.max(0, (now - start - i * GAP) / DUR));
        if (t < 1) done = false;
        place(p, ease(t));
      });
      raf = done ? 0 : requestAnimationFrame(frame);
    }
    function play() { cancelAnimationFrame(raf); start = 0; bl.classList.add("in"); raf = requestAnimationFrame(frame); }
    function reset() { cancelAnimationFrame(raf); raf = 0; bl.classList.remove("in"); petals.forEach(function (p) { place(p, 0); }); }
    reset();
    window.addEventListener("resize", function () { if (!raf && bl.classList.contains("in")) petals.forEach(function (p) { place(p, 1); }); });
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= .35) { if (!bl.classList.contains("in")) play(); }
        else if (!e.isIntersecting) reset();
      });
    }, { threshold: [0, .35] }).observe(bl);
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-tilt]"), function (el) {
    if (reduce) return;
    if (fine) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.classList.add("tilting", "ptr"); el.style.setProperty("--ry", (x * 22).toFixed(1) + "deg"); el.style.setProperty("--rx", (-y * 22).toFixed(1) + "deg");
      });
      el.addEventListener("pointerleave", function () { el.classList.remove("tilting", "ptr"); el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); });
    } else {
      el.addEventListener("click", function () { var on = !el.classList.contains("tilting"); Array.prototype.forEach.call(document.querySelectorAll("[data-tilt].tilting"), function (x) { x.classList.remove("tilting"); }); if (on) el.classList.add("tilting"); });
    }
  });
})();

/* About Us: brands we work with - industry filter + flip cards (hover on laptops, tap on phones, Enter/Space with keyboard) */
(function () {
  "use strict";
  var items = Array.prototype.slice.call(document.querySelectorAll(".bw-i")); if (!items.length) return;
  Array.prototype.forEach.call(document.querySelectorAll(".bw-fb"), function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-f");
      Array.prototype.forEach.call(document.querySelectorAll(".bw-fb"), function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); });
      items.forEach(function (it) { var show = f === "all" || it.getAttribute("data-ind") === f; it.classList.toggle("out", !show); it.classList.remove("pop"); if (show) { void it.offsetWidth; it.classList.add("pop"); } it.querySelector(".bw-card").classList.remove("flip"); });
    });
  });
  items.forEach(function (it) {
    var c = it.querySelector(".bw-card");
    c.addEventListener("click", function (e) { if (e.target.closest("a")) return; if (matchMedia("(hover:hover) and (pointer:fine)").matches && !matchMedia("(max-width:900px)").matches) return; var on = !c.classList.contains("flip"); items.forEach(function (x) { x.querySelector(".bw-card").classList.remove("flip"); }); c.classList.toggle("flip", on); });
    c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); c.classList.toggle("flip"); } });
  });
})();

/* About Us: the communication timeline fills step by step when it comes into view (and replays on return) */
(function () {
  "use strict";
  var ev = document.querySelector("[data-ev]"); if (!ev) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { ev.classList.add("in"); return; }
  new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio >= .3) ev.classList.add("in"); else if (!e.isIntersecting) ev.classList.remove("in"); }); }, { threshold: [0, .3] }).observe(ev);
})();

/* "Chat with our AI agent" opens Comet on laptops; on phones "Chat with us" opens the WhatsApp chatbot */
(function () {
  "use strict";
  var phone = window.matchMedia ? matchMedia("(max-width: 760px)") : null;
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-open-chat]"); if (!b) return;
    var l = document.querySelector(".ag-launch");
    if ((phone && phone.matches) || !l) {
      var num = ((window.AMUWA_CONFIG || {}).WHATSAPP) || "917039085118";
      if (window.amuwaTrack) window.amuwaTrack("whatsapp_click", { from: "chat with us" });
      window.open("https://wa.me/" + num + "?text=Namaste", "_blank", "noopener"); return;
    }
    if (l.getAttribute("aria-expanded") !== "true") l.click();
    var inp = document.querySelector(".ag-in input"); if (inp) setTimeout(function () { inp.focus({ preventScroll: true }); }, 350);
  });
})();

/* close the header menu after choosing a page (keeps the menu from staying open in the one-page preview) */
(function () {
  "use strict";
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".dd-i"); if (!a) return;
    Array.prototype.forEach.call(document.querySelectorAll(".ni.open"), function (ni) { ni.classList.remove("open"); var t = ni.querySelector(".nt"); if (t) t.setAttribute("aria-expanded", "false"); });
    setTimeout(function () { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }, 0);
  });
})();

/* Product pages: start the feature hub and journey animations when they come into view; tap a feature to see what it does */
(function () {
  "use strict";
  var els = document.querySelectorAll("[data-pv],[data-sv]"); if (!els.length) return;
  if (!("IntersectionObserver" in window)) { Array.prototype.forEach.call(els, function (e) { e.classList.add("in"); }); }
  else { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .2 });
         Array.prototype.forEach.call(els, function (e) { io.observe(e); }); }
  Array.prototype.forEach.call(document.querySelectorAll(".pv-n"), function (n) {
    n.addEventListener("click", function () { var on = !n.classList.contains("open"); Array.prototype.forEach.call(document.querySelectorAll(".pv-n.open"), function (x) { x.classList.remove("open"); }); n.classList.toggle("open", on); });
    n.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); n.click(); } });
  });
})();

/* Our Core Team: "Email your CV" opens a dialog with ways to send the CV (email app, Gmail, Outlook, copy the address) */
(function () {
  "use strict";
  var dlg = document.getElementById("cv-dialog"); if (!dlg) return;
  Array.prototype.forEach.call(document.querySelectorAll("[data-cv-open]"), function (b) {
    b.addEventListener("click", function (e) {
      if (typeof dlg.showModal !== "function" || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) return;   /* very old browsers and phones: the plain email link opens the device's own mail app */
      e.preventDefault(); dlg.showModal();
    });
  });
  dlg.querySelector("[data-cv-close]").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  var cp = dlg.querySelector("[data-cv-copy]");
  cp.addEventListener("click", function () {
    var t = cp.getAttribute("data-cv-copy"), lab = cp.querySelector("span");
    function ok() { cp.classList.add("done"); lab.textContent = "Copied"; setTimeout(function () { cp.classList.remove("done"); lab.textContent = "Copy"; }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fallback); else fallback();
    function fallback() { var a = document.createElement("textarea"); a.value = t; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (x) {} document.body.removeChild(a); }
  });
})();

/* Solutions: "Without automation / With Amuwa" scenes switch by themselves while on screen; the buttons switch them by hand */
(function () {
  "use strict";
  Array.prototype.forEach.call(document.querySelectorAll("[data-ps]"), function (ps) {
    var btns = Array.prototype.slice.call(ps.querySelectorAll(".ps-tog button")), timer = null, visible = false, paused = 0;
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function set(m) {
      ps.setAttribute("data-mode", m);
      btns.forEach(function (b) { var on = b.getAttribute("data-m") === m; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
      var mv = ps.querySelector(".tr-move"); if (m === "with" && mv && mv.beginElement) { try { mv.beginElement(); } catch (e) {} }
    }
    function loop() { clearTimeout(timer); if (!visible || reduce) return;
      timer = setTimeout(function () { if (Date.now() > paused) set(ps.getAttribute("data-mode") === "with" ? "without" : "with"); loop(); }, ps.getAttribute("data-mode") === "with" ? 7000 : 5000); }
    /* only the "With Amuwa" scene is shown now: play it once when it comes into view, no switching back */
    if (!ps.querySelector('.ps-tog [data-m="without"]')) {
      if ("IntersectionObserver" in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { set("with"); o.disconnect(); } }, { threshold: .3 }).observe(ps);
      else set("with");
      return;
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { set(b.getAttribute("data-m")); paused = Date.now() + 15000; loop(); }); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !visible) { visible = true; set("without"); loop(); } else if (!v) { visible = false; clearTimeout(timer); }
    }, { threshold: .3 }).observe(ps);
  });
})();

/* count-up numbers (About Us founder stats) when they come into view */
(function () {
  "use strict";
  var els = document.querySelectorAll("[data-count]"); if (!els.length || !("IntersectionObserver" in window)) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      var el = e.target, to = +el.getAttribute("data-count"), from = +(el.getAttribute("data-from") || 0), suf = el.getAttribute("data-suffix") || "", t0 = 0, D = 1600;
      function fmt(n) { return suf ? n.toLocaleString("en-IN") : String(n); }   /* years stay as 2007 */
      if (reduce) { el.textContent = fmt(to) + suf; return; }
      function step(now) { if (!t0) t0 = now; var p = Math.min(1, (now - t0) / D), v = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); el.textContent = fmt(v) + (p === 1 ? suf : ""); if (p < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });
  }, { threshold: .4 });
  Array.prototype.forEach.call(els, function (el) { io.observe(el); });
})();

/* Product pages: the screen's steps light up in turn; tap or press Enter on a step to jump to it */
(function () {
  "use strict";
  Array.prototype.forEach.call(document.querySelectorAll("[data-pm]"), function (pm) {
    var steps = Array.prototype.slice.call(pm.querySelectorAll(".pm-steps li")), n = steps.length, cur = 1, timer = null, visible = false, hold = 0;
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function set(k) { cur = k; pm.setAttribute("data-cur", String(k)); }
    function loop() { clearTimeout(timer); if (!visible || reduce) return; timer = setTimeout(function () { if (Date.now() > hold) set(cur % n + 1); loop(); }, 3400); }
    steps.forEach(function (li) {
      function pick() { set(+li.getAttribute("data-k")); hold = Date.now() + 10000; loop(); }
      li.addEventListener("click", pick);
      li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !visible) { visible = true; pm.classList.add("in"); loop(); } else if (!v) { visible = false; clearTimeout(timer); }
    }, { threshold: .25 }).observe(pm);
    else pm.classList.add("in");
  });
})();

/* Newsletter: Documentation / Case studies tabs, and "Get it by email" fills the subscribe form with that request */
(function () {
  "use strict";
  var sec = document.getElementById("resources"); if (!sec) return;
  var tabs = Array.prototype.slice.call(sec.querySelectorAll(".rs-tabs button"));
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      tabs.forEach(function (x) { var on = x === t; x.classList.toggle("on", on); x.setAttribute("aria-selected", String(on)); });
      var show = t.getAttribute("data-rs");
      Array.prototype.forEach.call(sec.querySelectorAll(".rs-grid"), function (g) {
        var on = g.classList.contains("rs-" + show); g.hidden = !on;
        if (on) { g.classList.remove("in"); void g.offsetWidth; g.classList.add("in"); }
      });
    });
  });
  var form = document.querySelector("form[data-newsletter]"); if (!form) return;
  Array.prototype.forEach.call(sec.querySelectorAll(".rs-get"), function (b) {
    b.addEventListener("click", function () {
      var topic = b.getAttribute("data-topic"); form.setAttribute("data-topic", topic);
      var tag = form.querySelector(".nl-topic");
      if (!tag) { tag = document.createElement("p"); tag.className = "nl-topic"; form.insertBefore(tag, form.firstChild); }
      tag.innerHTML = ""; var s = document.createElement("span"); s.textContent = "We'll email you: " + topic; tag.appendChild(s);
      var x = document.createElement("button"); x.type = "button"; x.setAttribute("aria-label", "Remove"); x.textContent = "×";
      x.onclick = function () { form.setAttribute("data-topic", ""); tag.remove(); }; tag.appendChild(x);
      form.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      form.classList.remove("flash"); void form.offsetWidth; form.classList.add("flash");
      var inp = form.querySelector("input[type=email]"); if (inp) setTimeout(function () { inp.focus({ preventScroll: true }); }, 450);
    });
  });
})();

/* values: the four cards join the Amuwa logo every time the section comes into view */
(function () {
  "use strict";
  var vx = document.querySelector(".vx"); if (!vx || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio >= .3) vx.classList.add("in"); else if (!e.isIntersecting) vx.classList.remove("in"); });
  }, { threshold: [0, .3] }).observe(vx);
})();

/* Spatial UI: the glass scene tilts gently with the mouse (laptops), panels sit at different depths */
(function () {
  "use strict";
  var stages = document.querySelectorAll("[data-spatial]"); if (!stages.length) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  Array.prototype.forEach.call(stages, function (st) {
    var scene = st.querySelector(".sp-scene");
    Array.prototype.forEach.call(st.querySelectorAll("[data-depth]"), function (el) { el.style.setProperty("--z", Math.round(parseFloat(el.getAttribute("data-depth")) * 110) + "px"); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) st.classList.add("in"); }, { threshold: .25 }).observe(st); else st.classList.add("in");
    if (reduce || !fine) return;
    var raf = 0;
    st.addEventListener("pointermove", function (e) {
      var r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () { scene.style.setProperty("--ry", (x * 14).toFixed(2) + "deg"); scene.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg"); });
    });
    st.addEventListener("pointerleave", function () { scene.style.setProperty("--ry", "-6deg"); scene.style.setProperty("--rx", "4deg"); });
  });
})();

/* Liquid Glass: the light on the glass follows the pointer */
(function () {
  "use strict";
  var els = document.querySelectorAll("[data-lg]"); if (!els.length || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  Array.prototype.forEach.call(els, function (el) {
    var raf = 0;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () { el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%"); el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%"); });
    });
    el.addEventListener("pointerleave", function () { el.style.removeProperty("--mx"); el.style.removeProperty("--my"); });
  });
})();

/* "Join our team": validate, read the CV, send it to the Google Sheet (saved to Google Drive by the script) */
(function () {
  "use strict";
  var C = window.AMUWA_CONFIG || {}, EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  var TYPES = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }, MAX = 5 * 1024 * 1024;
  Array.prototype.forEach.call(document.querySelectorAll("form[data-careers]"), function (form) {
    var drop = form.querySelector(".jt-drop"), file = form.querySelector("input[type=file]"), dt = drop.querySelector(".jt-dt"), dtHtml = dt.innerHTML, picked = null;
    function err(name, msg) { var el = form.elements[name], f = (el && el.closest ? el.closest(".jt-f") : null) || drop.closest(".jt-f"); f.classList.toggle("bad", !!msg); f.querySelector(".jt-err").textContent = msg || ""; return !msg; }
    function kind(f) { var ext = (f.name.split(".").pop() || "").toLowerCase(); return TYPES[ext] ? { ext: ext, type: TYPES[ext] } : null; }
    function take(f) {
      picked = null; drop.classList.remove("has"); dt.innerHTML = dtHtml;
      if (!f) return;
      if (!kind(f)) return err("cv", "Please choose a PDF or Word file (.pdf, .doc or .docx).");
      if (f.size > MAX) return err("cv", "This file is larger than 5 MB. Please upload a smaller file.");
      picked = f; err("cv", ""); drop.classList.add("has");
      dt.innerHTML = ""; var b = document.createElement("b"); b.textContent = f.name; var s = document.createElement("small"); s.textContent = (f.size / 1024 / 1024).toFixed(2) + " MB · click to change"; dt.appendChild(b); dt.appendChild(s);
    }
    file.addEventListener("change", function () { take(file.files && file.files[0]); });
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
    drop.addEventListener("drop", function (e) { var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) take(f); });
    var ph = form.elements.phone; ph.addEventListener("input", function () { ph.value = ph.value.replace(/\D/g, "").slice(0, 10); });
    form.addEventListener("input", function (e) { var f = e.target.closest && e.target.closest(".jt-f.bad"); if (f && e.target.type !== "file") { f.classList.remove("bad"); f.querySelector(".jt-err").textContent = ""; } });
    function check() {
      var ok = true, n = form.elements.name.value.trim(), e = form.elements.email.value.trim(), p = ph.value;
      ok = err("name", n.length < 2 ? "Please enter your full name." : "") && ok;
      ok = err("email", !EMAIL.test(e) ? "Please enter a valid email address." : "") && ok;
      ok = err("phone", !/^[6-9]\d{9}$/.test(p) ? "Enter a 10-digit mobile number starting with 6, 7, 8 or 9." : "") && ok;
      ok = err("cv", !picked ? "Please upload your CV." : "") && ok;
      return ok;
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var fail = form.querySelector(".jt-fail"); fail.hidden = true;
      if (!check()) { var b = form.querySelector(".jt-f.bad input, .jt-f.bad .jt-drop"); if (b && b.focus) b.focus(); return; }
      if (form.elements.website_hp.value) { form.classList.add("done"); form.querySelector(".jt-ok").hidden = false; return; }
      var btn = form.querySelector(".jt-btn"), lab = btn.querySelector("span"); btn.disabled = true; lab.textContent = "Uploading your CV…";
      var r = new FileReader();
      r.onload = function () {
        var k = kind(picked), data = String(r.result).split(",")[1] || "";
        if (window.amuwaCvOk && !window.amuwaCvOk(data, k.type)) { btn.disabled = false; lab.textContent = "Send my CV"; err("cv", "This file is not a real PDF or Word document. Please choose your CV again."); return; }
        var body = { form: "Careers", name: form.elements.name.value.trim(), email: form.elements.email.value.trim().toLowerCase(), phone: "+91 " + ph.value,
          applying_as: (form.querySelector("input[name=applying_as]:checked") || {}).value || "", role: form.elements.role ? form.elements.role.value : "", college: form.elements.college ? form.elements.college.value.trim() : "",
          message: form.elements.message ? form.elements.message.value.trim() : "", cv_name: picked.name, cv_type: k.type, cv_data: data, page: location.pathname.split("/").pop() || "index.html",
          submission_id: "cv-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) };
        function done() { form.classList.add("done"); form.querySelector(".jt-ok").hidden = false; if (window.amuwaTrack) window.amuwaTrack("cv_submitted", { role: body.role }); }
        function bad() {
          btn.disabled = false; lab.textContent = "Send my CV";
          if (C.DEMO_MODE) { done(); return; }
          fail.textContent = "Sorry, we couldn't upload your CV just now. Please try again, or email it to ceo@amuwa.com."; fail.hidden = false;
        }
        if (!C.SHEET_URL) { bad(); return; }
        var ac = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); }, 45000);
        fetch(C.SHEET_URL, { method: "POST", body: JSON.stringify(body), signal: ac ? ac.signal : undefined })
          .then(function (res) { clearTimeout(tm); return res.json(); })
          .then(function (j) { if (j && j.ok) done(); else if (j && j.fields && j.fields.indexOf("cv_size") > -1) { err("cv", "This file is larger than 5 MB."); btn.disabled = false; lab.textContent = "Send my CV"; } else bad(); })
          .catch(bad);
      };
      r.onerror = function () { btn.disabled = false; lab.textContent = "Send my CV"; err("cv", "We couldn't read this file. Please choose it again."); };
      r.readAsDataURL(picked);
    });
  });
})();

/* Glass cards tilt gently toward the pointer (benefits, awards, press) */
(function () {
  "use strict";
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  Array.prototype.forEach.call(document.querySelectorAll("[data-tilt3d], .sp-cards li, .bf li"), function (el) {
    var raf = 0;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        el.classList.add("tilting");
        el.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * 8).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 10).toFixed(2) + "deg) translateY(-4px)";
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
    });
    el.addEventListener("pointerleave", function () { cancelAnimationFrame(raf); el.classList.remove("tilting"); el.style.transform = ""; });
  });
})();

/* Glass tilt: cards lean toward the pointer with a moving glare (laptops/desktops only) */
(function () {
  "use strict";
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var SEL = ".sp-cards li, .bf li, .gl-news .pf, .gl-press .pf, .gl-home .h2-pc, .gl-home .h2-ind li>a, .gl-home .hw-s, .gl-home .h2-mvc, #why.gl-home li, .rs-grid li, .gx-b";
  Array.prototype.forEach.call(document.querySelectorAll(SEL), function (el) {
    if (el.classList.contains("tg") || el.classList.contains("news-card")) return;   /* "In the news" cards stay still: glass only */
    el.classList.add("tg");
    var g = document.createElement("span"); g.className = "tg-glare"; g.setAttribute("aria-hidden", "true"); el.appendChild(g);
    var raf = 0, max = el.offsetWidth > 420 ? 4 : 7;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        el.classList.remove("tg-out"); el.classList.add("tg-on");
        el.style.setProperty("--try", ((x - .5) * max * 2).toFixed(2) + "deg");
        el.style.setProperty("--trx", ((.5 - y) * max * 2).toFixed(2) + "deg");
        el.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      });
    });
    var outT = 0;
    el.addEventListener("pointerleave", function () { cancelAnimationFrame(raf); el.classList.remove("tg-on"); el.classList.add("tg-out"); clearTimeout(outT); outT = setTimeout(function () { el.classList.remove("tg-out"); }, 460); });
  });
})();

/* About Us founder photo: replay the rise-from-bottom reveal each time the section comes back into view */
(function () {
  "use strict";
  var fx = document.querySelector(".fx[data-sv]"); if (!fx || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio >= .2) fx.classList.add("in"); else if (!e.isIntersecting) fx.classList.remove("in"); });
  }, { threshold: [0, .2] }).observe(fx);
})();

/* Our Core Team: group photo viewer (click a photo, arrows or keyboard to move) */
(function () {
  "use strict";
  var dlg = document.querySelector("dialog.tg-lb"); if (!dlg || typeof dlg.showModal !== "function") return;
  var btns = Array.prototype.slice.call(document.querySelectorAll(".tg-f")), img = dlg.querySelector("img"), cnt = dlg.querySelector(".tg-cnt"), cur = 0;
  function show(i) { cur = (i + btns.length) % btns.length; var s = btns[cur].querySelector("img"); img.src = s.getAttribute("data-full") || s.src;   /* full-size photo for the viewer */ img.alt = s.alt; cnt.textContent = (cur + 1) + " / " + btns.length; }
  btns.forEach(function (b, i) { b.addEventListener("click", function () { show(i); dlg.showModal(); }); });
  dlg.querySelector(".tg-prev").addEventListener("click", function () { show(cur - 1); });
  dlg.querySelector(".tg-next").addEventListener("click", function () { show(cur + 1); });
  dlg.querySelector(".tg-x").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  document.addEventListener("keydown", function (e) { if (!dlg.open) return; if (e.key === "ArrowRight") show(cur + 1); if (e.key === "ArrowLeft") show(cur - 1); });
})();


/* Pricing: every service has its own Monthly / 6 Months / 12 Months switcher; prices roll to the chosen plan */
(function () {
  "use strict";
  var zones = document.querySelectorAll(".pl-zone[data-plans]"); if (!zones.length) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fmt(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
  function rollTo(num, from, to) {
    if (reduce || from === to) { num.className = "pl-num"; num.textContent = to; return; }
    var a = from.replace(/\D/g, ""), b = to.replace(/\D/g, "");
    while (a.length < b.length) a = "0" + a; a = a.slice(a.length - b.length);
    num.className = "pl-num rolling"; num.innerHTML = ""; num.setAttribute("aria-label", to);
    var di = 0, reels = [];
    to.split("").forEach(function (ch) {
      if (/\d/.test(ch)) {
        var d = document.createElement("span"), r = document.createElement("span"); d.className = "pl-d"; d.setAttribute("aria-hidden", "true");
        for (var k = 0; k <= 9; k++) { var i = document.createElement("i"); i.textContent = k; r.appendChild(i); }
        r.style.transform = "translateY(" + (-a[di] * 1.12) + "em)"; d.appendChild(r); num.appendChild(d); reels.push([r, b[di]]); di++;
      } else { var s = document.createElement("span"); s.setAttribute("aria-hidden", "true"); s.textContent = ch; num.appendChild(s); }
    });
    void num.offsetWidth;
    reels.forEach(function (x, k) { x[0].style.setProperty("--dd", (k * .06) + "s"); x[0].style.transform = "translateY(" + (-x[1] * 1.12) + "em)"; });
    clearTimeout(num._t); num._t = setTimeout(function () { num.className = "pl-num"; num.textContent = to; num.removeAttribute("aria-label"); }, 1400);
  }
  Array.prototype.forEach.call(zones, function (z) {
    var plans = JSON.parse(z.getAttribute("data-plans")), bar = z.querySelector(".pl-bar");
    if (!bar) return;                         /* one-plan services (e.g. CrocoDial, yearly only) have no switcher */
    var pill = bar.querySelector(".pl-pill");
    var btns = Array.prototype.slice.call(bar.querySelectorAll("button")), cap = z.querySelector(".pl-cap");
    var card = z.querySelector(".pl-roll"), num = card && card.querySelector(".pl-num"), cur = "m";
    function movePill() { var on = bar.querySelector("button.on"); pill.style.width = on.offsetWidth + "px"; pill.style.transform = "translateX(" + on.offsetLeft + "px)"; }
    function set(plan) {
      if (plan === cur) return;
      var p = plans[plan], was = plans[cur]; cur = plan;
      btns.forEach(function (b) { var on = b.getAttribute("data-plan") === plan; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
      movePill();
      cap.classList.add("swap"); setTimeout(function () { cap.textContent = p.c; cap.classList.remove("swap"); }, 160);
      if (card && p.p) {
        rollTo(num, fmt(was.p), fmt(p.p));
        var u = card.querySelector("[data-pl-unit]"); if (u && p.u) u.textContent = p.u;
        var bd = card.querySelector("[data-pl-badge]"); if (bd && p.b) bd.textContent = p.b;
        var f = card.querySelector("[data-pl-feat] span"); if (f && p.f) f.textContent = p.f;
        card.classList.remove("pl-flash"); void card.offsetWidth; card.classList.add("pl-flash");
      } else {
        Array.prototype.forEach.call(z.querySelectorAll(".pr-card"), function (c) { c.classList.remove("pl-same"); void c.offsetWidth; c.classList.add("pl-same"); });
      }
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { set(b.getAttribute("data-plan")); }); });
    movePill(); window.addEventListener("resize", movePill);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);
  });
})();

/* Pricing: the plan summary beside each single-card service follows its plan switcher */
(function () {
  "use strict";
  Array.prototype.forEach.call(document.querySelectorAll("[data-plan-side]"), function (side) {
    var data = JSON.parse(side.getAttribute("data-plan-side")), sec = side.closest(".pr-svc"); if (!sec) return;
    Array.prototype.forEach.call(sec.querySelectorAll(".pl-bar button"), function (b) {
      b.addEventListener("click", function () {
        var d = data[b.getAttribute("data-plan")]; if (!d) return;
        Array.prototype.forEach.call(side.querySelectorAll("dd[data-k]"), function (dd) {
          var v = d[dd.getAttribute("data-k")]; if (v === dd.textContent) return;
          dd.classList.add("swap"); setTimeout(function () { dd.textContent = v; dd.classList.remove("swap"); }, 180);
        });
      });
    });
  });
})();


/* About Us brand cards on phones and tablets: flip one after another by themselves, so visitors see the details without tapping */
(function () {
  "use strict";
  var grid = document.querySelector(".bw"); if (!grid || !("IntersectionObserver" in window)) return;
  var small = matchMedia("(max-width:900px)"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  var timer = null, k = 0, visible = false, stopped = false, current = null;
  function cards() { return Array.prototype.slice.call(grid.querySelectorAll(".bw-i:not(.out) .bw-card")); }
  function step() {
    clearTimeout(timer); if (!visible || stopped || !small.matches) return;
    var list = cards(); if (!list.length) return;
    if (current) { current.classList.remove("flip", "auto"); current = null; timer = setTimeout(step, 700); return; }
    current = list[k % list.length]; k++;
    current.classList.add("flip", "auto");
    timer = setTimeout(step, 2600);
  }
  /* a tap means the visitor is exploring: stop flipping by itself */
  grid.addEventListener("click", function () { stopped = true; clearTimeout(timer); if (current && current.classList.contains("auto")) current.classList.remove("auto"); }, true);
  new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    if (visible) { clearTimeout(timer); timer = setTimeout(step, 900); }
    else { clearTimeout(timer); if (current) { current.classList.remove("flip", "auto"); current = null; } }
  }, { threshold: .2 }).observe(grid);
})();

/* Email links: instead of jumping straight to a mail app (which shows a blank page on computers without one),
   offer a choice: the email app (desktop Outlook / phone mail), Gmail, Outlook on the web, or copy the address. */
(function () {
  "use strict";
  var dlg = null, cur = null;
  function isPhone() { return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (matchMedia("(pointer:coarse)").matches && innerWidth <= 1024); }
  function ic(d) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  var MAIL = ic('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'), EXT = ic('<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'),
      COPY = ic('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'), X = ic('<path d="M18 6 6 18M6 6l12 12"/>');
  function parse(href) {
    var m = href.replace(/^mailto:/i, "").split("?"), q = {}, to = decodeURIComponent(m[0] || "");
    (m[1] || "").split("&").forEach(function (kv) { if (!kv) return; var i = kv.indexOf("="); q[decodeURIComponent(kv.slice(0, i)).toLowerCase()] = decodeURIComponent((kv.slice(i + 1) || "").replace(/\+/g, " ")); });
    return { to: to, subject: q.subject || "Enquiry from website", body: q.body || "", cc: q.cc || "" };
  }
  function build() {
    dlg = document.createElement("dialog"); dlg.className = "cvd md"; dlg.setAttribute("aria-labelledby", "md-h");
    dlg.innerHTML = '<div class="cvd-in"><button class="cvd-x" type="button" aria-label="Close" data-md-close>' + X + '</button>' +
      '<span class="cvd-ic">' + MAIL + '</span><h3 id="md-h">Email Amuwa</h3><p>Choose how you\u2019d like to send your email. It opens with our address and a subject ready.</p>' +
      '<div class="cvd-opts"><a class="cvd-o main" data-md="app" data-mail-direct>' + MAIL + '<span><b>Open my email app</b><small>Outlook on your computer, or your phone\u2019s mail app</small></span></a>' +
      '<a class="cvd-o" data-md="gmail" target="_blank" rel="noopener"><span class="cvd-g">G</span><span><b>Send with Gmail</b><small>Opens Gmail in a new tab</small></span>' + EXT + '</a>' +
      '<a class="cvd-o" data-md="outlook" target="_blank" rel="noopener"><span class="cvd-ol">O</span><span><b>Send with Outlook.com</b><small>Opens Outlook on the web</small></span>' + EXT + '</a></div>' +
      '<div class="cvd-copy"><span>Or email us at <b data-md="addr"></b></span><button type="button" data-md-copy>' + COPY + '<span>Copy</span></button></div></div>';
    document.body.appendChild(dlg);
    dlg.querySelector("[data-md-close]").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.querySelector('[data-md="app"]').addEventListener("click", function () { setTimeout(function () { dlg.close(); }, 300); });
    var cp = dlg.querySelector("[data-md-copy]");
    cp.addEventListener("click", function () {
      var t = cur ? cur.to : "", lab = cp.querySelector("span");
      function ok() { cp.classList.add("done"); lab.textContent = "Copied"; setTimeout(function () { cp.classList.remove("done"); lab.textContent = "Copy"; }, 2000); }
      function fb() { var a = document.createElement("textarea"); a.value = t; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (x) {} document.body.removeChild(a); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fb); else fb();
    });
  }
  function open(href) {
    if (!dlg) build();
    cur = parse(href);
    var enc = encodeURIComponent, q = "subject=" + enc(cur.subject) + (cur.body ? "&body=" + enc(cur.body) : "") + (cur.cc ? "&cc=" + enc(cur.cc) : "");
    dlg.querySelector('[data-md="app"]').setAttribute("href", "mailto:" + cur.to + "?" + q);
    dlg.querySelector('[data-md="gmail"]').setAttribute("href", "https://mail.google.com/mail/?view=cm&fs=1&to=" + enc(cur.to) + "&su=" + enc(cur.subject) + (cur.body ? "&body=" + enc(cur.body) : "") + (cur.cc ? "&cc=" + enc(cur.cc) : ""));
    dlg.querySelector('[data-md="outlook"]').setAttribute("href", "https://outlook.office.com/mail/deeplink/compose?to=" + enc(cur.to) + "&subject=" + enc(cur.subject) + (cur.body ? "&body=" + enc(cur.body) : "") + (cur.cc ? "&cc=" + enc(cur.cc) : ""));
    dlg.querySelector('[data-md="addr"]').textContent = cur.to;
    if (typeof dlg.showModal === "function") dlg.showModal(); else location.href = "mailto:" + cur.to + "?" + q;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a || a.hasAttribute("data-mail-direct") || a.closest("#cv-dialog") || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (isPhone()) return;   /* phones and tablets: the plain link opens the mail app the person has chosen on their device */
    e.preventDefault(); e.stopImmediatePropagation(); open(a.getAttribute("href"));
  }, true);
})();

/* Phones: a "Book a free demo" bar fixed to the bottom of the screen (hidden while the booking form itself is on screen, or the menu is open) */
(function () {
  "use strict";
  var cta = document.querySelector(".hdr-cta"); if (!cta || document.querySelector(".mcta")) return;
  var tel = document.querySelector('a[href^="tel:"]'), WA = ((window.AMUWA_CONFIG || {}).WHATSAPP) || "917039085118";
  function ic(d) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  var bar = document.createElement("div"); bar.className = "mcta"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Book a free demo, see our services or pricing");
  /* Phones: one main action (the demo) and two quick links; WhatsApp is the floating chatbot button below Comet */
  bar.innerHTML = '<a class="mcta-btn" href="' + cta.getAttribute("href") + '">Book a free demo ' + ic('<path d="M5 12h14M12 5l7 7-7 7"/>') + '</a>' +
    '<a class="mcta-tab" href="services.html">' + ic('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>') + '<span>Services</span></a>' +
    '<a class="mcta-tab" href="pricing.html">' + ic('<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>') + '<span>Pricing</span></a>';
  document.body.appendChild(bar); document.body.classList.add("has-mcta");
  var hide = { form: false, menu: false };
  function apply() {
    var away = hide.form || hide.menu; bar.classList.toggle("away", away);
    var ag = document.querySelector(".ag"); if (ag) ag.classList.toggle("mcta-low", away);
    var wf = document.querySelector(".wa-float"); if (wf) wf.classList.toggle("mcta-low", away);
  }
  /* hide while a booking form is on screen (the visitor is already there) */
  if ("IntersectionObserver" in window) {
    var seen = [];
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var i = seen.indexOf(e.target); if (e.isIntersecting && i < 0) seen.push(e.target); if (!e.isIntersecting && i > -1) seen.splice(i, 1); });
      hide.form = seen.some(function (t) { return t.offsetParent !== null; }); apply();
    }, { threshold: 0, rootMargin: "0px 0px -35% 0px" });
    Array.prototype.forEach.call(document.querySelectorAll("#contact, form#lead"), function (f) { io.observe(f); });
  }
  /* hide while the phone menu is open */
  var drawer = document.querySelector(".drawer");
  if (drawer && "MutationObserver" in window) new MutationObserver(function () { hide.menu = !drawer.hidden; apply(); }).observe(drawer, { attributes: true, attributeFilter: ["hidden"] });
})();

/* Maps: every link to the office location ("Open in Maps", "Get directions") lets visitors choose
   Google Maps, Apple Maps, Waze or, on Android, any other installed map app. "Get directions" opens navigation. */
(function () {
  "use strict";
  var LAT = 18.9749736, LNG = 73.0293134, NAME = "Amuwa Corporation, Shagun Insignia, Sector 19, Ulwe, Navi Mumbai";
  var GOOGLE = "https://maps.app.goo.gl/cXuB3MbxhtnVJq7EA";
  var links = document.querySelectorAll('a[href="' + GOOGLE + '"], a[data-maps]');
  if (!links.length) return;
  var android = /Android/i.test(navigator.userAgent);
  var PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg>';
  var menu = null, opener = null, openY = 0;
  function options(dir) {
    var ll = LAT + "," + LNG, q = encodeURIComponent(NAME);
    var list = [
      ["Google Maps", dir ? "https://www.google.com/maps/dir/?api=1&destination=" + ll : GOOGLE, "g"],
      ["Apple Maps", (dir ? "https://maps.apple.com/?daddr=" : "https://maps.apple.com/?ll=") + ll + "&q=" + q, "a"],
      ["Waze", "https://waze.com/ul?ll=" + ll + (dir ? "&navigate=yes" : ""), "w"]
    ];
    if (android) list.push(["Other map apps", "geo:" + ll + "?q=" + ll + "(" + q + ")", "o"]);
    return list;
  }
  function close() {
    if (!menu) return;
    menu.remove(); menu = null;
    if (opener) opener.setAttribute("aria-expanded", "false");
    document.removeEventListener("keydown", onKey); document.removeEventListener("click", onOutside, true);
  }
  function onKey(e) { if (e.key === "Escape") { var o = opener; close(); if (o) o.focus(); } }
  function onOutside(e) { if (menu && !menu.contains(e.target) && !(opener && opener.contains(e.target))) close(); }
  function open(a, ev) {
    close(); opener = a;
    var dir = a.getAttribute("data-maps") === "dir" || /direction/i.test(a.textContent);
    menu = document.createElement("div");
    menu.className = "maps-menu"; menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", dir ? "Get directions with" : "Open the location in");
    menu.innerHTML = '<p class="maps-h">' + (dir ? "Get directions with" : "Open in") + "</p>" + options(dir).map(function (o) {
      return '<a role="menuitem" class="maps-i maps-' + o[2] + '" href="' + o[1] + '"' + (o[2] === "o" ? "" : ' target="_blank" rel="noopener"') + '><span class="maps-ic">' + PIN + "</span>" + o[0] + "</a>";
    }).join("");
    document.body.appendChild(menu);
    if (window.innerWidth <= 560) menu.classList.add("sheet");
    else {
      var r = a.getBoundingClientRect(), mw = menu.offsetWidth, mh = menu.offsetHeight;
      /* a click on the map opens the menu where the pointer is; buttons open it just below themselves */
      if (a.classList.contains("cu-map-hit") && ev && ev.clientX) r = { left: ev.clientX - 20, right: ev.clientX, top: ev.clientY, bottom: ev.clientY };
      var left = Math.min(Math.max(8, r.left), window.innerWidth - mw - 8), top = r.bottom + 8;
      if (top + mh > window.innerHeight - 8) top = Math.max(8, r.top - mh - 8);
      menu.style.left = left + "px"; menu.style.top = top + "px";
    }
    a.setAttribute("aria-expanded", "true"); openY = window.scrollY;
    menu.querySelector("a").focus({ preventScroll: true });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setTimeout(close, 0); });
    document.addEventListener("keydown", onKey); document.addEventListener("click", onOutside, true);
  }
  var ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var phone = android || ios;
  /* phones: Android shows its own "open with" list of every installed map app; iPhone opens the map app set on the device */
  function nativeUrl(dir) {
    var ll = LAT + "," + LNG, q = encodeURIComponent(NAME);
    if (android) return "geo:" + ll + "?q=" + ll + "(" + q + ")";
    return (dir ? "https://maps.apple.com/?daddr=" + ll + "&q=" : "https://maps.apple.com/?ll=" + ll + "&q=") + q;
  }
  Array.prototype.forEach.call(links, function (a) {
    a.setAttribute("aria-haspopup", phone ? "false" : "menu"); if (!phone) a.setAttribute("aria-expanded", "false");
    a.addEventListener("click", function (e) {
      e.preventDefault();
      if (phone) { location.href = nativeUrl(a.getAttribute("data-maps") === "dir" || /direction/i.test(a.textContent)); return; }
      if (menu && opener === a) close(); else open(a, e);
    });
  });
  /* the small menu follows its button, so it closes once the page has really scrolled away (not on tiny scroll movements) */
  window.addEventListener("scroll", function () { if (menu && !menu.classList.contains("sheet") && Math.abs(window.scrollY - openY) > 40) close(); }, { passive: true });
  window.addEventListener("resize", close);
})();

/* Floating WhatsApp chatbot button (+91 70390 85118), just below the "Need help?" Comet button, on laptops and phones */
(function () {
  "use strict";
  if (document.querySelector(".wa-float")) return;
  var num = ((window.AMUWA_CONFIG || {}).WHATSAPP) || "917039085118";
  var a = document.createElement("a");
  a.className = "wa-float"; a.href = "https://wa.me/" + num + "?text=Namaste"; a.target = "_blank"; a.rel = "noopener";
  a.setAttribute("aria-label", "Chat with us on WhatsApp");
  a.innerHTML = '<span class="wa-float-l">Chat with us on WhatsApp</span><span class="wa-float-b"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.2 8.6c.2-.5.6-.5.9-.5h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .4-.1.6l-.4.5c-.1.1-.2.3-.1.5.4.8 1.2 1.6 2 2 .2.1.4 0 .5-.1l.5-.6c.1-.2.4-.2.6-.1l1.5.7c.2.1.3.3.3.5v.4c0 .4-.2.8-.6 1-.6.3-1.3.4-2 .2-2.2-.7-4-2.5-4.7-4.7-.2-.7-.1-1.4.2-2" fill="currentColor" stroke="none"/></svg></span>';
  document.body.appendChild(a);
  /* show the label for a few seconds once per visit, so visitors notice it */
  var seen = false; try { seen = sessionStorage.getItem("wa_float_seen") === "1"; sessionStorage.setItem("wa_float_seen", "1"); } catch (e) {}
  if (!seen) setTimeout(function () { a.classList.add("peek"); setTimeout(function () { a.classList.remove("peek"); }, 6000); }, 2500);
})();

/* See AIQR in action: picks the light video on phones, loads it only on play, and plays reliably on one tap */
(function () {
  "use strict";
  var box = document.querySelector("[data-aqv]"); if (!box) return;
  var vid = box.querySelector("video"), cover = box.querySelector(".aqv-cover"),
      t = box.querySelector(".aqv-t"), sub = box.querySelector(".aqv-s"), cta = box.querySelector(".aqv-cta");
  var sm = matchMedia("(max-width: 760px)").matches, url = (sm && box.getAttribute("data-src-sm")) || box.getAttribute("data-src") || "";
  var started = false;
  function soon() {
    if (box.classList.contains("is-soon")) return;
    box.classList.add("is-soon"); vid.hidden = true; cover.hidden = false;
    t.textContent = "The 90-second tour is coming soon"; sub.textContent = "Meanwhile, book a free demo and see AIQR live."; cta.hidden = false;
  }
  if (!url) soon();                      /* only a truly missing address hides it; a HEAD check could fail for other reasons */
  vid.addEventListener("error", function () { if (started) return; soon(); });
  function play() {
    if (started || box.classList.contains("is-soon")) return;
    started = true; cover.hidden = true; vid.hidden = false;
    if (!vid.getAttribute("src")) vid.setAttribute("src", url);
    vid.load();
    var tryPlay = function () {
      var pr = vid.play();
      if (pr && pr.catch) pr.catch(function () { vid.controls = true; /* the visitor can press the built-in control */ });
    };
    if (vid.readyState >= 2) tryPlay();                                   /* enough is loaded: play now */
    else vid.addEventListener("canplay", tryPlay, { once: true });        /* otherwise play the moment it can */
    setTimeout(function () { if (vid.paused && vid.currentTime === 0) tryPlay(); }, 400);   /* a safety nudge */
  }
  /* a spinner whenever the video waits for data, so it never looks frozen */
  ["waiting","stalled","seeking"].forEach(function (ev) { vid.addEventListener(ev, function () { box.classList.add("is-buffering"); }); });
  ["playing","canplay","pause","ended"].forEach(function (ev) { vid.addEventListener(ev, function () { box.classList.remove("is-buffering"); }); });
  vid.addEventListener("loadstart", function () { if (started) box.classList.add("is-buffering"); });
  cover.addEventListener("click", function (e) { if (e.target.closest(".aqv-cta")) return; play(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (!es[0].isIntersecting && started && !vid.paused) vid.pause(); }, { threshold: 0.2 }).observe(box);
})();;;


/* AIQR standee in 3D: a full turn as its section scrolls through the screen (laptops, tablets and phones); a fixed angle with reduced motion */
(function () {
  "use strict";
  var stage = document.querySelector("[data-aq3d]"); if (!stage) return;
  var std = stage.querySelector(".aq3d-std");
  /* it turns only while the visitor scrolls, so it also runs when the phone asks for reduced motion (battery saver, "remove animations") */
  var on = false, raf = 0;
  function frame() {
    raf = 0; var r = stage.getBoundingClientRect(), vh = innerHeight;
    var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));      /* 0 as it enters, 1 as it leaves */
    var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;          /* ease in and out */
    std.style.setProperty("--a", (-22 + e * 360).toFixed(2) + "deg");
  }
  function ask() { if (on && !raf) raf = requestAnimationFrame(frame); }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { on = es[0].isIntersecting; ask(); }, { rootMargin: "120px 0px" }).observe(stage);
  else on = true;
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); frame();
})();

/* Hero in 3D: the scene leans a few degrees toward the mouse (laptops with a mouse, above 820 px) */
(function () {
  "use strict";
  var hero = document.querySelector(".hz"), st = document.querySelector(".hz-stage"); if (!hero || !st) return;
  if (!matchMedia("(hover:hover) and (pointer:fine) and (min-width: 821px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var raf = 0, x = 0, y = 0;
  hero.addEventListener("pointermove", function (ev) {
    var r = hero.getBoundingClientRect(); x = ((ev.clientX - r.left) / r.width - .5) * 2; y = ((ev.clientY - r.top) / r.height - .5) * 2;
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; st.style.setProperty("--mx", x.toFixed(3)); st.style.setProperty("--my", y.toFixed(3)); });
  });
  hero.addEventListener("pointerleave", function () { st.style.setProperty("--mx", "0"); st.style.setProperty("--my", "0"); });
})();


/* Growth path: the steps rise into place, one after another, when the section comes into view (laptops) */
(function () {
  "use strict";
  var stages = document.querySelectorAll("[data-gx]"); if (!stages.length) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;   /* everything simply stays visible */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .25 });
  Array.prototype.forEach.call(stages, function (st) { st.classList.add("gx-ready"); io.observe(st); });
})();

/* Free WhatsApp growth audit: a short form saved to the "Contact Enquiries" tab of the Google Sheet */
(function () {
  "use strict";
  var form = document.getElementById("audit-form"); if (!form) return;
  var C = window.AMUWA_CONFIG || {}, box = form.closest(".fa-card"), thanks = box.querySelector(".fa-thanks"), fail = form.querySelector(".fa-fail"), btn = form.querySelector("button[type=submit]");
  var id = null, busy = false;
  function field(n) { return form.elements[n]; }
  function err(n, m) { var f = field(n).closest(".fa-f"), e = f.querySelector(".fa-err"); f.classList.toggle("bad", !!m); e.textContent = m || ""; if (m) field(n).setAttribute("aria-invalid", "true"); else field(n).removeAttribute("aria-invalid"); return !m; }
  function check(n) {
    var v = String(field(n).value || "").trim();
    if (n === "name") return err(n, v ? "" : "Please enter your name.");
    if (n === "phone") return err(n, /^[6-9]\d{9}$/.test(v) ? "" : "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.");
    if (n === "business") return err(n, v ? "" : "Please enter your business name.");
    if (n === "industry") return err(n, v ? "" : "Please choose your industry.");
    return true;
  }
  field("phone").addEventListener("input", function () { this.value = this.value.replace(/\D/g, "").slice(0, 10); });
  ["name", "phone", "business", "industry"].forEach(function (n) { field(n).addEventListener("blur", function () { if (field(n).value) check(n); }); });
  form.addEventListener("submit", function (e) {
    e.preventDefault(); if (busy) return;
    var ok = ["name", "phone", "business", "industry"].map(check).every(Boolean);
    if (!ok) { var first = form.querySelector(".fa-f.bad input, .fa-f.bad select"); if (first) first.focus(); return; }
    if (field("website_hp").value) return;   /* a bot filled the hidden field */
    busy = true; btn.disabled = true; btn.textContent = "Sending…"; fail.hidden = true;
    id = id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
    var link = String(field("link").value || "").trim(), name = String(field("name").value).trim();
    var data = { form: "Contact Enquiries", submission_id: id, name: name, phone: "+91 " + field("phone").value, country: "India",
      business: String(field("business").value).trim(), service: "Free WhatsApp growth audit",
      message: "Free audit request. Industry: " + field("industry").value + (link ? ". Website or Instagram: " + link : ""),
      page: location.pathname.replace(/^\//, "") || "free-whatsapp-audit.html",
      submitted_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }), consent: "Yes" };
    function done() {
      if (window.amuwaTrack) window.amuwaTrack("generate_lead", { form: "free audit", service: "Free WhatsApp growth audit" });
      thanks.querySelector(".fa-name").textContent = name.split(" ")[0];
      form.hidden = true; thanks.hidden = false; thanks.focus();
    }
    function bad() { busy = false; btn.disabled = false; btn.textContent = "Get my free audit"; fail.hidden = false; }
    if (C.DEMO_MODE) { done(); return; }
    if (!C.SHEET_URL) { bad(); return; }
    var ac = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); }, 20000);
    fetch(C.SHEET_URL, { method: "POST", body: JSON.stringify(data), redirect: "follow", signal: ac ? ac.signal : undefined })
      .then(function (r) { clearTimeout(tm); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) { if (j && j.ok) done(); else bad(); })
      .catch(bad);
  });
})();

/* WhatsApp API cost calculator: Amuwa's plan plus an estimate of Meta's message charges, worked out in the browser */
(function () {
  "use strict";
  var root = document.getElementById("cost-calc"); if (!root) return;
  var PLANS = { m: { months: 1, price: 2000 }, "6": { months: 6, price: 8000 }, "12": { months: 12, price: 12000 } };
  var $ = function (s) { return root.querySelector(s); };
  var fmt = function (n) { return "\u20b9" + Math.round(n).toLocaleString("en-IN"); };
  function pair(name) {   /* each slider and its number box move together */
    var r = root.querySelector('input[type=range][name="' + name + '"]'), n = root.querySelector('input[type=number][name="' + name + '"]');
    r.addEventListener("input", function () { n.value = r.value; calc(); });
    n.addEventListener("input", function () { var v = Math.max(0, Math.min(+r.max, +n.value || 0)); r.value = v; calc(); });
  }
  ["mkt", "utl", "otp"].forEach(pair);
  Array.prototype.forEach.call(root.querySelectorAll("input[name=plan], .cc-rates input"), function (el) { el.addEventListener("input", calc); el.addEventListener("change", calc); });
  var used = false;   /* tell Analytics once per visit that the calculator was used */
  root.addEventListener("input", function () { if (!used && window.amuwaTrack) { used = true; window.amuwaTrack("calculator_used", {}); } });
  function num(name) { var el = root.querySelector('input[type=number][name="' + name + '"]'); return Math.max(0, +el.value || 0); }
  function calc() {
    var plan = PLANS[(root.querySelector("input[name=plan]:checked") || {}).value || "m"];
    var planMonth = plan.price / plan.months;
    var meta = num("mkt") * num("r_mkt") + num("utl") * num("r_utl") + num("otp") * num("r_otp");
    var total = planMonth + meta;
    $(".cc-big").textContent = fmt(total);
    $(".cc-plan-m").textContent = fmt(planMonth);
    $(".cc-meta-m").textContent = fmt(meta);
    $(".cc-pay").textContent = plan.months === 1 ? fmt(plan.price) + " every month" : fmt(plan.price) + " for " + plan.months + " months";
    var pp = total ? planMonth / total * 100 : 100;
    $(".cc-bar .p").style.width = pp.toFixed(1) + "%"; $(".cc-bar .m").style.width = (100 - pp).toFixed(1) + "%";
  }
  calc();
})();


/* Phones: an industry finder at the top of the footer. Visitors pick their industry and see the services that help it grow
   (the same recommendations as each industry page's growth path), with links to learn more or ask for a free audit */
(function () {
  "use strict";
  var foot = document.querySelector("footer .wrap") || document.querySelector("footer"); if (!foot || document.querySelector(".fx-find")) return;
  var D = [{"n": "Real estate", "p": "real-estate.html", "s": [["Meta Ads", "meta-ads.html"], ["WhatsApp API", "whatsapp-business-api.html"], ["AI Calling", "ai-calling.html"], ["AI CRM", "ai-crm.html"]], "g": "More site visits, more bookings"}, {"n": "Education", "p": "education.html", "s": [["AIQR", "aiqr.html"], ["WhatsApp API", "whatsapp-business-api.html"], ["AI Calling", "ai-calling.html"], ["Business Automation", "business-automation.html"]], "g": "More admissions every session"}, {"n": "Jewellery", "p": "jewellery.html", "s": [["Social Media", "social-media-marketing.html"], ["WhatsApp API", "whatsapp-business-api.html"], ["AIQR", "aiqr.html"]], "g": "Repeat customers every festival"}, {"n": "Fashion and retail", "p": "fashion-retail.html", "s": [["Meta Ads", "meta-ads.html"], ["WhatsApp API", "whatsapp-business-api.html"], ["AIQR", "aiqr.html"]], "g": "More repeat shoppers every season"}, {"n": "Retail and e-commerce", "p": "retail-ecommerce.html", "s": [["Meta Ads", "meta-ads.html"], ["WhatsApp API", "whatsapp-business-api.html"], ["Business Automation", "business-automation.html"], ["AI CRM", "ai-crm.html"]], "g": "More repeat orders"}, {"n": "Healthcare and clinics", "p": "healthcare-clinics.html", "s": [["WhatsApp API", "whatsapp-business-api.html"], ["Appointo", "appointo.html"], ["Business Automation", "business-automation.html"]], "g": "Fuller schedules, better care"}, {"n": "Restaurants", "p": "restaurants.html", "s": [["Meta Ads", "meta-ads.html"], ["AIQR", "aiqr.html"], ["WhatsApp API", "whatsapp-business-api.html"]], "g": "More tables filled, more regulars"}, {"n": "Hotels and hospitality", "p": "hotels-hospitality.html", "s": [["Meta Ads", "meta-ads.html"], ["WhatsApp API", "whatsapp-business-api.html"], ["AI Calling", "ai-calling.html"], ["AIQR", "aiqr.html"]], "g": "More direct bookings and return guests"}, {"n": "Travel and tourism", "p": "travel-tourism.html", "s": [["Meta Ads", "meta-ads.html"], ["WhatsApp API", "whatsapp-business-api.html"], ["AI Calling", "ai-calling.html"], ["Business Automation", "business-automation.html"]], "g": "More packages booked, more referrals"}, {"n": "Automobile", "p": "automobile.html", "s": [["Meta Ads", "meta-ads.html"], ["AI Calling", "ai-calling.html"], ["AI CRM", "ai-crm.html"], ["WhatsApp API", "whatsapp-business-api.html"]], "g": "More test drives, more service visits"}, {"n": "Manufacturing", "p": "manufacturing.html", "s": [["WhatsApp API", "whatsapp-business-api.html"], ["AI CRM", "ai-crm.html"], ["Business Automation", "business-automation.html"], ["CrocoDial", "crocodial.html"]], "g": "More repeat orders from dealers"}, {"n": "Beauty and wellness", "p": "beauty-wellness.html", "s": [["Social Media", "social-media-marketing.html"], ["Appointo", "appointo.html"], ["WhatsApp API", "whatsapp-business-api.html"]], "g": "Fuller appointment books"}];
  var box = document.createElement("div"); box.className = "fx-find";
  box.innerHTML = '<p class="fx-h" id="fx-h">Find the right service for your business</p>' +
    '<label class="fx-l" for="fx-sel">Your industry</label><select id="fx-sel" aria-describedby="fx-h"><option value="">Choose your industry</option>' +
    D.map(function (d, i) { return '<option value="' + i + '">' + d.n + '</option>'; }).join("") + '</select>' +
    '<div class="fx-out" aria-live="polite"><p class="fx-hint">Pick your industry to see the services that grow it.</p></div>';
  foot.insertBefore(box, foot.firstChild);
  var sel = box.querySelector("select"), out = box.querySelector(".fx-out");
  sel.addEventListener("change", function () {
    var d = D[+sel.value]; if (sel.value === "") { out.innerHTML = '<p class="fx-hint">Pick your industry to see the services that grow it.</p>'; return; }
    out.innerHTML = '<p class="fx-for">Recommended for ' + d.n.toLowerCase() + ':</p><ul class="fx-svcs">' +
      d.s.map(function (s) { return '<li><a href="' + s[1] + '">' + s[0] + '</a></li>'; }).join("") + '</ul>' +
      '<p class="fx-goal">' + d.g + '</p><div class="fx-btns"><a class="btn btn-red" href="' + d.p + '">See how it works</a><a class="btn btn-line" href="free-whatsapp-audit.html">Get a free audit</a></div>';
    if (window.amuwaTrack) window.amuwaTrack("industry_finder", { industry: d.n });
  });
})();

/* Phones draw far sections only when needed; for a jump to a section (#contact and similar), draw the whole page first so it lands exactly */
(function () {
  "use strict";
  var root = document.documentElement; if (!root.classList.contains("lite")) return;
  function same(a) {
    if (a.origin !== location.origin) return false;
    var p = a.pathname.replace(/\/index\.html$/, "/"), q = location.pathname.replace(/\/index\.html$/, "/");
    return p === q;
  }
  function go(hash) {
    var el = hash && hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1))); if (!el) return false;
    root.classList.add("cv-off");
    var n = 0, calm = 0;
    function jump() { el.scrollIntoView({ behavior: "auto", block: "start" }); }
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      jump();
      /* images and animations above can still change the page height: keep the target in place until it holds still */
      var t = setInterval(function () {
        n++; if (Math.abs(el.getBoundingClientRect().top) > 12) { jump(); calm = 0; } else calm++;
        if (calm >= 5 || n > 40) clearInterval(t);
      }, 120);
    }); });
    return true;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href*='#']"); if (!a || !a.hash || !same(a) || e.defaultPrevented) return;
    if (go(a.hash)) { e.preventDefault(); if (history.pushState) history.pushState(null, "", a.hash); }
  });
  if (location.hash) addEventListener("load", function () { go(location.hash); });
})();


/* All services page: search and group filters */
(function () {
  "use strict";
  var q = document.getElementById("sv-q"); if (!q) return;
  var groups = [].slice.call(document.querySelectorAll(".sv-g")), chips = [].slice.call(document.querySelectorAll(".sv-chip")), none = document.querySelector(".sv-none"), g = "all";
  function apply() {
    var t = q.value.trim().toLowerCase(), shown = 0;
    groups.forEach(function (sec) {
      var inGroup = g === "all" || sec.getAttribute("data-g") === g, n = 0;
      [].forEach.call(sec.querySelectorAll("li"), function (li) {
        var ok = inGroup && (!t || li.firstElementChild.getAttribute("data-name").indexOf(t) > -1);
        li.hidden = !ok; if (ok) n++;
      });
      sec.hidden = n === 0; shown += n;
    });
    none.hidden = shown > 0;
  }
  q.addEventListener("input", apply);
  chips.forEach(function (c) { c.addEventListener("click", function () {
    g = c.getAttribute("data-g");
    chips.forEach(function (x) { var on = x === c; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
    apply();
  }); });
  /* "Find by industry" scrolls to the industry finder in the footer */
  var f = document.querySelector("[data-finder]");
  if (f) f.addEventListener("click", function (e) { var sel = document.getElementById("fx-sel"); if (!sel) return; e.preventDefault(); sel.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(function () { sel.focus(); }, 500); });
})();


/* Growth path on phones: the line fills downward, and each step's dot lights up, as the visitor scrolls */
(function () {
  "use strict";
  var paths = document.querySelectorAll(".gx-path"); if (!paths.length) return;
  var mq = matchMedia("(max-width:980px)"), ticking = false;
  function update() {
    ticking = false;
    Array.prototype.forEach.call(paths, function (path) {
      var items = path.children;
      if (!mq.matches) { path.style.removeProperty("--gxp"); Array.prototype.forEach.call(items, function (li) { li.classList.remove("gx-hit"); }); return; }
      var r = path.getBoundingClientRect(), mark = innerHeight * .64, top = r.top + 24, len = Math.max(1, r.height - 48);
      path.style.setProperty("--gxp", Math.min(1, Math.max(0, (mark - top) / len)).toFixed(3));
      Array.prototype.forEach.call(items, function (li) { li.classList.toggle("gx-hit", li.getBoundingClientRect().top + 36 <= mark); });
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener("scroll", req, { passive: true }); addEventListener("resize", req); update();
})();

/* "How it helps your business": a swipeable slider with arrows, dots and a gentle auto-advance */
(function () {
  "use strict";
  var wrap = document.querySelector("[data-hbs]"); if (!wrap) return;
  var ul = wrap.querySelector(".hb-slider"), items = Array.prototype.slice.call(ul.children); if (items.length < 2) return;
  var nav = document.createElement("div"); nav.className = "hbs-nav";
  function arrow(dir) { var b = document.createElement("button"); b.type = "button"; b.className = "hbs-b"; b.setAttribute("aria-label", dir < 0 ? "Previous" : "Next");
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (dir < 0 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6") + '"/></svg>'; return b; }
  var prev = arrow(-1), next = arrow(1), dots = document.createElement("div"); dots.className = "hbs-dots";
  items.forEach(function (li, i) { var d = document.createElement("button"); d.type = "button"; d.setAttribute("aria-label", "Show card " + (i + 1)); d.addEventListener("click", function () { user(); to(i); }); dots.appendChild(d); });
  nav.appendChild(prev); nav.appendChild(dots); nav.appendChild(next); ul.insertAdjacentElement("afterend", nav);
  var cur = 0, timer = null, visible = false, stopped = false, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function left(i) { var li = items[i]; return li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2; }
  function to(i) { i = (i + items.length) % items.length; ul.scrollTo({ left: left(i), behavior: reduce ? "auto" : "smooth" }); mark(i); }
  function mark(i) { cur = i; Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle("on", k === i); d.setAttribute("aria-current", k === i ? "true" : "false"); }); }
  function nearest() { var c = ul.scrollLeft + ul.clientWidth / 2, best = 0, bd = 1e9; items.forEach(function (li, i) { var d = Math.abs(li.offsetLeft + li.offsetWidth / 2 - c); if (d < bd) { bd = d; best = i; } }); return best; }
  var raf = 0; ul.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; mark(nearest()); }); }, { passive: true });
  function user() { stopped = true; clearTimeout(timer); }
  prev.addEventListener("click", function () { user(); to(nearest() - 1); });
  next.addEventListener("click", function () { user(); to(nearest() + 1); });
  ["pointerdown", "touchstart", "wheel", "keydown"].forEach(function (ev) { ul.addEventListener(ev, user, { passive: true }); });
  function tick() { clearTimeout(timer); if (!stopped && visible && !reduce) timer = setTimeout(function () { to(cur + 1); tick(); }, 4500); }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; tick(); }, { threshold: .4 }).observe(ul);
  mark(0); addEventListener("resize", function () { ul.scrollTo({ left: left(cur), behavior: "auto" }); });
})();

/* Numbers band count-up */
(function(){var g=document.getElementById("amNg");if(!g||!("IntersectionObserver" in window))return;
if(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)return;
var bs=[].slice.call(g.querySelectorAll("b")),done=false;
bs.forEach(function(b){if(+b.getAttribute("data-to")!==2007)b.textContent="0"+b.getAttribute("data-suf")});
new IntersectionObserver(function(es,o){if(!es[0].isIntersecting||done)return;done=true;o.disconnect();
bs.forEach(function(b){var to=+b.getAttribute("data-to");if(to===2007)return;var t0=performance.now();(function f(t){var p=Math.min(1,(t-t0)/1400),e=1-Math.pow(1-p,3);b.textContent=Math.round(to*e).toLocaleString("en-IN")+b.getAttribute("data-suf");if(p<1)requestAnimationFrame(f)})(t0)})},{threshold:.4}).observe(g)})();

/* Product tabs: one group at a time (AI System, Channels, Social Media) */
(function(){var wrap=document.querySelector(".h2-plat2");if(!wrap)return;var gps=[].slice.call(wrap.querySelectorAll(".h2-gp"));if(gps.length<2)return;
var names=["AI System","Channels","Social Media"];var bar=document.createElement("div");bar.className="ux-tabs";bar.setAttribute("role","tablist");bar.setAttribute("aria-label","Product groups");
var pill=document.createElement("span");pill.className="ux-pill";bar.appendChild(pill);var tabs=[];
gps.forEach(function(g,i){var b=document.createElement("button");b.type="button";b.className="ux-tab";b.setAttribute("role","tab");b.textContent=names[i]||("Group "+(i+1));b.addEventListener("click",function(){sel(i,true)});
b.addEventListener("keydown",function(e){var k=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!k)return;e.preventDefault();var n=(i+k+gps.length)%gps.length;sel(n,true);tabs[n].focus()});bar.appendChild(b);tabs.push(b)});
wrap.parentNode.insertBefore(bar,wrap);wrap.classList.add("ux-on");
function move(i){var t=tabs[i];pill.style.width=t.offsetWidth+"px";pill.style.transform="translateX("+t.offsetLeft+"px)";var st=gps[i].getAttribute("style")||"";var c=/--c:([^;]+)/.exec(st),tt=/--t:([^;]+)/.exec(st);if(c)bar.style.setProperty("--c",c[1]);if(tt)bar.style.setProperty("--t",tt[1])}
function sel(i,focus){gps.forEach(function(g,j){g.hidden=j!==i});tabs.forEach(function(t,j){t.setAttribute("aria-selected",j===i?"true":"false");t.tabIndex=j===i?0:-1});move(i)}
sel(0);addEventListener("resize",function(){var i=tabs.findIndex(function(t){return t.getAttribute("aria-selected")==="true"});move(Math.max(i,0))});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){var i=tabs.findIndex(function(t){return t.getAttribute("aria-selected")==="true"});move(Math.max(i,0))})})();

/* newsletter: "Unsubscribe" link from the newsletter email (newsletter.html?unsubscribe=<token>).
   Asks first, then tells the server; link scanners in email apps only open the page, so they never unsubscribe anyone. */
(function () {
  "use strict";
  var t = (new URLSearchParams(location.search).get("unsubscribe") || "").trim(), C = window.AMUWA_CONFIG;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t) || !C || !C.SUPABASE_URL) return;
  var host = document.querySelector(".pg-hero .wrap") || document.querySelector("main"); if (!host) return;
  var box = document.createElement("div"); box.className = "nl-unsub"; box.setAttribute("role", "region"); box.setAttribute("aria-label", "Unsubscribe");
  box.innerHTML = '<h2>Unsubscribe from the Amuwa newsletter?</h2><p>You will stop receiving our newsletter emails.</p><div class="btns"><button class="btn btn-red" type="button" data-yes>Unsubscribe</button><a class="btn btn-line" href="newsletter.html">Keep me subscribed</a></div><p class="nl-msg" role="status" aria-live="polite"></p>';
  var h1 = host.querySelector("h1"); if (h1 && h1.nextSibling) host.insertBefore(box, h1.nextSibling); else host.appendChild(box);
  var yes = box.querySelector("[data-yes]"), msg = box.querySelector(".nl-msg");
  yes.addEventListener("click", function () {
    yes.disabled = true; msg.textContent = "Please wait…";
    fetch(String(C.SUPABASE_URL).replace(/\/+$/, "") + "/functions/v1/newsletter-unsubscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t: t }) })
      .then(function (r) { if (!r.ok) throw 0; box.innerHTML = '<h2>You are unsubscribed</h2><p>You will not get any more newsletter emails from us. Changed your mind? You can subscribe again below at any time.</p>'; try { history.replaceState(null, "", "newsletter.html"); } catch (e) {} })
      .catch(function () { yes.disabled = false; msg.textContent = "Could not unsubscribe right now. Please try again, or email us and we will do it for you."; });
  });
  box.scrollIntoView({ block: "center" });
})();

/* phones: while someone is typing in a form, hide the bottom "Book a free demo" bar, the WhatsApp button and the
   chat bubble, so they never sit on top of the field (the keyboard leaves only half the screen). Back when they finish. */
(function () {
  "use strict";
  var html = document.documentElement, t = 0;
  function field(el) { return !!(el && el.matches && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]):not([type=reset]):not([type=range]):not([type=file]):not([type=hidden]),textarea,select,[contenteditable="true"]')); }
  document.addEventListener("focusin", function (e) { if (field(e.target)) { clearTimeout(t); html.classList.add("is-typing"); } });
  document.addEventListener("focusout", function (e) {
    if (!field(e.target)) return;
    clearTimeout(t); t = setTimeout(function () { if (!field(document.activeElement)) html.classList.remove("is-typing"); }, 150);   /* moving to the next field keeps them hidden */
  });
})();
