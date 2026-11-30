/* Smoothness and speed: runs on every page (desktop and mobile) */
(function () {
  "use strict";
  var root = document.documentElement;
  /* the chat script sits next to this file, whatever the page address (also on the 404 page) */
  var me = document.currentScript && document.currentScript.src, agentSrc = me ? me.replace(/perf\.js(\?.*)?$/, "agent.js") : "js/agent.js?v=202611301237";
  var small = window.matchMedia("(max-width: 900px)").matches || window.matchMedia("(hover: none) and (pointer: coarse)").matches;

  /* 1. Phones and tablets: "lite" mode is switched on by a tiny script at the top of each page, so it applies from the
        first moment (no change mid-way). This is only a fallback in case that script is missing. */
  if (small) root.classList.add("lite");

  /* 2. Animations pause while their section is off screen, and continue when it comes back */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle("is-off", !en.isIntersecting); });
    }, { rootMargin: "200px 0px" });
    var secs = document.querySelectorAll("main > section, main > div > section, main > article > section, footer");
    for (var j = 0; j < secs.length; j++) io.observe(secs[j]);
  }

  /* 3. The chat assistant loads just after the page has finished loading, so pages open faster */
  function loadAgent() {
    if (document.querySelector(".ag") || document.querySelector('script[src$="js/agent.js?v=202611301237"]')) return;
    function go() { var s = document.createElement("script"); s.src = agentSrc; document.body.appendChild(s); }
    if (window.AmuwaBot) return go();
    /* the chatbot engine (same menu and answers as the WhatsApp chatbot) loads first, then Comet */
    var e = document.createElement("script"); e.src = agentSrc.replace(/agent\.js$/, "chatbot.js"); e.onload = go; e.onerror = go; document.body.appendChild(e);
  }
  /* phones (760 px and narrower): no Comet; "Chat with us" opens the WhatsApp chatbot instead. Comet loads if the screen becomes wider. */
  var phone = window.matchMedia ? matchMedia("(max-width: 760px)") : null;
  function later() {
    if (phone && phone.matches) {
      var wide = function (e) { if (!e.matches) { loadAgent(); if (phone.removeEventListener) phone.removeEventListener("change", wide); } };
      if (phone.addEventListener) phone.addEventListener("change", wide); else if (phone.addListener) phone.addListener(wide);
      return;
    }
    (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(loadAgent, { timeout: 2500 });
  }
  if (document.readyState === "complete") later(); else window.addEventListener("load", later);
})();
