/* hero illustration: flowing data particles along the connection paths */
(function () {
  "use strict";
  var g = document.getElementById("ha-pt"); if (!g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var NS = "http://www.w3.org/2000/svg";
  function dot(path, dur, begin, col, r) {
    var c = document.createElementNS(NS, "circle"); c.setAttribute("r", r); c.setAttribute("fill", col);
    var a = document.createElementNS(NS, "animateMotion"); a.setAttribute("dur", dur + "s"); a.setAttribute("begin", begin + "s"); a.setAttribute("repeatCount", "indefinite");
    var m = document.createElementNS(NS, "mpath"); m.setAttribute("href", "#ha-" + path); a.appendChild(m); c.appendChild(a); g.appendChild(c);
  }
  ["i1", "i2", "i3", "i4", "i5", "i6"].forEach(function (p, i) { dot(p, 3.2, i * .5, "#0E9F96", 4.5); dot(p, 3.2, i * .5 + 1.6, "#5EEAD4", 3); });
  ["o1", "o2", "o3"].forEach(function (p, i) { dot(p, 2.6, i * .7, "#FF6B5E", 4.5); dot(p, 2.6, i * .7 + 1.3, "#FFB4A8", 3); });
  dot("r1", 9, 0, "#14B8A6", 5); dot("r2", 14, -4, "#FF7A6B", 4);
})();
