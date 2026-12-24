/* Measurement: Google Analytics 4, Google Tag Manager, Microsoft Clarity and the Meta Pixel (only after consent, and only when their IDs are set in config.js).
   The Meta Pixel records a PageView on every page.
   Tracks genuine events: generate_lead (contact form saved by the server), sign_up (newsletter saved),
   demo_click (Book a demo buttons), phone_click (tel: links), whatsapp_click (wa.me links). */
(function () {
  "use strict";
  var C = window.AMUWA_CONFIG || {}, KEY = "amuwa-analytics-consent", ADS_KEY = "amuwa-ads-consent", queue = [];
  var PIXEL = /^\d{10,20}$/.test(C.META_PIXEL_ID || "") ? C.META_PIXEL_ID : "";
  function consent() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setConsent(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  /* visitors who accepted before the Meta Pixel was added only agreed to analytics, so they are asked once more */
  function adsConsent() { try { return localStorage.getItem(ADS_KEY); } catch (e) { return null; } }
  function setAdsConsent(v) { try { localStorage.setItem(ADS_KEY, v); } catch (e) {} }
  var loaded = false, pixelLoaded = false;
  function loadPixel() {   /* Meta Pixel (Meta's standard base code) */
    if (pixelLoaded || !PIXEL || consent() !== "granted" || adsConsent() !== "granted") return; pixelLoaded = true;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", PIXEL);
    window.fbq("track", "PageView");
  }
  /* each site event goes to Analytics, and to Tag Manager as a dataLayer event (for GTM triggers) */
  function send(name, params) {
    if (C.GA4_ID && window.gtag) window.gtag("event", name, params);
    if (C.GTM_ID) { var o = { event: "amuwa_" + name }; for (var k in params) o[k] = params[k]; window.dataLayer.push(o); }
  }
  function load() {
    if (loaded || !(C.GA4_ID || C.GTM_ID || C.CLARITY_ID) || consent() !== "granted") return; loaded = true;
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
    window.gtag("js", new Date());
    if (C.GTM_ID) {   /* Google Tag Manager */
      window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
      var g = document.createElement("script"); g.async = true; g.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(C.GTM_ID); document.head.appendChild(g);
    }
    if (C.GA4_ID) {   /* Google Analytics 4 */
      var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(C.GA4_ID); document.head.appendChild(s);
      window.gtag("config", C.GA4_ID, { anonymize_ip: true });
    }
    if (C.CLARITY_ID && /^[a-z0-9]{6,20}$/i.test(C.CLARITY_ID)) {   /* Microsoft Clarity */
      (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, "clarity", "script", C.CLARITY_ID);
    }
    queue.splice(0).forEach(function (q) { send(q[0], q[1]); });
  }
  window.amuwaTrack = function (name, params) {
    params = params || {}; params.page_path = location.pathname;
    if (loaded && window.gtag) send(name, params); else if (consent() !== "denied" && queue.length < 50) queue.push([name, params]);
    if (window.console && C.DEBUG_ANALYTICS) console.log("[analytics]", name, params);
  };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    var h = a.getAttribute("href") || "";
    if (h.indexOf("tel:") === 0) window.amuwaTrack("phone_click", { link_text: a.textContent.trim().slice(0, 60) });
    else if (/wa\.me|api\.whatsapp\.com/.test(h)) window.amuwaTrack("whatsapp_click", { link_text: a.textContent.trim().slice(0, 60) });
    else if (/#contact$/.test(h) && /demo/i.test(a.textContent)) window.amuwaTrack("demo_click", { link_text: a.textContent.trim().slice(0, 60) });
  }, true);
  /* consent banner, shown once, only when analytics is configured */
  function banner() {
    var c = consent();
    if (!(C.GA4_ID || C.GTM_ID || C.CLARITY_ID || PIXEL) || c === "denied" || (c && (!PIXEL || adsConsent()))) return;
    var b = document.createElement("div"); b.className = "consent"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Cookie consent");
    var priv = "privacy-policy.html";
    b.innerHTML = '<p>We use analytics cookies (Google Analytics and Microsoft Clarity) to understand how visitors use our website' + (PIXEL ? ', and the Meta Pixel to measure and improve our Facebook and Instagram ads' : '') + '. You can accept or decline. <a href="' + priv + '">Privacy Policy</a></p><div><button type="button" class="btn btn-line" data-c="denied">Decline</button><button type="button" class="btn btn-red" data-c="granted">Accept</button></div>';
    document.body.appendChild(b);
    b.addEventListener("click", function (e) { var v = e.target.getAttribute && e.target.getAttribute("data-c"); if (!v) return; if (PIXEL) setAdsConsent(v); if (v === "granted" || !c) setConsent(v); b.remove(); if (v === "granted") { load(); loadPixel(); } });
  }
  load(); loadPixel(); if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", banner); else banner();
})();
