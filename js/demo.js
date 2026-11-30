/* hero demos: three GIFs, auto-advance, tabs; static posters when reduced motion is on */
(function () {
  "use strict";
  var box = document.querySelector(".demo"); if (!box) return;
  var imgs = Array.prototype.slice.call(box.querySelectorAll(".demo-img")), tabs = Array.prototype.slice.call(box.querySelectorAll(".demo-tabs button"));
  var lis = Array.prototype.slice.call(document.querySelectorAll(".demo-list li"));
  lis.forEach(function (li, i) { li.addEventListener("click", function () { show(i); }); });
  var dur = [10500, 10000, 11000], timer, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function show(i) {
    imgs.forEach(function (im, k) {
      var on = k === i; im.classList.toggle("on", on);
      if (on) { im.removeAttribute("src"); requestAnimationFrame(function () { im.setAttribute("src", reduce ? im.dataset.poster : im.dataset.gif); }); }
    });
    lis.forEach(function (li, k) { li.classList.toggle("on", k === i); });
    tabs.forEach(function (b, k) { b.classList.toggle("on", k === i); b.setAttribute("aria-selected", String(k === i)); });
    clearTimeout(timer);
    if (!reduce) timer = setTimeout(function () { show((i + 1) % imgs.length); }, dur[i]);
  }
  tabs.forEach(function (b, i) { b.addEventListener("click", function () { show(i); }); });
  show(0);
})();
