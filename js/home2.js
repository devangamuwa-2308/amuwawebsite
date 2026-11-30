/* Demo 2 home: product demo tabs (click or arrow keys) */
(function () {
  "use strict";
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".h2-tab")); if (!tabs.length) return;
  function show(k, focus) {
    tabs.forEach(function (t, i) {
      var on = i === k, p = document.getElementById(t.getAttribute("aria-controls"));
      t.classList.toggle("on", on); t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; p.hidden = !on;
    });
    if (focus) tabs[k].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(i); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); show((i + 1) % tabs.length, true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); show((i - 1 + tabs.length) % tabs.length, true); }
      if (e.key === "Home") { e.preventDefault(); show(0, true); }
      if (e.key === "End") { e.preventDefault(); show(tabs.length - 1, true); }
    });
  });
})();

/* Hero: one phone that plays WhatsApp Business API, then RCS Messaging, then Meta Ads, and repeats */
(function () {
  "use strict";
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".h2-hs-tab")), scenes = Array.prototype.slice.call(document.querySelectorAll(".h2-hs"));
  if (!scenes.length) return;
  var cur = 0, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function show(k) {
    cur = k;
    scenes.forEach(function (s, i) { s.hidden = i !== k; });
    tabs.forEach(function (t, i) { t.classList.toggle("on", i === k); t.setAttribute("aria-pressed", String(i === k)); });
  }
  tabs.forEach(function (t, i) { t.addEventListener("click", function () { show(i); }); });
  if (reduce) return;
  /* when a channel's story finishes (its step goes back to -1), move to the next channel */
  scenes.forEach(function (s, i) {
    var stage = s.querySelector("[data-play]"); if (!stage) return;
    var seenEnd = false;
    new MutationObserver(function () {
      var st = stage.dataset.step;
      if (st === "2") seenEnd = true;
      if (st === "-1" && seenEnd && i === cur && !s.hidden) { seenEnd = false; show((cur + 1) % scenes.length); }
    }).observe(stage, { attributes: true, attributeFilter: ["data-step"] });
  });
})();

/* "Explore more" buttons: show the hidden products / industries in place, and hide them again */
(function () {
  "use strict";
  Array.prototype.forEach.call(document.querySelectorAll("[data-more]"), function (btn) {
    var key = btn.getAttribute("data-more"), items = document.querySelectorAll('[data-more-item="' + key + '"]');
    var lab = btn.querySelector(".ml"), more = lab ? lab.textContent : "", less = btn.getAttribute("data-less-label");
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      Array.prototype.forEach.call(items, function (el) { el.hidden = !open; if (open) { el.classList.remove("h2-reveal"); void el.offsetWidth; el.classList.add("h2-reveal"); } });
      btn.setAttribute("aria-expanded", String(open));
      if (lab) lab.textContent = open ? less : more;
      if (open && items[0]) { var a = items[0].querySelector("a") || items[0]; if (a && a.focus) a.focus({ preventScroll: true }); }
      else btn.closest("section").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  });
})();

/* How it works: the steps light up in order as the line flows from step 1 to step 5 (replays when you come back) */
(function () {
  "use strict";
  var hw = document.querySelector("[data-hw]"); if (!hw) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { hw.classList.add("in"); return; }
  new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio >= .3) hw.classList.add("in"); else if (!e.isIntersecting) hw.classList.remove("in"); }); }, { threshold: [0, .3] }).observe(hw);
})();

/* Hero: the three AI agents take turns every 10 seconds (one full story each); tabs switch directly */
(function () {
  "use strict";
  var st = document.querySelector(".hz-stage[data-agent]"), tabs = Array.prototype.slice.call(document.querySelectorAll(".hz-at"));
  if (!st || !tabs.length) return;
  var cur = 0, timer = null, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function show(k) {
    cur = k; st.setAttribute("data-agent", tabs[k].getAttribute("data-ag") || String(k));   /* tabs can be in any order: each tab names its agent */
    tabs.forEach(function (t, i) { var on = i === k; t.classList.toggle("on", on); t.setAttribute("aria-selected", String(on)); });
  }
  function next() { show((cur + 1) % tabs.length); }
  function start() { clearInterval(timer); if (!reduce) timer = setInterval(next, 10000); }
  tabs.forEach(function (t, i) { t.addEventListener("click", function () { show(i); start(); }); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) start(); else clearInterval(timer); }).observe(st);
  else start();
})();

/* Business challenges visual: problems turn into fixes when the section comes into view (replays on return) */
(function () {
  "use strict";
  var cv = document.querySelector("[data-cv]"); if (!cv) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { cv.classList.add("in"); return; }
  new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio >= .3) cv.classList.add("in"); else if (!e.isIntersecting) cv.classList.remove("in"); }); }, { threshold: [0, .3] }).observe(cv);
})();

/* The AI world: pick an industry (auto-switching stops), replay the story, pause/play; on phones one side at a time */
(function () {
  "use strict";
  var ac = document.querySelector("[data-ac]"); if (!ac) return;
  var chips = Array.prototype.slice.call(ac.querySelectorAll(".ac-chip")), stage = ac.querySelector(".ac-stage");
  var sets = Array.prototype.slice.call(ac.querySelectorAll(".ac-set")), cur = 0, timer = null, sideT = null, visible = false, paused = false, userSide = false;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, mob = matchMedia("(max-width:820px)");
  var pauseBtn = ac.querySelector(".ac-pause"), sideBtns = Array.prototype.slice.call(ac.querySelectorAll(".ac-mtog button"));
  function setSide(s) { ac.setAttribute("data-side", s); sideBtns.forEach(function (b) { var on = b.getAttribute("data-side") === s; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); }); }
  function replay() {
    stage.classList.remove("play"); void stage.offsetWidth; stage.classList.add("play");
    clearTimeout(sideT); userSide = false;
    setSide(mob.matches ? "good" : "bad");   /* phones show only the "With Amuwa Automation" phone */
  }
  function setPaused(p) { paused = p; ac.classList.toggle("paused", p); if (pauseBtn) pauseBtn.setAttribute("aria-pressed", String(p)); schedule(); }
  function show(k, user) {
    cur = k;
    chips.forEach(function (c, i) { var on = i === k; c.classList.toggle("on", on); c.setAttribute("aria-selected", String(on)); });
    sets.forEach(function (s, i) { s.hidden = i !== k; });
    replay();
    if (user) setPaused(true);               /* the visitor chose an industry: stay on it */
    schedule();
  }
  function schedule() { clearTimeout(timer); if (!reduce && visible && !paused) timer = setTimeout(function () { show((cur + 1) % chips.length); }, mob.matches ? 10000 : 11000); }
  chips.forEach(function (c, i) { c.addEventListener("click", function () { show(i, true); }); });
    sideBtns.forEach(function (b) { b.addEventListener("click", function () { userSide = true; clearTimeout(sideT); setSide(b.getAttribute("data-side")); stage.classList.remove("play"); void stage.offsetWidth; stage.classList.add("play"); }); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    var v = es[0].isIntersecting;
    if (v && !visible) { visible = true; replay(); schedule(); } else if (!v) { visible = false; clearTimeout(timer); clearTimeout(sideT); }
  }, { threshold: .25 }).observe(stage);
  else { visible = true; schedule(); }
})();

/* Segmented switchers: a pill slides under the selected option, and a caption below explains it */
(function () {
  "use strict";
  var CAP = {
    "Sales agent": "Qualifies new enquiries and books demos on WhatsApp.",
    "Support agent": "Answers order questions on Instagram, day and night.",
    "Voice agent": "Answers calls in Hindi and 7 more Indian languages.",
    "DM Automation": "Replies to Instagram and Facebook DMs in seconds and books the demo.",
    "E-commerce": "Sizes, prices and delivery answered on WhatsApp in English.",
    "Fashion": "New arrivals and festive offers, replied in Marathi.",
    "Education": "Fee and batch questions answered in Bengali, counselling booked.",
    "Real Estate": "Price, brochure and site visit, answered in Hindi.",
    "Jewellery": "Bridal collections and showroom visits, replied in Gujarati.",
    "Healthcare": "Doctor appointments booked in Tamil, at any hour.",
    "Restaurants": "Tables booked and tonight's special shared in Telugu.",
    "WhatsApp Automation": "Instant replies, quick buttons and bookings on WhatsApp.",
    "Instagram DM Automation": "Every DM answered in seconds, and the lead saved.",
    "AI Calling": "Calls answered and booked in your customer's language.",
    "AI CRM": "Every lead followed from first message to won.",
    "AI Appointo": "Online bookings with reminders that fill your calendar."
  };
  [[".hz-agents", ".hz-at"], [".ac-chips", ".ac-chip"], [".h2-tabs", ".h2-tab"]].forEach(function (pair) {
    var box = document.querySelector(pair[0]); if (!box) return;
    var btns = Array.prototype.slice.call(box.querySelectorAll(pair[1])); if (!btns.length) return;
    box.classList.add("seg", "no-anim");
    var pill = document.createElement("span"); pill.className = "seg-pill"; pill.setAttribute("aria-hidden", "true"); box.insertBefore(pill, box.firstChild);
    var cap = document.createElement("p"); cap.className = "seg-cap"; cap.setAttribute("aria-live", "polite"); box.parentNode.insertBefore(cap, box.nextSibling);
    var last = null;
    function label(b) { return (b.textContent || "").replace(/\s+/g, " ").trim(); }
    function move() {
      var on = box.querySelector(pair[1] + ".on") || btns[0];
      pill.style.width = on.offsetWidth + "px";
      pill.style.transform = "translateX(" + on.offsetLeft + "px)";
      if (on !== last) {
        var txt = CAP[label(on)] || "";
        if (last) { cap.classList.add("swap"); setTimeout(function () { cap.textContent = txt; cap.classList.remove("swap"); }, 180); } else cap.textContent = txt;
        if (last && matchMedia("(max-width:820px)").matches && box.scrollWidth > box.clientWidth) box.scrollTo({ left: on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
        last = on;
      }
    }
    move();
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.remove("no-anim"); }); });
    new MutationObserver(move).observe(box, { attributes: true, subtree: true, attributeFilter: ["class"] });
    window.addEventListener("resize", function () { box.classList.add("no-anim"); move(); requestAnimationFrame(function () { box.classList.remove("no-anim"); }); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(move);
  });
})();
