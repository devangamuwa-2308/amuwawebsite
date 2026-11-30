/* Client video reviews: swipe on phones/tablets, drag with the mouse on laptops, hover previews and a full-screen player */
(function(){
"use strict";
var groups=[].slice.call(document.querySelectorAll("[data-vt-group]"));if(!groups.length)return;
var fine=matchMedia("(hover:hover) and (pointer:fine)").matches,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* arrows scroll the strip by about one screen of cards */
groups.forEach(function(g){var tr=g.querySelector(".vt-track");if(!tr)return;
  var by=function(d){tr.scrollBy({left:d*Math.max(tr.clientWidth*.8,240),behavior:reduce?"auto":"smooth"})};
  var p=g.querySelector("[data-vt-prev]"),n=g.querySelector("[data-vt-next]");if(p)p.onclick=function(){by(-1)};if(n)n.onclick=function(){by(1)};});
/* desktop: a silent preview plays while the pointer is on a card */
if(fine&&!reduce)document.querySelectorAll(".vt-card").forEach(function(c){var v=null;
  c.addEventListener("pointerenter",function(){if(!v){v=document.createElement("video");v.className="vt-prev";v.muted=true;v.loop=true;v.playsInline=true;v.preload="auto";v.src=c.dataset.src;c.insertBefore(v,c.querySelector(".vt-shade"));}
    v.currentTime=0;var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});c.classList.add("previewing");});
  c.addEventListener("pointerleave",function(){if(v){v.pause();}c.classList.remove("previewing");});});
/* full-screen player */
var dlg=document.createElement("dialog");dlg.className="vt-modal";dlg.setAttribute("aria-label","Client video review");
dlg.innerHTML='<div class="vt-box"><button class="vt-x" type="button" aria-label="Close">&times;</button><video class="vt-video" controls playsinline preload="metadata"></video>'+
 '<div class="vt-bar"><button class="vt-mv" type="button" data-d="-1" aria-label="Previous review">&#8249;</button><span class="vt-count"></span><button class="vt-mv" type="button" data-d="1" aria-label="Next review">&#8250;</button></div></div>';
document.body.appendChild(dlg);
var vid=dlg.querySelector("video"),cnt=dlg.querySelector(".vt-count"),list=[],idx=0;
function load(i){idx=(i+list.length)%list.length;var c=list[idx];vid.poster=c.querySelector("img").src;vid.src=c.dataset.src;cnt.textContent="Review "+(idx+1)+" of "+list.length;var p=vid.play();if(p&&p.catch)p.catch(function(){});}
document.addEventListener("click",function(e){var c=e.target.closest&&e.target.closest(".vt-card");if(!c)return;
  var g=c.closest("[data-vt-group]");list=[].slice.call(g.querySelectorAll(".vt-card"));if(c.querySelector(".vt-prev"))c.querySelector(".vt-prev").pause();
  if(dlg.showModal){dlg.showModal();}else{dlg.setAttribute("open","");}load(list.indexOf(c));});
dlg.addEventListener("click",function(e){if(e.target===dlg||e.target.closest(".vt-x"))dlg.close();var m=e.target.closest(".vt-mv");if(m)load(idx+(+m.dataset.d));});
dlg.addEventListener("close",function(){vid.pause();vid.removeAttribute("src");vid.load();});
document.addEventListener("keydown",function(e){if(!dlg.open)return;if(e.key==="ArrowRight")load(idx+1);if(e.key==="ArrowLeft")load(idx-1);});
vid.addEventListener("ended",function(){if(list.length>1)load(idx+1);});
})();
(function(){
/* scroll buttons enable/disable at the ends, progress scroller follows and can be dragged or clicked */
[].slice.call(document.querySelectorAll(".vt-sc")).forEach(function(g){
  var tr=g.querySelector(".vt-track"),L=g.querySelector(".vt-left"),R=g.querySelector(".vt-right"),bar=g.querySelector(".vt-prog"),th=g.querySelector(".vt-thumb");
  function upd(){var max=tr.scrollWidth-tr.clientWidth,f=max>0?tr.scrollLeft/max:0,w=tr.scrollWidth?tr.clientWidth/tr.scrollWidth:1;
    if(th){th.style.width=Math.max(w*100,8)+"%";th.style.left=(f*(100-Math.max(w*100,8)))+"%";}
    if(L)L.disabled=tr.scrollLeft<=4;if(R)R.disabled=tr.scrollLeft>=max-4;g.classList.toggle("vt-fits",max<=4);}
  tr.addEventListener("scroll",upd,{passive:true});window.addEventListener("resize",upd);setTimeout(upd,60);setTimeout(upd,800);
  function seek(x){var r=bar.getBoundingClientRect(),f=Math.min(1,Math.max(0,(x-r.left)/r.width));tr.scrollLeft=f*(tr.scrollWidth-tr.clientWidth);}
  var drag=false;if(bar){bar.addEventListener("pointerdown",function(e){drag=true;bar.setPointerCapture(e.pointerId);tr.style.scrollSnapType="none";seek(e.clientX);});
  bar.addEventListener("pointermove",function(e){if(drag)seek(e.clientX);});
  bar.addEventListener("pointerup",function(){drag=false;tr.style.scrollSnapType="";});}
  /* desktop: drag the row itself with the mouse */
  var down=false,sx=0,sl=0,moved=false;
  tr.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse")return;down=true;moved=false;sx=e.clientX;sl=tr.scrollLeft;});
  window.addEventListener("pointermove",function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>5){moved=true;tr.style.scrollSnapType="none";tr.scrollLeft=sl-dx;}});
  window.addEventListener("pointerup",function(){if(down){down=false;tr.style.scrollSnapType="";}});
  tr.addEventListener("click",function(e){if(moved){e.stopPropagation();e.preventDefault();moved=false;}},true);
});})();
