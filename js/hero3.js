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
