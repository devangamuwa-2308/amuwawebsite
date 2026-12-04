/* Business partner page: choose a partnership model, validate the form, save to the same Google Sheet as the contact form
   (AMUWA_CONFIG.SHEET_URL, Apps Script). Success is shown only after the script replies { ok: true }. */
(function () {
  "use strict";
  var form = document.getElementById("bp-form"); if (!form) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  var pick = $("#bp-pick"), pickErr = $("#bp-pick-err"), radios = $$('input[name="partnership"]');
  var choice = $(".bp-choice", form), none = $(".bp-choice-none", form), set = $(".bp-choice-set", form);
  var btn = $(".bp-submit", form), btnLabel = $(".bp-bl", btn), msg = $(".bp-msg", form);
  var card = $("#bp-details"), thanks = $(".bp-thanks", card);
  var name = $("#bp-name"), cc = $("#bp-cc"), ph = $("#bp-phone"), email = $("#bp-email"), prof = $("#bp-prof"), text = $("#bp-msg"), hp = $(".bp-hp", form);

  /* ---------- the four options ---------- */
  function chosen() { var r = radios.filter(function (x) { return x.checked; })[0]; return r || null; }
  function label() { return btn.classList.contains("sending") ? "Sending…" : (chosen() ? "Apply as " + chosen().value + (/partner$/i.test(chosen().value) ? "" : " partner") : "Send partner enquiry"); }
  function sync() {
    var r = chosen();
    radios.forEach(function (x) { x.closest(".bp-opt").classList.toggle("on", x.checked); });
    if (r) {
      var o = r.closest(".bp-opt");
      choice.style.setProperty("--c", o.style.getPropertyValue("--c")); choice.style.setProperty("--t", o.style.getPropertyValue("--t"));
      $("b", set).textContent = r.value; none.hidden = true; set.hidden = false; choice.classList.add("set");
      pick.classList.remove("bad"); pickErr.textContent = "";
    } else { none.hidden = false; set.hidden = true; choice.classList.remove("set"); }
    btnLabel.textContent = label();
  }
  radios.forEach(function (r) { r.addEventListener("change", sync); });
  /* phones: after tapping an option, glide down to the form (keyboard users stay where they are) */
  var tapped = false, phone = matchMedia("(max-width: 600px)"), still = matchMedia("(prefers-reduced-motion: reduce)");
  $$(".bp-opt").forEach(function (o) { o.addEventListener("pointerdown", function () { tapped = true; }); });
  radios.forEach(function (r) {
    r.addEventListener("change", function () {
      if (!tapped || !phone.matches) { tapped = false; return; }
      tapped = false;
      setTimeout(function () { card.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" }); }, 260);   // a moment to see the tick first
    });
  });
  /* a link such as business-partner.html?type=franchise or #franchise opens with that option chosen */
  (function () {
    var q = (location.search.match(/[?&]type=([\w-]+)/) || [])[1] || location.hash.slice(1);
    var o = q && $('.bp-opt[data-type="' + q.toLowerCase() + '"] input'); if (o) o.checked = true;
  })();
  sync();

  /* ---------- fields ---------- */
  function cOpt() { return cc.options[cc.selectedIndex]; }
  function applyCC() {
    var o = cOpt(), lo = +o.dataset.min, hi = +o.dataset.max;
    ph.maxLength = hi;
    ph.placeholder = o.value === "IN" ? "Mobile number" : "Phone number";
    $("#bp-phone-h").textContent = (lo === hi ? lo : lo + " to " + hi) + " digits, without " + o.dataset.cc;
    if (ph.value.length > hi) ph.value = ph.value.slice(0, hi);
  }
  cc.addEventListener("change", function () { applyCC(); if (ph.value) checkPhone(); }); applyCC();
  ph.addEventListener("input", function () { ph.value = ph.value.replace(/\D/g, "").slice(0, ph.maxLength); });
  function setErr(input, errId, m) {
    var f = input.closest(".bp-f"); f.classList.toggle("bad", !!m);
    $("#" + errId).textContent = m || ""; input.setAttribute("aria-invalid", m ? "true" : "false"); return !m;
  }
  function checkName() { return setErr(name, "bp-name-e", name.value.trim() ? "" : "Enter your full name."); }
  function checkPhone() {
    var o = cOpt(), lo = +o.dataset.min, hi = +o.dataset.max, v = ph.value.trim(), m = "";
    if (!v) m = "Enter your phone number so our team can call you.";
    else if (v.length < lo || v.length > hi || (o.value === "IN" && !/^[6-9]/.test(v)))
      m = o.value === "IN" ? "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9." : "Enter a " + (lo === hi ? lo : lo + " to " + hi) + "-digit number for " + o.dataset.name + ", without " + o.dataset.cc + ".";
    return setErr(ph, "bp-phone-e", m);
  }
  function checkMail() { var v = email.value.trim(); return setErr(email, "bp-email-e", v && !EMAIL.test(v) ? "Enter a valid email address, for example name@company.com, or leave it empty." : ""); }
  function checkPick() {
    if (chosen()) return true;
    pick.classList.add("bad"); pickErr.textContent = "Choose one of the four partnership options to continue."; return false;
  }
  name.addEventListener("blur", function () { if (name.value) checkName(); });
  ph.addEventListener("blur", function () { if (ph.value) checkPhone(); });
  email.addEventListener("blur", function () { if (email.value) checkMail(); });
  form.addEventListener("input", function (e) {
    var f = e.target.closest(".bp-f.bad"); if (!f) return;
    f.classList.remove("bad"); var err = $(".bp-ferr", f); if (err) err.textContent = ""; e.target.setAttribute("aria-invalid", "false");
  });

  /* ---------- sending: real server reply only, one request at a time, safe retries ---------- */
  var sending = false, pendingId = null, lastKey = "";
  function newId() { return "bp" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function post(url, data, attempt) {
    var ctrl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    return fetch(url, { method: "POST", body: JSON.stringify(data), signal: ctrl ? ctrl.signal : undefined, redirect: "follow" })
      .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (x) { throw new Error("unreadable reply"); } })
      .catch(function (err) { clearTimeout(timer); if (attempt < 2) return new Promise(function (res) { setTimeout(res, 1200); }).then(function () { return post(url, data, attempt + 1); }); throw err; });
  }
  function busy(on) {
    btn.disabled = on; btn.classList.toggle("sending", on);
    if (on) btn.setAttribute("aria-busy", "true"); else btn.removeAttribute("aria-busy");
    btnLabel.textContent = label();
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending) return;                                   // a second click while saving does nothing
    msg.textContent = "";
    var okPick = checkPick(), ok = [checkName(), checkPhone(), checkMail()].every(Boolean);
    if (!okPick) { pick.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); radios[0].focus({ preventScroll: true }); return; }
    if (!ok) { var bad = $(".bp-f.bad input, .bp-f.bad select", form); if (bad) bad.focus(); return; }
    if (hp.value) return;
    var C = window.AMUWA_CONFIG || {}, o = cOpt(), type = chosen().value, profession = prof.value.trim(), note = text.value.trim();
    var data = {
      form: "Business Partners",
      name: name.value.trim(), country: o.dataset.name, phone: o.dataset.cc + " " + ph.value,
      email: email.value.trim().toLowerCase(), business: "",
      service: "Business Partner (" + type + ")",                                       // "Interested in" column
      message: (profession ? "Profession: " + profession + (note ? "\n\n" : "") : "") + note,  // profession kept in Message so it is never lost
      page: location.pathname.split("/").pop() || "business-partner.html",
      submitted_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      consent: "Agreed to be contacted by phone, WhatsApp and email (Business Partner form)",
      partnership: type, profession: profession, source: "Business Partner"             // own columns once the Apps Script lists them
    };
    var key = [data.phone, type, data.message].join("|");
    if (key !== lastKey) { pendingId = newId(); lastKey = key; }   // same details = same id, so a retry never adds a second row
    data.submission_id = pendingId;
    var CALL = " Please try again, or call " + (C.PHONE || "+91 99307 60924") + " or WhatsApp us.";
    sending = true; busy(true);
    function done() {
      sending = false; pendingId = null; lastKey = ""; busy(false);
      if (window.amuwaTrack) window.amuwaTrack("generate_lead", { form: "business_partner", partnership: type });
      $(".bp-thanks-p", thanks).textContent = "Thank you, " + data.name.split(/\s+/)[0] + ". We've received your " + type + " enquiry.";
      form.hidden = true; thanks.hidden = false; thanks.focus({ preventScroll: true });
      card.scrollIntoView({ behavior: "auto", block: "nearest" });
    }
    function fail(t) {
      if (C.DEMO_MODE) { if (window.console) console.warn("Trial mode: showing success although the enquiry was not saved:", t); return done(); }
      sending = false; busy(false); msg.textContent = t;
    }
    if (!C.SHEET_URL) return fail("This form isn't connected to our system yet, so your enquiry was not saved." + CALL);
    post(C.SHEET_URL, data, 1).then(function (j) {
      if (j && j.ok) done();
      else if (j && j.error === "validation") fail("Some details weren't accepted (" + (j.fields || []).join(", ") + "). Check them and send again.");
      else fail("Your enquiry wasn't saved." + CALL);
    }).catch(function () { fail("Your enquiry couldn't be sent, so it wasn't saved. Check your internet connection." + CALL); });
  });
  $(".bp-again", thanks).addEventListener("click", function () {
    form.reset(); applyCC(); radios.forEach(function (r) { r.checked = false; }); sync();
    $$(".bp-f.bad", form).forEach(function (f) { f.classList.remove("bad"); });
    $$(".bp-ferr", form).forEach(function (p) { p.textContent = ""; });
    thanks.hidden = true; form.hidden = false; pick.scrollIntoView({ block: "start" }); radios[0].focus({ preventScroll: true });
  });
})();
