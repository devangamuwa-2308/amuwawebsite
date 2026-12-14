/* "Book a Demo" and "Join Our Team" open one clean popup (native <dialog>) on every page.
   - Book a Demo  -> the same fields and the same Google Sheet row as the contact form ("Contact Enquiries"), then the same
                     "Thank you" message and Calendly booking step.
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
    demo: { title: "Book your free demo", sub: "Tell us what you need. Our team will call you within one working day, Monday to Saturday, 10:00 AM to 07:00 PM." },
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
    dlg.querySelector(".ctp-in").scrollTop = 0; dlg.scrollTop = 0;
    if (panes[kind].focus) panes[kind].focus();
    if (window.amuwaTrack) window.amuwaTrack("popup_open", { popup: kind });
  }
  function onClose() {
    lock(false);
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

  /* ======================= BOOK A DEMO (same fields as the contact form) ======================= */
  function demoPane() {
    var root = el("div", "ctp-pane"), form = el("form", "ctp-form"), fin = false;
    form.noValidate = true; form.setAttribute("data-kind", "demo");
    var fName = field("Full name", input("name", "text", { autocomplete: "name" }), { req: true });
    var sel = el("select"); sel.name = "country"; sel.setAttribute("aria-label", "Country code"); sel.setAttribute("autocomplete", "tel-country-code");
    COUNTRIES.forEach(function (c, i) { var o = el("option"); o.value = c[0]; o.textContent = c[1] + " " + c[4]; o.setAttribute("data-i", i); sel.appendChild(o); });
    var ph = input("phone", "tel", { inputmode: "numeric", autocomplete: "tel-national" });
    var fPhone = field("Phone number", ph, { req: true, hint: true, wrap: function (p) { var row = el("div", "ctp-ph"); row.appendChild(sel); row.appendChild(p); return row; } });
    var fMail = field("Email", input("email", "email", { autocomplete: "email", placeholder: "name@company.com" }), { optional: true });
    var ta = el("textarea"); ta.name = "message"; ta.placeholder = "Tell us about your business and goals"; ta.rows = 3;
    var fMsg = field("Message", ta, { optional: true });
    var hp = honey(), msg = el("p", "ctp-msg"); msg.setAttribute("role", "alert");
    var note = el("p", "ctp-note", 'By submitting, you agree that Amuwa may contact you by phone, WhatsApp and email about your enquiry. See our <a href="privacy-policy.html">Privacy Policy</a>.');
    var btn = el("button", "btn btn-red btn-lg ctp-submit", '<span class="ctp-bl">Send message</span>' + ICON_SEND); btn.type = "submit";
    [fName, fPhone, fMail, fMsg].forEach(function (f) { form.appendChild(f); });
    form.appendChild(hp); form.appendChild(note); form.appendChild(btn); form.appendChild(msg);
    form.appendChild(el("p", "ctp-req-note", '<span aria-hidden="true">*</span> Required'));
    var thanks = el("div", "ctp-thanks", '<span class="ctp-tick">' + ICON_OK + '</span><h3>Thank You For Your Response</h3>' +
      '<p>We truly appreciate you reaching out to Amuwa Corporation. Our team will call you within one working day to help your business grow.</p>' +
      '<a class="btn btn-line" href="https://wa.me/917039085118?text=Namaste" target="_blank" rel="noopener">Chat with us on WhatsApp</a>');
    thanks.hidden = true; thanks.tabIndex = -1; thanks.setAttribute("role", "status");
    root.appendChild(form); root.appendChild(thanks);

    function cc() { return COUNTRIES[+sel.options[sel.selectedIndex].getAttribute("data-i")]; }
    function applyCC() {
      var c = cc(), lo = c[2], hi = c[3];
      ph.maxLength = hi; ph.minLength = lo;
      ph.placeholder = (lo === hi ? lo : lo + "-" + hi) + "-digit " + (c[0] === "IN" ? "mobile " : "") + "number";
      fPhone._hint.textContent = (lo === hi ? lo : lo + " to " + hi) + " digits, without " + c[1];
      if (ph.value.length > hi) ph.value = ph.value.slice(0, hi);
    }
    sel.addEventListener("change", function () { applyCC(); if (ph.value) checkPhone(); }); applyCC();
    ph.addEventListener("input", function () { ph.value = ph.value.replace(/\D/g, "").slice(0, ph.maxLength); });
    function checkName() { return setErr(fName, fName._ctl.value.trim() ? "" : "Please enter your name."); }
    function checkPhone() {
      var c = cc(), lo = c[2], hi = c[3], v = ph.value.trim(), m = "";
      if (v.length < lo || v.length > hi || (c[0] === "IN" && !/^[6-9]/.test(v)))
        m = c[0] === "IN" ? "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9." : "Enter a " + (lo === hi ? lo : lo + " to " + hi) + "-digit number for " + c[4] + ", without " + c[1] + ".";
      return setErr(fPhone, m);
    }
    function checkMail() { var v = fMail._ctl.value.trim(); return setErr(fMail, v && !EMAIL.test(v) ? "Enter a valid email address, for example name@company.com." : ""); }
    fName._ctl.addEventListener("blur", function () { if (fName._ctl.value) checkName(); });
    ph.addEventListener("blur", function () { if (ph.value) checkPhone(); });
    fMail._ctl.addEventListener("blur", function () { if (fMail._ctl.value) checkMail(); });
    form.addEventListener("input", function (e) { var f = e.target.closest(".ctp-f.bad"); if (f && f._err) { f.classList.remove("bad"); f._err.textContent = ""; e.target.setAttribute("aria-invalid", "false"); } });
    form.addEventListener("focusin", function () { if (window.amuwaWarmCalendly) window.amuwaWarmCalendly(); }, { once: true });

    var sending = false, pendingId = null, lastKey = "";
    function post(data, attempt) {
      var C = sheet(), ctrl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
      return fetch(C.SHEET_URL, { method: "POST", body: JSON.stringify(data), signal: ctrl ? ctrl.signal : undefined, redirect: "follow" })
        .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
        .then(function (t) { var j; try { j = JSON.parse(t); } catch (x) { throw new Error("unreadable reply"); } return j; })
        .catch(function (err) { clearTimeout(timer); if (attempt < 2) return new Promise(function (res) { setTimeout(res, 1200); }).then(function () { return post(data, attempt + 1); }); throw err; });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault(); msg.textContent = "";
      if (sending) return;
      var ok = [checkName(), checkPhone(), checkMail()].every(Boolean);
      if (!ok) { var bad = form.querySelector(".ctp-f.bad input, .ctp-f.bad select"); if (bad) bad.focus(); return; }
      if (hp.value) return;
      var C = sheet(), c = cc(), data = {
        form: "Contact Enquiries", name: fName._ctl.value.trim(), country: c[4], phone: c[1] + " " + ph.value,
        email: fMail._ctl.value.trim().toLowerCase(), business: "", service: "",
        message: ta.value.trim(), page: page(),
        submitted_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
      };
      var key = [data.phone, data.message, data.service].join("|");
      if (key !== lastKey) { pendingId = newId(); lastKey = key; }          // same details = same id, so a retry never creates two rows
      data.submission_id = pendingId;
      var who = { name: data.name, email: data.email, phone: data.phone, row: "" };
      var CALL = " Please call " + (C.PHONE || "+91 99307 60924") + " or WhatsApp us, and we'll help right away.";
      sending = true; busy(btn, true, "Sending…");
      if (window.amuwaCalendlyPrepare) window.amuwaCalendlyPrepare(thanks, who);      // start loading the calendar now, in parallel with saving
      function done(isNew) {
        sending = false; fin = true; pendingId = null; lastKey = "";
        if (isNew && window.amuwaTrack) window.amuwaTrack("generate_lead", { form: "contact", service: "not specified", popup: "demo" });
        form.hidden = true; thanks.hidden = false; thanks.focus({ preventScroll: true });
        if (window.amuwaCalendly) window.amuwaCalendly(thanks, who);
        dlg.querySelector(".ctp-in").scrollTop = 0;
      }
      function fail(text) {
        if (C.DEMO_MODE) { if (window.console) console.warn("Trial mode: showing success although the enquiry was not saved:", text); return done(false); }
        if (window.amuwaCalendlyCancel) window.amuwaCalendlyCancel();
        sending = false; busy(btn, false, "Send message"); msg.textContent = text;
      }
      if (!C.SHEET_URL) return fail("Sorry, the form isn't connected yet." + CALL);
      post(data, 1).then(function (j) {
        if (j && j.ok) { who.row = j.row || ""; done(true); } else fail("Sorry, your details didn't reach us. Please try again." + CALL);
      }).catch(function () { fail("Sorry, we couldn't send your details (no connection). Please try again." + CALL); });
    });
    return {
      root: root, get finished() { return fin; },
      focus: function () { var t = form.hidden ? thanks : fName._ctl; setTimeout(function () { t.focus({ preventScroll: true }); }, 30); },
      reset: function () {
        fin = false; form.reset(); applyCC(); msg.textContent = ""; sending = false; busy(btn, false, "Send message");
        Array.prototype.forEach.call(form.querySelectorAll(".ctp-f.bad"), function (f) { setErr(f, ""); });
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
    var wa = box.querySelector(".btn-line"); box.insertBefore(wrap, wa || null);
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

