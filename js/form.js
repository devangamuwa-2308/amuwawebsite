/* Contact form -> Google Sheet (Apps Script v4): validation, real server reply, duplicate-safe retries */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  if (!$("#lead")) return;
  /* ---------- contact form -> Google Sheet ---------- */
  var C = window.AMUWA_CONFIG || {};
  var form = $("#lead"), msg = $(".form-msg", form);
  var cc = $("select[name=country]", form), ph = $("input[name=phone]", form), hint = $(".hint", form);
  var EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  function opt() { return cc.options[cc.selectedIndex]; }
  function applyCC() {
    var o = opt(), lo = +o.dataset.min, hi = +o.dataset.max;
    ph.removeAttribute("minlength"); ph.maxLength = hi; ph.minLength = lo;
    ph.placeholder = (lo === hi ? lo : lo + "-" + hi) + "-digit " + (o.value === "IN" ? "mobile " : "") + "number";
    hint.textContent = (lo === hi ? lo : lo + " to " + hi) + " digits, without " + o.dataset.cc;
    if (ph.value.length > hi) ph.value = ph.value.slice(0, hi);
  }
  cc.addEventListener("change", applyCC); applyCC();
  ph.addEventListener("input", function () { ph.value = ph.value.replace(/\D/g, "").slice(0, ph.maxLength); });
  function check(name) {
    var el = form.elements[name], f = el.closest(".f"), err = $(".err", f), v = String(el.value || "").trim(), m = "";
    if (name === "name" && !v) m = "Please enter your name.";
    if (name === "phone") { var o = opt(), lo = +o.dataset.min, hi = +o.dataset.max;
      if (v.length < lo || v.length > hi || (o.value === "IN" && !/^[6-9]/.test(v))) m = o.value === "IN" ? "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9." : "Enter a " + (lo === hi ? lo : lo + " to " + hi) + "-digit number for " + o.dataset.name + ", without " + o.dataset.cc + "."; }
    if (name === "email" && v && !EMAIL.test(v)) m = "Enter a valid email address, for example name@company.com.";
    f.classList.toggle("bad", !!m); if (err) err.textContent = m; return !m;
  }
  ["name", "phone", "email"].forEach(function (n) { if (form.elements[n]) form.elements[n].addEventListener("blur", function () { if (form.elements[n].value) check(n); }); });
  /* ---------- sending: real server response only, one request at a time, safe retries ---------- */
  var sending = false, pendingId = null, lastKey = "", lastSaved = null;
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function post(data, attempt) {
    var ctrl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    return fetch(C.SHEET_URL, { method: "POST", body: JSON.stringify(data), signal: ctrl ? ctrl.signal : undefined, redirect: "follow" })
      .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
      .then(function (t) { var j; try { j = JSON.parse(t); } catch (x) { throw new Error("unreadable reply"); } return j; })
      .catch(function (err) { clearTimeout(timer); if (attempt < 2) return new Promise(function (res) { setTimeout(res, 1200); }).then(function () { return post(data, attempt + 1); }); throw err; });
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); msg.textContent = "";
    if (sending) return;                                                     // ignore double clicks while sending
    var ok = ["name", "phone", "email"].map(check).every(Boolean);
    if (!ok) { var bad = $(".f.bad input, .f.bad select", form); if (bad) bad.focus(); return; }
    if (form.elements.website_hp.value) return;
    var o = opt(), data = {
      form: "Contact Enquiries", name: form.elements.name.value.trim(), country: o.dataset.name, phone: o.dataset.cc + " " + ph.value,
      email: form.elements.email.value.trim().toLowerCase(), business: form.elements.business ? form.elements.business.value.trim() : "", service: form.elements.service ? form.elements.service.value : "",
      message: form.elements.message.value.trim(), page: location.pathname.split("/").pop() || "index.html",
      submitted_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
    };
    var key = [data.phone, data.message, data.service].join("|");
    if (key !== lastKey) { pendingId = newId(); lastKey = key; }          // same details = same id, so retries never create two rows
    data.submission_id = pendingId;
    var btn = $("button[type=submit]", form), t0 = Date.now(), MIN = reduce ? 0 : 1200;
    sending = true; btn.disabled = true; btn.classList.add("sending"); btn.setAttribute("aria-busy", "true");
    var reset = function () { sending = false; btn.disabled = false; btn.classList.remove("sending", "sent"); btn.removeAttribute("aria-busy"); };
    var fail = function (text) { if (C.DEMO_MODE) { if (window.console) console.warn("Trial mode: showing success although the enquiry was not saved:", text); return done(false); } reset(); msg.textContent = text; };
    var done = function (isNew) {
      if (isNew && window.amuwaTrack) window.amuwaTrack("generate_lead", { form: "contact", service: data.service || "not specified" });
      pendingId = null; lastKey = "";
      var wait = Math.max(0, MIN - (Date.now() - t0));
      setTimeout(function () {
        btn.classList.add("sent");
        setTimeout(function () {
          var box = form.closest(".form"), t = $(".thanks");
          if (reduce) { form.hidden = true; t.hidden = false; t.focus(); if (window.amuwaCalendly) window.amuwaCalendly(t, lastSaved || { name: data.name, email: data.email, phone: data.phone }); return; }
          box.style.height = box.offsetHeight + "px"; form.classList.add("leaving");
          setTimeout(function () {
            form.hidden = true; t.hidden = false; t.classList.add("show");
            box.style.height = (t.offsetHeight + parseFloat(getComputedStyle(box).paddingTop) * 2) + "px";
            setTimeout(function () { box.style.height = ""; }, 650); t.focus({ preventScroll: true });
            if (window.amuwaCalendly) window.amuwaCalendly(t, lastSaved || { name: data.name, email: data.email, phone: data.phone });
          }, 280);
        }, reduce ? 0 : 150);
      }, wait);
    };
    var CALL = " Please call " + (C.PHONE || "+91 99307 60924") + " or WhatsApp us, and we'll help right away.";
    /* Fast: "Thank you" shows at once, and the Calendly calendar starts loading right now (name and email filled in),
       so it is ready by the time the panel opens. The details are saved to the Google Sheet in the background. */
    var who = { name: data.name, email: data.email, phone: data.phone, row: "" }, tbox = $(".thanks");
    lastSaved = who;
    if (window.amuwaCalendly && tbox) window.amuwaCalendly(tbox, who);
    var note = function (text) {
      if (C.DEMO_MODE || !tbox) return;
      var el = tbox.querySelector(".save-note") || tbox.appendChild(document.createElement("p"));
      el.className = "save-note"; el.textContent = text;
    };
    MIN = 0; done(true);
    if (!C.SHEET_URL) { note("Sorry, the form isn't connected yet." + CALL); return; }
    post(data, 1).then(function (j) {
      if (j && j.ok) { who.row = j.row || ""; return; }
      note("Sorry, your details didn't reach us." + CALL);
    }).catch(function () { note("Sorry, we couldn't save your details (no connection)." + CALL); });
  });
})();

/* Newsletter -> "Newsletter Subscribers" tab of the same Google Sheet */
(function () {
  "use strict";
  var C = window.AMUWA_CONFIG || {}, EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  Array.prototype.forEach.call(document.querySelectorAll("form[data-newsletter]"), function (f) {
    var inp = f.querySelector("input[type=email]"), btn = f.querySelector("button"), out = f.querySelector(".nl-msg"), busy = false, id = null, lastEmail = "";
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (busy) return;
      var v = inp.value.trim().toLowerCase(); out.className = "nl-msg";
      if (!EMAIL.test(v)) { out.textContent = "Please enter a valid email, for example name@company.com."; out.classList.add("bad"); inp.focus(); return; }
      var consent = f.querySelector("input[name=consent]");
      if (consent && !consent.checked) { out.textContent = "Please tick the box to agree to receive our newsletter."; out.classList.add("bad"); return; }
      if (v !== lastEmail) { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); lastEmail = v; }
      if (!C.SHEET_URL) { out.textContent = "Sorry, subscriptions aren't connected yet."; out.classList.add("bad"); return; }
      busy = true; btn.disabled = true; var label = btn.textContent; btn.textContent = "Subscribing…";
      fetch(C.SHEET_URL, { method: "POST", body: JSON.stringify({ form: "Newsletter", email: v, page: location.pathname.split("/").pop() || "index.html",
        consent: "Subscribed via website form, notice shown (" + new Date().toISOString().slice(0, 10) + ")", requested: f.getAttribute("data-topic") || "", submission_id: id }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) {
          if (j && j.ok) { out.textContent = j.already ? "You're already subscribed. Thank you!" : "Thanks! You're subscribed to the Amuwa newsletter."; out.classList.add("ok"); inp.value = "";
            if (!j.already && !j.duplicate && window.amuwaTrack) window.amuwaTrack("sign_up", { method: "newsletter" }); id = null; lastEmail = ""; }
          else if (C.DEMO_MODE) { out.textContent = "Thanks! You're subscribed to the Amuwa newsletter."; out.classList.add("ok"); inp.value = ""; }
          else { out.textContent = j && j.error === "validation" ? "Please check your email address." : "Sorry, we couldn't subscribe you right now. Please try again."; out.classList.add("bad"); }
        })
        .catch(function () {
          if (C.DEMO_MODE) { out.textContent = "Thanks! You're subscribed to the Amuwa newsletter."; out.classList.add("ok"); inp.value = ""; return; }
          out.textContent = "Sorry, we couldn't subscribe you right now (no connection). Please try again."; out.classList.add("bad"); })
        .then(function () { busy = false; btn.disabled = false; btn.textContent = label; });
    });
  });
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
    warm = document.createElement("iframe");
    warm.setAttribute("aria-hidden", "true"); warm.setAttribute("tabindex", "-1"); warm.title = "";
    warm.style.cssText = "position:absolute;left:-9999px;top:0;width:360px;height:600px;border:0;opacity:0;pointer-events:none";
    warm.src = src(null);
    document.body.appendChild(warm);
  }
  var lead = document.querySelector("#lead");
  if (lead) { lead.addEventListener("focusin", warmUp, { once: true }); lead.addEventListener("pointerdown", warmUp, { once: true }); }

  window.amuwaCalendly = function (box, who) {
    if (!C.CALENDLY_URL || !box || box.querySelector(".cal-wrap")) return;
    var wrap = document.createElement("div"); wrap.className = "cal-wrap";
    wrap.innerHTML = '<p class="cal-h"><b>Pick a time for your free demo</b><span>Choose a slot that suits you. We\u2019ve filled in your details.</span></p>' +
      '<div class="cal-frame"><div class="cal-load" aria-hidden="true"><span class="cal-spin"></span><b>Loading available times\u2026</b></div>' +
      '<iframe title="Book your free demo with Amuwa" src="' + src(who).replace(/"/g, "&quot;") + '"></iframe></div>' +
      '<p class="cal-note">Prefer we call you instead? No need to book: our team will call you within one working day.</p>';
    var wa = box.querySelector(".btn-line"); box.insertBefore(wrap, wa || null);
    var frame = wrap.querySelector("iframe"), load = wrap.querySelector(".cal-load");
    frame.addEventListener("load", function () { load.classList.add("done"); if (warm) { warm.remove(); warm = null; } });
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
