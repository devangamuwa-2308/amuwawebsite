/* AIQR standee in the final call-to-action card. The 3D code is only downloaded when that card is about to come into view
   (and skipped on Save-Data / slow connections). */
(function(){var r=document.documentElement,c=navigator.connection||{};
function off(){r.classList.remove("aq3d-on")}
if(!r.classList.contains("aq3d-on"))return;
if(c.saveData||/(^|-)2g$/.test(c.effectiveType||"")){off();return}
var me=document.currentScript,v=(me&&/[?&]v=(\d+)/.exec(me.src)||[])[1]||"",box=document.getElementById("aq-bookbox");
/* the page names the (fingerprinted) 3D file on this script tag as data-src; skip it on slow phone connections too */
if(/(^|-)3g$/.test(c.effectiveType||"")&&matchMedia("(max-width:900px)").matches){off();return}
if(!box||!("IntersectionObserver" in window)){off();return}
window.AIQR_QR="assets/img/aiqr-code.webp";
function go(){var s=document.createElement("script");s.src=(me&&me.getAttribute("data-src"))||"js/aiqr3d.js"+(v?"?v="+v:"");s.onerror=off;document.head.appendChild(s)}
var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();go()}},{rootMargin:"1500px 0px"});io.observe(box)})();
