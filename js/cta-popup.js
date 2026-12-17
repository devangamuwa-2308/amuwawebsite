/* "Book a Demo" and "Join Our Team" open one clean popup (native <dialog>) on every page.
   - Book a Demo  -> a short conversation, one question at a time (name, mobile, email, what they need, message), saved to
                     the same Google Sheet / Supabase row ("Contact Enquiries"), then "Thank you" and the Calendly booking step.
   - Join Our Team -> the same fields and the same Google Sheet row as the careers form ("Careers", CV saved to Drive).
   The popup only shows "Thank you" after the server has really confirmed the save. If the save fails, the visitor sees an
   error and can try again. (DEMO_MODE in js/config.js keeps its old meaning: testing only.)
   Without JavaScript, or in a browser without <dialog>, every button still works as the old link did. */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  var COUNTRIES = [["IN", "+91", 10, 10, "India"], ["AE", "+971", 9, 9, "UAE"], ["SA", "+966", 9, 9, "Saudi Arabia"], ["QA", "+974", 8, 8, "Qatar"], ["KW", "+965", 8, 8, "Kuwait"], ["OM", "+968", 8, 8, "Oman"], ["BH", "+973", 8, 8, "Bahrain"], ["US", "+1", 10, 10, "USA"], ["CA", "+1", 10, 10, "Canada"], ["GB", "+44", 10, 10, "United Kingdom"], ["AU", "+61", 9, 9, "Australia"], ["SG", "+65", 8, 8, "Singapore"], ["MY", "+60", 9, 10, "Malaysia"], ["NP", "+977", 10, 10, "Nepal"], ["BD", "+880", 10, 10, "Bangladesh"], ["LK", "+94", 9, 9, "Sri Lanka"], ["ZA", "+27", 9, 9, "South Africa"], ["KE", "+254", 9, 9, "Kenya"], ["NG", "+234", 10, 10, "Nigeria"], ["DE", "+49", 10, 11, "Germany"], ["FR", "+33", 9, 9, "France"], ["NZ", "+64", 8, 10, "New Zealand"]];
  var dlg = null, panes = {}, current = "", opener = null, scrollbar = 0;
  var ICON_X = '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  var ICON_SEND = '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>';
  var ICON_OK = '<svg viewBox="0 0 24 24" aria-hidden="true" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  var ICON_FILE = '<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>';

  var COPY = {
    demo: { title: "Book your free demo", sub: "Five quick questions, about a minute. Our team will call you within one working day." },
    join: { title: "Join our team", sub: "Students, freshers and experienced professionals: share your CV and grow with Amuwa." }
  };

  /* ---------- which links open the popup ---------- */
  var DEMO_RE = /(^|\s)book (a )?(free )?(\d+[- ]minute )?demo$/i;   // also "Book a free 30-minute demo"
  var JOIN_RE = /^(want to be part of the team\?\s*)?join (our team|the team|us)$/i;
  function kindOf(a) {
    var forced = a.getAttribute("data-popup");
    if (forced === "demo" || forced === "join") return forced;
    var href = a.getAttribute("href") || "";
    if (/^(tel:|mailto:|https?:)/i.test(href)) return "";          // call links and outside links are left alone
    var t = (a.textContent || "").replace(/\s+/g, " ").trim();
    if (t.length > 60) return "";
    if (DEMO_RE.test(t) && /(^|\/)(index\.html)?#contact$|^contact-us\.html$/.test(href)) return "demo";
    if (JOIN_RE.test(t)) return "join";
    return "";
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a"); if (!a || (dlg && dlg.contains(a))) return;
    var k = kindOf(a); if (!k || typeof HTMLDialogElement === "undefined") return;
    e.preventDefault(); open(k, a);
  }, true);
  window.amuwaOpenPopup = function (kind, from) { open(kind === "join" ? "join" : "demo", from || document.activeElement); };

  /* ---------- the dialog ---------- */
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function build() {
    dlg = el("dialog", "ctp");
    dlg.setAttribute("aria-labelledby", "ctp-h"); dlg.setAttribute("aria-describedby", "ctp-sub");
    dlg.innerHTML = '<div class="ctp-in"><button class="ctp-x" type="button" aria-label="Close">' + ICON_X + '</button>' +
      '<div class="ctp-hd"><h2 id="ctp-h"></h2><p id="ctp-sub"></p></div><div class="ctp-body"></div></div>';
    document.body.appendChild(dlg);
    dlg.querySelector(".ctp-x").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("mousedown", function (e) { dlg._down = e.target === dlg; });
    dlg.addEventListener("click", function (e) { if (e.target === dlg && dlg._down) dlg.close(); });   // click on the dim area closes
    dlg.addEventListener("close", onClose);
    dlg.addEventListener("cancel", function () { /* Escape: the browser closes it and fires "close" */ });
  }
  function lock(on) {
    var root = document.documentElement;
    if (on) { scrollbar = window.innerWidth - root.clientWidth; root.classList.add("ctp-lock"); if (scrollbar > 0) root.style.setProperty("--ctp-sb", scrollbar + "px"); }
    else { root.classList.remove("ctp-lock"); root.style.removeProperty("--ctp-sb"); }
  }
  function open(kind, from) {
    if (!dlg) build();
    opener = from || document.activeElement;
    if (!panes[kind]) { panes[kind] = kind === "demo" ? demoPane() : joinPane(); dlg.querySelector(".ctp-body").appendChild(panes[kind].root); }
    Object.keys(panes).forEach(function (k) { panes[k].root.hidden = k !== kind; });
    if (panes[kind].finished) panes[kind].reset();                  // a new visit starts with a fresh form
    current = kind;
    dlg.querySelector("#ctp-h").textContent = COPY[kind].title;
    dlg.querySelector("#ctp-sub").textContent = COPY[kind].sub;
    dlg.setAttribute("data-kind", kind);
    if (!dlg.open) { lock(true); dlg.showModal(); }
    if (panes[kind].opened) panes[kind].opened();
    dlg.querySelector(".ctp-in").scrollTop = 0; dlg.scrollTop = 0;
    if (panes[kind].focus) panes[kind].focus();
    if (window.amuwaTrack) window.amuwaTrack("popup_open", { popup: kind });
  }
  function onClose() {
    lock(false);
    Object.keys(panes).forEach(function (k) { if (panes[k].closed) panes[k].closed(); });
    var o = opener; opener = null; current = "";
    if (o && document.contains(o) && o.focus) { try { o.focus({ preventScroll: true }); } catch (x) { o.focus(); } }
  }

  /* ---------- small helpers shared by both forms ---------- */
  var uid = 0;
  function field(label, control, opts) {
    opts = opts || {}; var id = "ctp-" + (++uid);
    var f = el("div", "ctp-f" + (opts.cls ? " " + opts.cls : ""));
    var lab = el("label", null, label + (opts.req ? ' <span class="ctp-req" aria-hidden="true">*</span><span class="ctp-sr"> (required)</span>' : (opts.optional ? ' <em>(optional)</em>' : "")));
    lab.setAttribute("for", id); f.appendChild(lab);
    control.id = id; if (opts.req) { control.required = true; control.setAttribute("aria-required", "true"); }
    f.appendChild(opts.wrap ? opts.wrap(control) : control);
    if (opts.hint) { var hint = el("p", "ctp-hint"); hint.id = id + "-h"; f.appendChild(hint); f._hint = hint; }
    var err = el("p", "ctp-err"); err.id = id + "-e"; err.setAttribute("role", "alert"); f.appendChild(err);
    control.setAttribute("aria-describedby", (opts.hint ? id + "-h " : "") + id + "-e");
    f._err = err; f._ctl = control; return f;
  }
  function setErr(f, m) { f.classList.toggle("bad", !!m); f._err.textContent = m || ""; f._ctl.setAttribute("aria-invalid", m ? "true" : "false"); return !m; }
  function input(name, type, extra) { var i = el("input"); i.name = name; i.type = type || "text"; if (extra) Object.keys(extra).forEach(function (k) { i.setAttribute(k, extra[k]); }); return i; }
  function honey() { var h = input("website_hp", "text", { tabindex: "-1", autocomplete: "off", "aria-hidden": "true" }); h.className = "ctp-hp"; return h; }
  function busy(btn, on, label) {
    btn.disabled = !!on; btn.classList.toggle("sending", !!on);
    if (on) btn.setAttribute("aria-busy", "true"); else btn.removeAttribute("aria-busy");
    btn.querySelector(".ctp-bl").textContent = label;
  }
  function newId(p) { return (p || "") + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function page() { return location.pathname.split("/").pop() || "index.html"; }
  function sheet() { return (window.AMUWA_CONFIG || {}); }

  /* ======================= BOOK A DEMO: a short conversation, one question at a time =======================
     Same Google Sheet / Supabase row as before ("Contact Enquiries"). Each answer slides out to the left and the next
     question slides in from the right (Back reverses it). On phones the popup fills the visible screen and follows the
     keyboard (visualViewport), so the question, the box and the Continue button always stay in sight.
     "Thank you" only shows after the server has really confirmed the save. */
  var ICON_BACK = '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';
  var ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ICON_LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var CHOICES = [
    ["Get a quotation", '<path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a5 5 0 0 0 0-10"/>'],
    ["Know more about our services", '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/>'],
    ["Business enquiry", '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>'],
    ["Partnership", '<path d="M11 17l2 2a1.4 1.4 0 0 0 2-2M14 14l2.5 2.5a1.4 1.4 0 0 0 2-2L14 10M3 11l4-4 4 3 2-2 3 1 5 4M6 14l3 3"/>'],
    ["Other", '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>']
  ];
  /* phones: keep the popup the size of the screen that is left above the keyboard.
     Phones report the size while the keyboard is still sliding up, so it is measured again after a moment.
     When little height is left, "cvf-kb" switches the popup to a compact layout, and the box being typed in
     is scrolled into view inside the question area. */
  function followKeyboard(on) {
    var vv = window.visualViewport, root = document.documentElement, F = followKeyboard;
    if (!vv) return;
    if (!F.fn) {
      F.fn = function () {
        root.style.setProperty("--vvh", Math.round(vv.height) + "px");
        root.style.setProperty("--vvt", Math.round(vv.offsetTop) + "px");
        root.classList.toggle("cvf-kb", vv.height < 620 && innerWidth <= 560);
        var a = document.activeElement, st = a && a.closest && a.closest(".cvf-stage");
        if (st) {
          var box = (a.closest(".cvf-ph") || a).getBoundingClientRect(), r = st.getBoundingClientRect();
          if (box.bottom > r.bottom - 6) st.scrollTop += box.bottom - r.bottom + 10;
          else if (box.top < r.top + 4) st.scrollTop -= r.top - box.top + 10;
        }
      };
      F.later = function () { F.fn(); clearTimeout(F.t1); clearTimeout(F.t2); clearTimeout(F.t3); F.t1 = setTimeout(F.fn, 150); F.t2 = setTimeout(F.fn, 400); F.t3 = setTimeout(F.fn, 800); };
    }
    if (on) { F.fn(); vv.addEventListener("resize", F.later); vv.addEventListener("scroll", F.fn); addEventListener("resize", F.later); document.addEventListener("focusin", F.later); }
    else { vv.removeEventListener("resize", F.later); vv.removeEventListener("scroll", F.fn); removeEventListener("resize", F.later); document.removeEventListener("focusin", F.later); root.style.removeProperty("--vvh"); root.style.removeProperty("--vvt"); root.classList.remove("cvf-kb"); }
  }
  function demoPane() {
    var root = el("div", "ctp-pane cvf"), form = el("form", "cvf-form"), fin = false, cur = 0, moving = false, choice = "";
    form.noValidate = true; form.setAttribute("data-kind", "demo"); form.setAttribute("aria-label", "Book a free demo");
    var top = el("div", "cvf-top", '<button type="button" class="cvf-back" aria-label="Previous question">' + ICON_BACK + '<span>Back</span></button>' +
      '<div class="cvf-prog"><span class="cvf-count" aria-live="polite"></span><span class="cvf-bar" aria-hidden="true"><i></i></span></div>');
    var stage = el("div", "cvf-stage");
    var uidp = "cvf" + (++uid);
    function slide(q, body, opts) {
      opts = opts || {};
      var s = el("div", "cvf-slide");
      s.innerHTML = (opts.pre || "") + '<label class="cvf-q" for="' + uidp + "-" + opts.id + '">' + q + (opts.optional ? ' <span class="cvf-opt">Optional</span>' : "") + "</label>" +
        (opts.sub ? '<p class="cvf-sub">' + opts.sub + "</p>" : "");
      s.appendChild(body);
      var err = el("p", "cvf-err"); err.setAttribute("role", "alert"); s.appendChild(err); s._err = err;
      s.hidden = true; stage.appendChild(s); return s;
    }
    /* 1. name */
    var name = input("name", "text", { id: uidp + "-name", autocomplete: "name", autocapitalize: "words", enterkeyhint: "next", placeholder: "Enter your full name", maxlength: "80", "aria-required": "true" });
    var s1 = slide("What should we call you?", name, { id: "name" });
    /* 2. phone, with country code */
    var sel = el("select"); sel.name = "country"; sel.setAttribute("aria-label", "Country code"); sel.setAttribute("autocomplete", "tel-country-code");
    COUNTRIES.forEach(function (c, i) { var o = el("option"); o.value = c[0]; o.textContent = c[1] + " " + c[4]; o.setAttribute("data-i", i); sel.appendChild(o); });
    var ccShow = el("span", "cvf-cc");
    var ph = input("phone", "tel", { id: uidp + "-phone", inputmode: "numeric", autocomplete: "tel-national", enterkeyhint: "next", placeholder: "Enter your mobile number", "aria-required": "true" });
    var phRow = el("div", "cvf-ph"), ccBox = el("div", "cvf-ccbox"); ccBox.appendChild(ccShow); ccBox.appendChild(sel); phRow.appendChild(ccBox); phRow.appendChild(ph);
    var s2 = slide("Where can we reach you?", phRow, { id: "phone", pre: '<p class="cvf-hi"></p>', sub: "We'll call or WhatsApp you on this number." });
    /* 3. email (optional) */
    var mail = input("email", "email", { id: uidp + "-email", inputmode: "email", autocomplete: "email", enterkeyhint: "next", placeholder: "Enter your email address", autocapitalize: "off", spellcheck: "false" });
    var s3 = slide("What's your email address?", mail, { id: "email", optional: true, sub: "For your demo invite and a copy of our pricing." });
    /* 4. what they are looking for: cards, picking one moves on by itself */
    var grid = el("div", "cvf-cards"); grid.setAttribute("role", "radiogroup"); grid.setAttribute("aria-labelledby", uidp + "-q4");
    CHOICES.forEach(function (c, i) {
      var b = el("button", "cvf-card", '<span class="cvf-ci"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + c[1] + '</svg></span><span class="cvf-ct">' + c[0] + '</span><span class="cvf-ck" aria-hidden="true"></span>');
      b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false"); b.tabIndex = i === 0 ? 0 : -1; b.dataset.v = c[0];
      grid.appendChild(b);
    });
    var s4 = el("div", "cvf-slide"); s4.hidden = true;
    s4.innerHTML = '<p class="cvf-q" id="' + uidp + '-q4">What are you looking for?</p><p class="cvf-sub">Pick one.</p>';
    s4.appendChild(grid); s4._err = s4.appendChild(el("p", "cvf-err")); s4._err.setAttribute("role", "alert"); stage.appendChild(s4);
    /* 5. message (optional) */
    var ta = el("textarea"); ta.name = "message"; ta.id = uidp + "-message"; ta.rows = 4; ta.placeholder = "Write your message here..."; ta.maxLength = 2000; ta.setAttribute("enterkeyhint", "enter");
    var s5 = slide("Anything else you would like to tell us?", ta, { id: "message", optional: true, sub: "Your business, your goals, a good time to call." });
    var slides = [s1, s2, s3, s4, s5];
    var hp = honey(), msg = el("p", "ctp-msg"); msg.setAttribute("role", "alert");
    var foot = el("div", "cvf-foot");
    var btn = el("button", "btn btn-red btn-lg cvf-next", '<span class="ctp-bl">Continue</span>' + ICON_NEXT); btn.type = "button";
    var keyHint = el("span", "cvf-key", "or press <kbd>Enter</kbd>");
    var privacy = el("p", "cvf-privacy", ICON_LOCK + '<span>Your details are safe. We only use them to reply to you. <a href="privacy-policy.html">Privacy Policy</a></span>');
    var row = el("div", "cvf-actions"); row.appendChild(btn); row.appendChild(keyHint);
    foot.appendChild(msg); foot.appendChild(row); foot.appendChild(privacy);
    form.appendChild(top); form.appendChild(stage); form.appendChild(hp); form.appendChild(foot);
    var thanks = el("div", "ctp-thanks cvf-done", '<span class="ctp-tick">' + ICON_OK + '</span><h3 tabindex="-1"></h3>' +
      '<p>We have your details. Our team will call you within one working day, Monday to Saturday, 10:00 AM to 07:00 PM.</p>' +
      '<div class="cvf-done-b"><button type="button" class="btn btn-red cvf-home">Back to the website</button>' +
      '<a class="btn btn-line" href="https://wa.me/917039085118?text=Namaste" target="_blank" rel="noopener">Chat with us on WhatsApp</a></div>');
    thanks.hidden = true; thanks.tabIndex = -1; thanks.setAttribute("role", "status");
    thanks.querySelector(".cvf-home").addEventListener("click", function () { dlg.close(); });
    root.appendChild(form); root.appendChild(thanks);

    /* country code */
    function cc() { return COUNTRIES[+sel.options[sel.selectedIndex].getAttribute("data-i")]; }
    function applyCC() { var c = cc(); ph.maxLength = c[3]; ccShow.textContent = c[1]; if (ph.value.length > c[3]) ph.value = ph.value.slice(0, c[3]); }
    sel.addEventListener("change", function () { applyCC(); ph.focus(); }); applyCC();
    ph.addEventListener("input", function () { ph.value = ph.value.replace(/\D/g, "").slice(0, ph.maxLength); });

    /* checks, one per question */
    function bad(s, m) { s.classList.toggle("bad", !!m); s._err.textContent = m || ""; var c = s.querySelector("input:not([type=hidden]),textarea"); if (c) c.setAttribute("aria-invalid", m ? "true" : "false"); return !m; }
    var CHECK = [
      function () { var v = name.value.trim(); return bad(s1, v.replace(/[^A-Za-zÀ-ɏऀ-ॿ]/g, "").length < 2 ? "Please enter your name." : ""); },
      function () { var c = cc(), lo = c[2], hi = c[3], v = ph.value.trim();
        if (v.length < lo || v.length > hi || (c[0] === "IN" && !/^[6-9]/.test(v)))
          return bad(s2, c[0] === "IN" ? "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9." : "Enter a " + (lo === hi ? lo : lo + " to " + hi) + "-digit number for " + c[4] + ", without " + c[1] + ".");
        return bad(s2, ""); },
      function () { var v = mail.value.trim(); return bad(s3, v && !EMAIL.test(v) ? "Enter a valid email address, for example name@company.com." : ""); },
      function () { return bad(s4, choice ? "" : "Please pick one."); },
      function () { return true; }
    ];
    stage.addEventListener("input", function (e) { var s = e.target.closest(".cvf-slide.bad"); if (s) bad(s, ""); paint(); });

    /* what the footer shows for the current question */
    function first() { return name.value.trim().split(/\s+/)[0]; }
    function paint() {
      var last = cur === slides.length - 1;
      top.querySelector(".cvf-count").textContent = "Question " + (cur + 1) + " of " + slides.length;
      top.querySelector(".cvf-bar i").style.transform = "scaleX(" + ((cur + 1) / slides.length) + ")";
      top.querySelector(".cvf-back").hidden = cur === 0;
      var label = last ? "Submit Enquiry" : (cur === 2 && !mail.value.trim() ? "Skip" : "Continue");
      if (!sending) btn.querySelector(".ctp-bl").textContent = label;
      btn.classList.toggle("cvf-submit", last);
      btn.hidden = cur === 3 && !choice;                         // the cards move on by themselves
      keyHint.hidden = cur === 3 || last;
    }
    function inputOf(i) { return [name, ph, mail, grid.querySelector('[aria-checked="true"]') || grid.querySelector(".cvf-card"), ta][i]; }
    function show(i, dir) {
      if (i === cur || moving) return;
      var from = slides[cur], to = slides[i], d = dir || (i > cur ? 1 : -1);
      if (i === 1) s2.querySelector(".cvf-hi").textContent = first() ? "Nice to meet you, " + first() + "." : "";
      cur = i; paint(); msg.textContent = "";
      to.hidden = false;
      var target = inputOf(i);
      if (target && (window.matchMedia("(pointer:coarse)").matches ? i !== 3 : true)) { try { target.focus({ preventScroll: true }); } catch (x) { target.focus(); } }
      if (reduce || !to.animate) { from.hidden = true; return; }
      moving = true;
      var ease = "cubic-bezier(.22,1,.36,1)", ms = 420;
      from.style.pointerEvents = "none";
      from.animate([{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(" + (-d * 100) + "%)", opacity: 0 }], { duration: ms, easing: ease });
      var a = to.animate([{ transform: "translateX(" + (d * 100) + "%)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], { duration: ms, easing: ease });
      var ended = false, end = function () { if (ended) return; ended = true; from.hidden = true; from.style.pointerEvents = ""; moving = false; stage.scrollTop = 0; };
      a.onfinish = a.oncancel = end; setTimeout(end, ms + 60);   /* the timer is a safety net in case a browser drops the finish event */
    }
    function next() {
      if (moving || sending) return;
      if (!CHECK[cur]()) { var c = inputOf(cur); if (c) c.focus(); return; }
      if (cur < slides.length - 1) show(cur + 1, 1); else submit();
    }
    top.querySelector(".cvf-back").addEventListener("click", function () { if (cur > 0 && !sending) show(cur - 1, -1); });
    btn.addEventListener("click", next);
    form.addEventListener("submit", function (e) { e.preventDefault(); next(); });   // Enter in a box = Continue, never a surprise submit
    form.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" || e.isComposing) return;
      if (e.target.tagName === "TEXTAREA" || e.target.tagName === "BUTTON" || e.target.tagName === "A" || e.target.tagName === "SELECT") return;
      e.preventDefault(); next();
    });
    /* cards: click, or arrow keys and Space/Enter */
    var cards = Array.prototype.slice.call(grid.children);
    function pick(b, auto) {
      choice = b.dataset.v;
      cards.forEach(function (x) { var on = x === b; x.setAttribute("aria-checked", on ? "true" : "false"); x.tabIndex = on ? 0 : -1; });
      bad(s4, ""); paint();
      if (auto) setTimeout(function () { if (cur === 3) show(4, 1); }, reduce ? 0 : 380);
    }
    cards.forEach(function (b, i) {
      b.addEventListener("click", function () { pick(b, true); });
      b.addEventListener("keydown", function (e) {
        var k = e.key, j = -1;
        if (k === "ArrowDown" || k === "ArrowRight") j = (i + 1) % cards.length;
        if (k === "ArrowUp" || k === "ArrowLeft") j = (i - 1 + cards.length) % cards.length;
        if (j > -1) { e.preventDefault(); cards[j].focus(); pick(cards[j], false); }
      });
    });
    /* keep the box in view when the phone keyboard opens */
    stage.addEventListener("focusin", function (e) { setTimeout(function () { if (e.target.scrollIntoView) e.target.scrollIntoView({ block: "nearest" }); }, 300); });
    form.addEventListener("focusin", function () { if (window.amuwaWarmCalendly) window.amuwaWarmCalendly(); }, { once: true });

    /* sending: real server reply only, one at a time, safe retries */
    var sending = false, pendingId = null, lastKey = "";
    function post(data, attempt) {
      var C = sheet(), ctrl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
      return fetch(C.SHEET_URL, { method: "POST", body: JSON.stringify(data), signal: ctrl ? ctrl.signal : undefined, redirect: "follow" })
        .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
        .then(function (t) { var j; try { j = JSON.parse(t); } catch (x) { throw new Error("unreadable reply"); } return j; })
        .catch(function (err) { clearTimeout(timer); if (attempt < 2) return new Promise(function (res) { setTimeout(res, 1200); }).then(function () { return post(data, attempt + 1); }); throw err; });
    }
    function submit() {
      msg.textContent = "";
      for (var i = 0; i < CHECK.length; i++) if (!CHECK[i]()) { show(i, -1); return; }   // a fixed-up earlier answer: go back to it
      if (hp.value) return;
      var C = sheet(), c = cc(), data = {
        form: "Contact Enquiries", name: name.value.trim(), country: c[4], phone: c[1] + " " + ph.value,
        email: mail.value.trim().toLowerCase(), business: "", service: choice,
        message: ta.value.trim(), page: page(),
        submitted_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
      };
      var key = [data.phone, data.message, data.service].join("|");
      if (key !== lastKey) { pendingId = newId(); lastKey = key; }          // same details = same id, so a retry never creates two rows
      data.submission_id = pendingId;
      var who = { name: data.name, email: data.email, phone: data.phone, row: "" };
      var CALL = " Please call " + (C.PHONE || "+91 99307 60924") + " or WhatsApp us, and we'll help right away.";
      sending = true; busy(btn, true, "Sending…"); top.querySelector(".cvf-back").disabled = true;
      if (window.amuwaCalendlyPrepare) window.amuwaCalendlyPrepare(thanks, who);
      function done(isNew) {
        sending = false; fin = true; pendingId = null; lastKey = "";
        if (isNew && window.amuwaTrack) window.amuwaTrack("generate_lead", { form: "contact", service: data.service || "not specified", popup: "demo" });
        thanks.querySelector("h3").textContent = "Thank you" + (first() ? ", " + first() : "") + "!";
        form.hidden = true; thanks.hidden = false; dlg.classList.add("cvf-fin");
        thanks.querySelector("h3").focus({ preventScroll: true });
        if (window.amuwaCalendly) window.amuwaCalendly(thanks, who);
        dlg.querySelector(".ctp-in").scrollTop = 0;
      }
      function fail(text) {
        if (C.DEMO_MODE) { if (window.console) console.warn("Trial mode: showing success although the enquiry was not saved:", text); return done(false); }
        if (window.amuwaCalendlyCancel) window.amuwaCalendlyCancel();
        sending = false; busy(btn, false, "Submit Enquiry"); top.querySelector(".cvf-back").disabled = false; msg.textContent = text;
      }
      if (!C.SHEET_URL) return fail("Sorry, the form isn't connected yet." + CALL);
      post(data, 1).then(function (j) {
        if (j && j.ok) { who.row = j.row || ""; done(true); } else fail("Sorry, your details didn't reach us. Please try again." + CALL);
      }).catch(function () { fail("Sorry, we couldn't send your details (no connection). Please try again." + CALL); });
    }
    slides[0].hidden = false; paint();
    return {
      root: root, get finished() { return fin; },
      opened: function () { followKeyboard(true); }, closed: function () { followKeyboard(false); },
      focus: function () { var t = form.hidden ? thanks.querySelector("h3") : inputOf(cur); setTimeout(function () { if (t) t.focus({ preventScroll: true }); }, 60); },
      reset: function () {
        fin = false; form.reset(); applyCC(); choice = ""; msg.textContent = ""; sending = false; busy(btn, false, "Continue");
        top.querySelector(".cvf-back").disabled = false; dlg.classList.remove("cvf-fin");
        cards.forEach(function (x, i) { x.setAttribute("aria-checked", "false"); x.tabIndex = i === 0 ? 0 : -1; });
        slides.forEach(function (s, i) { bad(s, ""); s.hidden = i !== 0; }); cur = 0; paint();
        form.hidden = false; thanks.hidden = true;
        var w = thanks.querySelector(".cal-wrap"); if (w) w.remove();
      }
    };
  }

  /* ======================= JOIN OUR TEAM (same fields as the careers form) ======================= */
  var TYPES = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }, MAXCV = 5 * 1024 * 1024;
  function joinPane() {
    var root = el("div", "ctp-pane"), form = el("form", "ctp-form"), fin = false, picked = null;
    form.noValidate = true; form.setAttribute("data-kind", "join");
    var seg = el("fieldset", "ctp-seg"); seg.innerHTML = '<legend>I am applying as</legend>';
    ["Student / Intern", "Fresher", "Experienced"].forEach(function (v, i) {
      var l = el("label", null, '<input type="radio" name="applying_as" value="' + v + '"' + (i === 0 ? " checked" : "") + '><span>' + v + '</span>'); seg.appendChild(l);
    });
    var fName = field("Full name", input("name", "text", { autocomplete: "name" }), { req: true });
    var fMail = field("Email", input("email", "email", { autocomplete: "email" }), { req: true });
    var ph = input("phone", "tel", { inputmode: "numeric", autocomplete: "tel-national", maxlength: "10" });
    var fPhone = field("Phone", ph, { req: true, wrap: function (p) { var r = el("div", "ctp-ph ctp-ph-in"); r.appendChild(el("span", null, "+91")); r.appendChild(p); return r; } });
    var file = input("cv", "file", { accept: ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    file.className = "ctp-file";
    var dropHtml = '<span class="ctp-di">' + ICON_FILE + '</span><span class="ctp-dt"><b>Click to upload or drag your CV here</b><small>PDF or Word, up to 5 MB</small></span>';
    var fCv = field("Your CV", file, { req: true, wrap: function (inp) {
      var d = el("label", "ctp-drop"); d.appendChild(inp); d.insertAdjacentHTML("beforeend", dropHtml); d.setAttribute("for", inp.id); return d; } });
    var drop = fCv.querySelector(".ctp-drop"), dt = drop.querySelector(".ctp-dt");
    var hp = honey(), fail = el("p", "ctp-msg"); fail.setAttribute("role", "alert"); fail.hidden = true;
    var mailto = "mailto:ceo@amuwa.com?subject=Job%20application%20-%20Amuwa%20Corporation&body=Hello%20Amuwa%20team%2C%0A%0AI%20would%20like%20to%20apply%20for%20the%20role%20of%3A%20%0A%0AName%3A%20%0APhone%3A%20%0ACity%3A%20%0A%0AMy%20CV%20is%20attached.%0A%0AThank%20you.";
    var note = el("p", "ctp-note", 'Prefer email? <a href="' + mailto + '">Send your CV by email</a> instead. Your CV is shared only with the Amuwa hiring team.');
    var btn = el("button", "btn btn-red btn-lg ctp-submit", '<span class="ctp-bl">Send my CV</span>' + ICON_SEND); btn.type = "submit";
    form.appendChild(seg); [fName, fMail, fPhone, fCv].forEach(function (f) { form.appendChild(f); });
    form.appendChild(hp); form.appendChild(note); form.appendChild(btn); form.appendChild(fail);
    form.appendChild(el("p", "ctp-req-note", '<span aria-hidden="true">*</span> Required'));
    var ok = el("div", "ctp-thanks", '<span class="ctp-tick">' + ICON_OK + '</span><h3>Thank you! Your CV has been received.</h3><p>Our team will review it and contact you if your profile matches a role.</p>');
    ok.hidden = true; ok.tabIndex = -1; ok.setAttribute("role", "status");
    root.appendChild(form); root.appendChild(ok);

    var dtHtml = dt.innerHTML;
    function kind(f) { var ext = (f.name.split(".").pop() || "").toLowerCase(); return TYPES[ext] ? { ext: ext, type: TYPES[ext] } : null; }
    function take(f) {
      picked = null; drop.classList.remove("has"); dt.innerHTML = dtHtml;
      if (!f) return;
      if (!kind(f)) return setErr(fCv, "Please choose a PDF or Word file (.pdf, .doc or .docx).");
      if (f.size > MAXCV) return setErr(fCv, "This file is larger than 5 MB. Please upload a smaller file.");
      picked = f; setErr(fCv, ""); drop.classList.add("has");
      dt.innerHTML = ""; var b = el("b"); b.textContent = f.name; var s = el("small"); s.textContent = (f.size / 1024 / 1024).toFixed(2) + " MB · click to change"; dt.appendChild(b); dt.appendChild(s);
    }
    file.addEventListener("change", function () { take(file.files && file.files[0]); });
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
    drop.addEventListener("drop", function (e) { var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) take(f); });
    ph.addEventListener("input", function () { ph.value = ph.value.replace(/\D/g, "").slice(0, 10); });
    form.addEventListener("input", function (e) { var f = e.target.closest(".ctp-f.bad"); if (f && e.target.type !== "file") setErr(f, ""); });
    function check() {
      var good = true, n = fName._ctl.value.trim(), m = fMail._ctl.value.trim();
      good = setErr(fName, n.length < 2 ? "Please enter your full name." : "") && good;
      good = setErr(fMail, !EMAIL.test(m) ? "Please enter a valid email address." : "") && good;
      good = setErr(fPhone, !/^[6-9]\d{9}$/.test(ph.value) ? "Enter a 10-digit mobile number starting with 6, 7, 8 or 9." : "") && good;
      good = setErr(fCv, !picked ? "Please upload your CV." : "") && good;
      return good;
    }
    var sending = false;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault(); fail.hidden = true;
      if (sending) return;
      if (!check()) { var b = form.querySelector(".ctp-f.bad input"); if (b) b.focus(); return; }
      if (hp.value) { fin = true; form.hidden = true; ok.hidden = false; return; }
      var C = sheet(); sending = true; busy(btn, true, "Uploading your CV…");
      var r = new FileReader();
      r.onload = function () {
        var k = kind(picked), data = String(r.result).split(",")[1] || "";
        if (window.amuwaCvOk && !window.amuwaCvOk(data, k.type)) { sending = false; busy(btn, false, "Send my CV"); setErr(fCv, "This file is not a real PDF or Word document. Please choose your CV again."); return; }
        var body = { form: "Careers", name: fName._ctl.value.trim(), email: fMail._ctl.value.trim().toLowerCase(), phone: "+91 " + ph.value,
          applying_as: (form.querySelector("input[name=applying_as]:checked") || {}).value || "", role: "", college: "", message: "",
          cv_name: picked.name, cv_type: k.type, cv_data: data, page: page(), submission_id: newId("cv-") };
        function done() {
          sending = false; fin = true; form.hidden = true; ok.hidden = false; ok.focus({ preventScroll: true }); dlg.querySelector(".ctp-in").scrollTop = 0;
          if (window.amuwaTrack) window.amuwaTrack("cv_submitted", { role: "", popup: "join" });
        }
        function bad() {
          sending = false; busy(btn, false, "Send my CV");
          if (C.DEMO_MODE) { done(); return; }
          fail.textContent = "Sorry, we couldn't upload your CV just now. Please try again, or email it to ceo@amuwa.com."; fail.hidden = false;
        }
        if (!C.SHEET_URL) { bad(); return; }
        var ac = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); }, 45000);
        fetch(C.SHEET_URL, { method: "POST", body: JSON.stringify(body), signal: ac ? ac.signal : undefined })
          .then(function (res) { clearTimeout(tm); return res.json(); })
          .then(function (j) {
            if (j && j.ok) done();
            else if (j && j.fields && j.fields.indexOf("cv_size") > -1) { sending = false; setErr(fCv, "This file is larger than 5 MB."); busy(btn, false, "Send my CV"); }
            else bad();
          })
          .catch(bad);
      };
      r.onerror = function () { sending = false; busy(btn, false, "Send my CV"); setErr(fCv, "We couldn't read this file. Please choose it again."); };
      r.readAsDataURL(picked);
    });
    return {
      root: root, get finished() { return fin; },
      focus: function () { var t = form.hidden ? ok : fName._ctl; setTimeout(function () { t.focus({ preventScroll: true }); }, 30); },
      reset: function () {
        fin = false; form.reset(); take(null); fail.hidden = true; sending = false; busy(btn, false, "Send my CV");
        Array.prototype.forEach.call(form.querySelectorAll(".ctp-f.bad"), function (f) { setErr(f, ""); });
        form.hidden = false; ok.hidden = true;
      }
    };
  }
})();

/* Calendly: the booking calendar appears in the thank-you panel with the visitor's name and email filled in.
   It loads fast: the browser connects to Calendly early, Calendly's files are fetched while the visitor types,
   and the calendar starts loading at the moment of the click. When they book, their row in the Google Sheet is marked "Demo booked". */
(function () {
  "use strict";
  var C = window.AMUWA_CONFIG || {};
  function src(who) {
    var q = ["embed_domain=" + encodeURIComponent(location.hostname || "amuwa.com"), "embed_type=Inline", "hide_gdpr_banner=1", "primary_color=c62828"];
    if (who && who.name) q.push("name=" + encodeURIComponent(who.name));
    if (who && who.email) q.push("email=" + encodeURIComponent(who.email));
    return C.CALENDLY_URL + (C.CALENDLY_URL.indexOf("?") > -1 ? "&" : "?") + q.join("&");
  }
  /* warm-up: when the visitor starts filling in the form, Calendly's files are quietly downloaded (nothing is shown) */
  var warm = null;
  function warmUp() {
    if (warm || !C.CALENDLY_URL) return;
    ["https://calendly.com", "https://assets.calendly.com"].forEach(function (h) { var l = document.createElement("link"); l.rel = "preconnect"; l.href = h; l.crossOrigin = ""; document.head.appendChild(l); });
    warm = document.createElement("iframe");
    warm.setAttribute("aria-hidden", "true"); warm.setAttribute("tabindex", "-1"); warm.title = "";
    warm.style.cssText = "position:absolute;left:-9999px;top:0;width:360px;height:600px;border:0;opacity:0;pointer-events:none";
    warm.src = src(null);
    document.body.appendChild(warm);
  }
  window.amuwaWarmCalendly = warmUp;
  var lead = document.querySelector("#lead");
  if (lead) { lead.addEventListener("focusin", warmUp, { once: true }); lead.addEventListener("pointerdown", warmUp, { once: true }); }

  /* The calendar is created hidden the moment the visitor presses Send (their name and email are known by then), so it loads
     while the enquiry is being saved. When the save succeeds the calendar is simply revealed, already loaded. */
  var prepared = null;
  function build(box, who) {
    var wrap = document.createElement("div"); wrap.className = "cal-wrap";
    wrap.innerHTML = '<p class="cal-h"><b>Pick a time for your free demo</b><span>Choose a slot that suits you. We\u2019ve filled in your details.</span></p>' +
      '<div class="cal-frame"><div class="cal-load" aria-hidden="true"><span class="cal-spin"></span><b>Loading available times\u2026</b></div>' +
      '<iframe title="Book your free demo with Amuwa" src="' + src(who).replace(/"/g, "&quot;") + '"></iframe></div>' +
      '<p class="cal-note">Prefer we call you instead? No need to book: our team will call you within one working day.</p>';
    var wa = box.querySelector(".cvf-done-b") ? null : box.querySelector(".btn-line"); box.insertBefore(wrap, wa);   /* new form: the calendar goes under the buttons */
    var st = { box: box, wrap: wrap, who: who, loaded: false, frame: wrap.querySelector("iframe"), load: wrap.querySelector(".cal-load") };
    st.frame.addEventListener("load", function () { st.loaded = true; st.load.classList.add("done"); if (warm) { warm.remove(); warm = null; } });
    return st;
  }
  window.amuwaCalendlyPrepare = function (box, who) {
    if (!C.CALENDLY_URL || !box) return;
    if (prepared) { prepared.wrap.remove(); prepared = null; }
    prepared = build(box, who); prepared.wrap.style.display = "none";
  };
  window.amuwaCalendlyCancel = function () { if (prepared) { prepared.wrap.remove(); prepared = null; } };
  window.amuwaCalendly = function (box, who) {
    if (!C.CALENDLY_URL || !box || box.querySelector(".cal-wrap:not([style*='none'])")) return;
    var st = prepared && prepared.box === box ? prepared : build(box, who); prepared = null;
    st.wrap.style.display = "";
    var wrap = st.wrap;
    var booked = false;
    window.addEventListener("message", function (e) {
      if (booked || !/calendly\.com$/.test((e.origin || "").replace(/^https?:\/\//, "")) || !e.data || e.data.event !== "calendly.event_scheduled") return;
      booked = true;
      var p = e.data.payload || {};
      wrap.querySelector(".cal-h").innerHTML = '<b>Your demo is booked \u2714</b><span>You\u2019ll get a calendar invite by email. See you then!</span>';
      if (window.amuwaTrack) window.amuwaTrack("demo_booked", { source: "contact form" });
      if (!C.SHEET_URL || !who) return;
      fetch(C.SHEET_URL, { method: "POST", body: JSON.stringify({ form: "Demo booked", row: who.row || "", phone: who.phone || "", email: who.email || "",
        event_uri: (p.event && p.event.uri) || "", invitee_uri: (p.invitee && p.invitee.uri) || "" }) }).catch(function () {});
    });
  };
})();

