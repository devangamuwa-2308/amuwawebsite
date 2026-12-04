/* Home hero v3: the phone replays a short customer chat for the industry chosen under it. */
(function () {
  "use strict";
  var chat = document.getElementById("h3-chat"), chips = document.getElementById("h3-chips"), av = document.getElementById("h3-av"), biz = document.getElementById("h3-biz");
  if (!chat || !chips || !av || !biz) return;
  var D = [
    { n: "Clinics", b: "CarePlus Clinic", l: "C", c: "#2E9E6B", q: "Do you have a dentist free tomorrow?", a: "Yes, 10:30 am is open. Shall I book it for you?", r: "Appointment booked" },
    { n: "Real estate", b: "Skyline Homes", l: "S", c: "#3B5BC4", q: "2 BHK price in Ulwe?", a: "2 BHK starts at ₹68 lakh. Want the brochure and a site visit on Saturday?", r: "Site visit booked" },
    { n: "Jewellers", b: "Shree Jewellers", l: "S", c: "#B7791F", q: "Gold rate today for 22 carat?", a: "I will send today's rate card now. Would you like to visit the showroom?", r: "Showroom visit booked" },
    { n: "Schools", b: "Pinnacle Classes", l: "P", c: "#6D3FD0", q: "Admissions open for class 9?", a: "Yes, seats are open. I can book a counselling call for you.", r: "Counselling call booked" },
    { n: "Restaurants", b: "Spice Route", l: "S", c: "#D32F2F", q: "Table for 4 at 8 pm?", a: "Done! Table for 4 at 8 pm is reserved. See you tonight.", r: "Table booked" }
  ];
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, cur = 0, timers = [], auto = !reduce;
  function clr() { timers.forEach(clearTimeout); timers = []; }
  function el(cls, html) { var d = document.createElement("div"); d.className = cls; d.innerHTML = html; return d; }
  function show(i) {
    clr(); cur = i; var d = D[i];
    av.textContent = d.l; av.style.background = d.c; biz.textContent = d.b;
    [].forEach.call(chips.children, function (c, k) { c.setAttribute("aria-pressed", k === i ? "true" : "false"); });
    chat.textContent = "";
    var m1 = el("h3-m h3-cu", ""), m2 = el("h3-m h3-me", ""), m3 = el("h3-res", "");
    m1.textContent = d.q; m2.textContent = d.a; m3.textContent = "✓ " + d.r;
    [[m1, "9:14 pm"], [m2, "9:14 pm ✓✓ · replied in 2 seconds"]].forEach(function (p) { var t = document.createElement("i"); t.textContent = p[1]; p[0].appendChild(t); });
    chat.appendChild(m1); chat.appendChild(m2); chat.appendChild(m3);
    [[m1, 200], [m2, 1500], [m3, 2500]].forEach(function (p) { timers.push(setTimeout(function () { p[0].classList.add("on"); }, reduce ? 0 : p[1])); });
    if (auto) timers.push(setTimeout(function () { show((cur + 1) % D.length); }, 6200));
  }
  D.forEach(function (d, i) { var b = document.createElement("button"); b.className = "h3-chip"; b.type = "button"; b.textContent = d.n; b.onclick = function () { auto = false; show(i); }; chips.appendChild(b); });
  show(0);
})();

/* Glass hero: on a computer with a mouse, the chat card and floating cards tilt slightly toward the pointer, with a soft glare */
(function () {
  "use strict";
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  Array.prototype.forEach.call(document.querySelectorAll(".h3-ph, .h3-fc"), function (el) {
    el.setAttribute("data-tilt", "");
    var g = document.createElement("span"); g.className = "tg-glare"; g.setAttribute("aria-hidden", "true"); el.appendChild(g);
    var raf = 0, outT = 0, max = el.offsetWidth > 300 ? 4 : 7;       // the big chat card tilts less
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
    el.addEventListener("pointerleave", function () {
      cancelAnimationFrame(raf); el.classList.remove("tg-on"); el.classList.add("tg-out");
      clearTimeout(outT); outT = setTimeout(function () { el.classList.remove("tg-out"); }, 460);
    });
  });
})();
