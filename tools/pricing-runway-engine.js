var root=document.getElementById("prw-root");
if(!root)return;
var WA="917039085118";
var inr=function(n){return "₹"+Math.round(n).toLocaleString("en-IN");};
var price=function(P){return P.p==null?"Custom quote":(P.from?"From ":"")+inr(P.p);};
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var still=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* shared: quote list, toast, flyer, VIEW cursor */
var quote={},count=0,RW=[];
var view=document.createElement("div");view.id="prwView";view.textContent="VIEW";view.setAttribute("aria-hidden","true");document.body.appendChild(view);
var toastEl=document.createElement("div");toastEl.id="prwToast";toastEl.setAttribute("role","status");toastEl.setAttribute("aria-live","polite");document.body.appendChild(toastEl);
var toastT;function toast(t){if($(".prw-quote.prw-open"))return;toastEl.textContent=t;toastEl.classList.add("prw-on");clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove("prw-on");},1800);}
function qkey(it,P){return it.name+" · "+P.n;}
function quoteHtml(){
  var items=Object.keys(quote).map(function(k){return {k:k,P:quote[k]};});
  if(!items.length)return '<h5>My quote</h5><p class="prw-empty">Nothing added yet. Tap + on a plan, or “Add to my quote”.</p>';
  var sum=items.reduce(function(s,x){return s+(x.P.p||0);},0),custom=items.some(function(x){return x.P.p==null;});
  var msg="Hi Amuwa, I'd like a quote for:\n"+items.map(function(x){return "• "+x.k+" ("+price(x.P)+")";}).join("\n")+"\nStarting total: "+inr(sum)+(custom?" + custom items":"");
  return '<h5>My quote</h5><ul>'+items.map(function(x){return '<li>'+esc(x.k)+'<span>'+price(x.P)+'</span></li>';}).join("")+'</ul><div class="prw-qt">Starting total<span>'+inr(sum)+(custom?" + custom":"")+'</span></div>'+
    '<a class="prw-wa" href="https://wa.me/'+WA+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">Send this quote on WhatsApp</a><small>One-time, monthly and yearly prices added together, before GST. Our team confirms the final quote after a free demo.</small>';
}
function setCount(n){count=n;$$(".prw-stq i",root).forEach(function(i){i.textContent=n;i.classList.toggle("prw-on",n>0);});$$(".prw-qb b",root).forEach(function(b){b.textContent=n;b.classList.toggle("prw-on",n>0);b.classList.remove("prw-bump");void b.offsetWidth;b.classList.add("prw-bump");});
  $$(".prw-quote",root).forEach(function(q){q.innerHTML=quoteHtml();});}
function fly(el,target,delay){if(still)return;setTimeout(function(){var r=el.getBoundingClientRect(),t=target.getBoundingClientRect(),f=el.cloneNode(true);f.className="prw-flyer";
  f.style.cssText+=";left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;background:"+el.style.background;document.body.appendChild(f);
  requestAnimationFrame(function(){requestAnimationFrame(function(){f.style.left=(t.left+16)+"px";f.style.top=(t.top+t.height/2-6)+"px";f.style.width="12px";f.style.height="12px";f.style.borderRadius="50%";f.style.opacity=".6";});});
  setTimeout(function(){f.remove();},800);},delay||0);}
document.addEventListener("click",function(e){if(!e.target.closest(".prw-quote,.prw-qb"))$$(".prw-quote.prw-open",root).forEach(function(q){q.classList.remove("prw-open");});$$(".prw-qb",root).forEach(function(b){if(!e.target.closest(".prw-qb"))b.setAttribute("aria-expanded","false");});});

/* depth table from the runway design: a, x offset, scale, feet lift, blur, brightness, opacity */
var T=[[0,0,1,0,0,1,1],[1,160,.94,12,1.2,.90,1],[2,284,.85,59,4,.72,1],[3,362,.78,95,8,.55,.55],[3.6,392,.74,110,11,.48,0]];
function rowAt(a){for(var k=0;k<T.length-1;k++){if(a<=T[k+1][0]){var t=(a-T[k][0])/(T[k+1][0]-T[k][0]);return T[k].map(function(v,j){return v+(T[k+1][j]-v)*t;});}}return T[T.length-1];}
var ease=function(t){return 1-Math.pow(1-t,4.2);};
var tweening=0,dragging=null;
var ARW='<svg viewBox="0 0 22 14" aria-hidden="true"><path d="M21 7H1M7 1 1 7l6 6"/></svg>',ARWN='<svg viewBox="0 0 22 14" aria-hidden="true"><path d="M1 7h20M15 1l6 6-6 6"/></svg>';
var PAUSE='<rect x="2" y="1" width="3.4" height="12" rx="1"/><rect x="8.6" y="1" width="3.4" height="12" rx="1"/>',PLAY='<path d="M3 1.5v11l9.5-5.5z"/>';
var QICON='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/></svg>';

function Runway(sec){
  var self=this,N=sec.items.length,el=document.createElement("section");
  el.className="prw";el.id=sec.id;el.style.setProperty("--sc",sec.col);el.setAttribute("aria-labelledby",sec.id+"-h");
  el.innerHTML='<div class="prw-run"><div class="prw-floor"></div>'+sec.items.map(function(it){return '<span id="'+it.anchor+'" class="prw-anc" aria-hidden="true"></span>';}).join("")+
    '<div class="prw-ttl"><small><i></i>'+sec.no+' · '+sec.name.toUpperCase()+'</small><h3 id="'+sec.id+'-h">'+esc(sec.title)+'</h3><p>'+esc(sec.sub)+' Tap a pin to see how it works.</p></div>'+
    '<div class="prw-models"></div><div class="prw-pins"></div><div class="prw-cap" role="status" aria-live="polite"></div><div class="prw-ctrl"><button class="prw-arw prw-prev" type="button" aria-label="Previous service">'+ARW+'</button><div class="prw-tl" role="tablist" aria-label="'+sec.name+' services"></div>'+
    '<button class="prw-arw prw-pp" type="button" aria-label="Pause autoplay"><svg viewBox="0 0 14 14">'+PAUSE+'</svg></button><button class="prw-arw prw-next" type="button" aria-label="Next service">'+ARWN+'</button></div>'+'<div class="prw-strip" aria-label="Selected service and price"><div class="prw-st1"><b class="prw-stn"></b><button class="prw-stq" type="button" aria-label="Open my quote">'+QICON+'Quote <i>0</i></button></div>'+'<div class="prw-st2"><div class="prw-stv" aria-live="polite"><span class="prw-stp"></span><small class="prw-stu"></small></div><button class="prw-sta" type="button"></button></div><div class="prw-stc" role="radiogroup" aria-label="Plans"></div></div></div>'+
    '<aside class="prw-side" aria-label="'+sec.name+' prices" style="position:relative"><div class="prw-sh"><h4 class="prw-name"></h4><button class="prw-qb" type="button" aria-expanded="false" aria-label="My quote">'+QICON+'My quote<b>0</b></button></div>'+
    '<div class="prw-quote" role="dialog" aria-label="My quote"></div><p class="prw-tag"></p><div class="prw-plans" role="radiogroup" aria-label="Plans"></div><p class="prw-hl" hidden></p><ul class="prw-inc"></ul>'+
    '<div class="prw-sum"><div><b>Selected plan</b><small class="prw-sn"></small></div><div class="prw-pr"><s class="prw-nt"></s><span class="prw-tot">₹0</span></div></div>'+
    '<button class="prw-cta" type="button"><span class="prw-cl">ADD TO MY QUOTE</span><svg viewBox="0 0 22 12" aria-hidden="true"><path d="M1 6h20M16 1l5 5-5 5"/></svg></button><p class="prw-fine"></p></aside>';
  root.appendChild(el);
  var run=$(".prw-run",el),modelsEl=$(".prw-models",el),pinsEl=$(".prw-pins",el),side=$(".prw-side",el),qb=$(".prw-qb",el),qp=$(".prw-quote",el);
  qp.innerHTML=quoteHtml();
  qb.addEventListener("click",function(e){e.stopPropagation();toastEl.classList.remove("prw-on");var o=!qp.classList.contains("prw-open");$$(".prw-quote.prw-open",root).forEach(function(q){q.classList.remove("prw-open");});qp.classList.toggle("prw-open",o);qb.setAttribute("aria-expanded",o);});
  qp.addEventListener("click",function(e){e.stopPropagation();});
  this.el=el;this.pos=0;this.active=0;this.tw=null;this.playing=!still;this.visible=false;this.sel=0;this.cards=[];
  this.models=sec.items.map(function(it,i){var m=document.createElement("div");m.className="model";
    m.innerHTML='<div class="fig"><div class="phone">'+S[it.screen]+'</div></div><div class="hit" data-i="'+i+'" aria-hidden="true"></div>';modelsEl.appendChild(m);return m;});
  this.segs=sec.items.map(function(it,i){var b=document.createElement("button");b.type="button";b.className="prw-seg";b.setAttribute("role","tab");b.setAttribute("aria-label",it.name);
    b.innerHTML='<span class="prw-sbar"><i></i></span><span class="prw-lb">0'+(i+1)+'<em>'+esc(it.name)+'</em></span>';b.addEventListener("click",function(){self.go(i);});$(".prw-tl",el).appendChild(b);return b;});
  this.pins=[0,1,2].map(function(_,k){var p=document.createElement("button");p.type="button";p.className="prw-pin";p.innerHTML='<span class="prw-pn">'+(k+1)+'</span><span class="prw-tip"></span>';
    p.addEventListener("click",function(e){e.stopPropagation();self.cap(self.capK===k?-1:k);});pinsEl.appendChild(p);return p;});
  var capEl=$(".prw-cap",el);this.capK=-1;
  this.cap=function(k){var it=sec.items[self.active],f=k>=0&&it.pins[k];self.capK=f?k:-1;self.pins.forEach(function(p,j){p.classList.toggle("prw-sel",j===self.capK);});
    if(!f){capEl.classList.remove("prw-on");return;}capEl.innerHTML='<i>'+(k+1)+'</i><div><b>'+esc(f[2])+'</b>'+esc(f[3])+'</div>';capEl.classList.add("prw-on");
    clearTimeout(autoT);var bar=self.segs[self.active]&&$(".prw-sbar i",self.segs[self.active]);if(bar){bar.style.transition="none";bar.style.width="0";}};
  run.addEventListener("click",function(e){if(self.capK>=0&&!e.target.closest(".prw-pin,.prw-cap"))self.cap(-1);});
  var wrap=function(x){return ((x+N/2)%N+N)%N-N/2;};
  this.measure=function(){var W=run.clientWidth,H=run.clientHeight,narrow=innerWidth<=820;if(!W||!H)return;
    /* one big phone on every screen; on phones the price strip sits under it */
    var sh=narrow?strip.offsetHeight:0,top=$(".prw-ctrl",el).offsetTop+$(".prw-ctrl",el).offsetHeight+(narrow?12:16),ph=H-(narrow?sh+24:34)-top,pw=Math.min(W*.8,ph*(narrow?.56:.5),narrow?9999:380);ph=Math.min(ph,pw/.47);
      var MW=pw/.62,MH=ph/.88;el.style.setProperty("--sth",sh+"px");self.G={MH:MH,MW:MW,U:MH/634,CX:W/2,FEET:top+.9*MH,W:W,narrow:1,PH:ph,PW:pw,PT:top};
      capEl.style.left=(W/2-pw/2+10)+"px";capEl.style.width=(pw-20)+"px";capEl.style.bottom=(H-top-ph+12)+"px";
    MH=self.G.MH;el.style.setProperty("--mh",MH+"px");el.style.setProperty("--mw",self.G.MW+"px");self.render();self.placePins();};
  this.render=function(){var G=self.G;if(!G)return;
    if(G.narrow){self.models.forEach(function(m,i){var d=wrap(i-self.pos),a=Math.abs(d);
      m.style.transform="translate3d("+(G.CX+d*G.W*.92)+"px,"+(G.FEET-G.MH)+"px,0) scale("+(1-Math.min(a,1)*.06)+")";m.style.filter="none";m.style.opacity=a>=1?0:1-a*.5;
      m.style.visibility=a>=1.2?"hidden":"visible";m.style.zIndex=100-Math.round(a*10);m.classList.toggle("c",a<.5);});return;}
    self.models.forEach(function(m,i){m.style.visibility="";var d=wrap(i-self.pos),a=Math.abs(d),r=rowAt(a);
    m.style.transform="translate3d("+(G.CX+Math.sign(d)*r[1]*G.U)+"px,"+(G.FEET-r[3]*G.U-G.MH)+"px,0) scale("+r[2]+")";
    m.style.filter=a<.01?"none":"blur("+(r[4]*Math.max(.6,G.U)).toFixed(2)+"px) brightness("+r[5].toFixed(3)+")";m.style.opacity=r[6];m.style.zIndex=100-Math.round(a*10);m.classList.toggle("c",a<.5);});};
  this.placePins=function(){var G=self.G,it=sec.items[self.active];if(!G)return;self.pins.forEach(function(p,k){var f=it.pins[k];p.hidden=!f;if(!f)return;
    p.style.left=(G.CX-G.MW/2+f[0]*G.MW)+"px";p.style.top=(G.FEET-G.MH+f[1]*G.MH)+"px";p.classList.toggle("prw-left",f[0]>.55);
    $(".prw-tip",p).innerHTML="<b>"+esc(f[2])+"</b>"+esc(f[3]);p.setAttribute("aria-label",f[2]+": "+f[3]);});};
  var pinT=[];
  this.hidePins=function(){pinT.forEach(clearTimeout);if(self.capK>=0)self.cap(-1);self.pins.forEach(function(p){p.classList.remove("prw-on","prw-show");});};
  this.showPins=function(){self.placePins();self.pins.forEach(function(p,k){pinT.push(setTimeout(function(){p.classList.add("prw-on");},120+k*120));});};
  this.go=function(i,dir,instant){i=((i%N)+N)%N;var d=wrap(i-self.pos);if(dir&&Math.abs(Math.abs(d)-N/2)<1e-6)d=N/2*dir;
    if(Math.abs(d)<1e-6&&!self.tw)return;var from=self.pos,to=self.pos+d,dur=instant||still?0:760+(Math.max(1,Math.abs(Math.round(d)))-1)*140,t0=performance.now();
    if(self.tw){cancelAnimationFrame(self.tw.raf);tweening--;}var changed=i!==self.active;self.active=i;self.hidePins();
    if(changed){self.sel=Math.max(0,sec.items[i].plans.findIndex(function(p){return p.best;}));self.strip();self.swap();}self.timeline();self.auto();$(".prw-floor",el).style.background="radial-gradient(closest-side,"+sec.items[i].tone+",transparent)";
    self.tw={raf:0};tweening++;
    (function step(t){var k=dur?Math.min(1,(t-t0)/dur):1;self.pos=from+(to-from)*ease(k);self.render();if(k<1)self.tw.raf=requestAnimationFrame(step);else{self.pos=to;self.render();self.tw=null;tweening--;self.showPins();}})(t0);};
  /* price panel */
  this.fill=function(){var it=sec.items[self.active];
    $(".prw-name",side).innerHTML=esc(it.name)+(it.soon?'<span class="prw-soon">'+esc(it.soon)+'</span>':'');
    $(".prw-tag",side).textContent=it.tag;var hl=$(".prw-hl",side);hl.hidden=!it.hlnote;hl.textContent=it.hlnote||"";
    $(".prw-inc",side).innerHTML=it.inc.map(function(x){return "<li>"+esc(x)+"</li>";}).join("");$(".prw-fine",side).textContent=it.note+" Prices are in Indian rupees, before GST.";
    var box=$(".prw-plans",side);box.innerHTML="";self.sel=Math.max(0,it.plans.findIndex(function(p){return p.best;}));
    self.cards=it.plans.map(function(P,k){var c=document.createElement("div");c.className="prw-pc prw-out"+(P.hl?" prw-best":"");c.setAttribute("role","radio");c.tabIndex=0;
      c.innerHTML='<div class="prw-th" style="background:'+it.tint+'"><svg viewBox="0 0 24 24" style="stroke:'+it.col+'" aria-hidden="true">'+ICON[it.ic]+'</svg><span class="prw-ix">'+(k+1)+'</span></div><div class="prw-pt"><b>'+esc(P.n)+
        (P.badge&&(P.hl||P.n.toLowerCase().indexOf(P.badge.toLowerCase())<0)?'<span class="prw-pbadge'+(P.hl?' prw-hlb':'')+'">'+esc(P.badge)+'</span>':'')+'</b><span class="prw-pz">'+price(P)+'</span><small>'+esc(P.u)+'</small></div>'+
        '<button class="prw-plus" type="button" aria-label="Add '+esc(it.name+" "+P.n)+' to quote"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1v12M1 7h12"/></svg></button><div class="prw-sk" aria-hidden="true"><i></i><div><em></em><em></em></div></div>';
      c.addEventListener("click",function(){self.pick(k);});c.addEventListener("keydown",function(e){if(e.target===c&&(e.key==="Enter"||e.key===" ")){e.preventDefault();self.pick(k);}});
      $(".prw-plus",c).addEventListener("click",function(e){e.stopPropagation();self.toggle(k);});box.appendChild(c);return c;});
    self.cards.forEach(function(c,k){setTimeout(function(){c.classList.remove("prw-out");},still?0:180+k*140);});
    self.pick(self.sel);};
  this.swap=function(){side.classList.add("prw-swap");self.cards.forEach(function(c){c.classList.add("prw-out");});setTimeout(function(){self.fill();side.classList.remove("prw-swap");},still?0:420);};
  var shown=0,craf=0;
  this.count=function(v,pre){cancelAnimationFrame(craf);var a=shown,t0=performance.now(),tot=$(".prw-tot",side);
    (function f(t){var k=still?1:Math.min(1,(t-t0)/600),e=1-Math.pow(1-k,3);shown=a+(v-a)*e;tot.textContent=pre+inr(shown);if(k<1)craf=requestAnimationFrame(f);})(t0);};
  var strip=$(".prw-strip",el),stc=$(".prw-stc",strip);
  this.strip=function(){var it=sec.items[self.active],P=it.plans[self.sel]||it.plans[0];
    $(".prw-stn",strip).innerHTML=esc(it.name)+(it.soon?'<span class="prw-soon">'+esc(it.soon)+'</span>':'');
    $(".prw-stp",strip).textContent=price(P);$(".prw-stu",strip).textContent=P.u.split(" · ")[0];
    var key=it.name+"|"+it.plans.length;if(stc.dataset.k!==key){stc.dataset.k=key;stc.innerHTML=it.plans.length<2?'':it.plans.map(function(Q,k){return '<button type="button" role="radio" class="prw-chip" data-k="'+k+'">'+esc(Q.n)+' <span>'+price(Q)+'</span></button>';}).join("");}
    stc.hidden=it.plans.length<2;$$(".prw-chip",stc).forEach(function(c,k){c.setAttribute("aria-checked",k===self.sel);});
    var cc=$$(".prw-chip",stc)[self.sel];if(cc){var l=cc.offsetLeft-12;if(l<stc.scrollLeft||cc.offsetLeft+cc.offsetWidth>stc.scrollLeft+stc.clientWidth)stc.scrollTo({left:Math.max(0,l),behavior:still?"auto":"smooth"});}
    var on=!!quote[qkey(it,P)],a=$(".prw-sta",strip);a.classList.toggle("prw-on",on);a.textContent=on?"✓ Added":"+ Add";a.setAttribute("aria-label",(on?"Remove ":"Add ")+it.name+" "+P.n+(on?" from":" to")+" my quote");};
  stc.addEventListener("click",function(e){var c=e.target.closest(".prw-chip");if(!c)return;var k=+c.dataset.k;if(side.classList.contains("prw-swap")){self.sel=k;self.strip();return;}self.pick(k);});
  // the site's floating WhatsApp button would sit on the strip's + Add: hide it while a strip is on screen
  if("IntersectionObserver" in window)new IntersectionObserver(function(es){es.forEach(function(e){self.stripSeen=e.isIntersecting;});document.documentElement.classList.toggle("prw-strip-on",innerWidth<=820&&RW.some(function(r){return r.stripSeen;}));},{threshold:0.01}).observe(strip);
  $(".prw-sta",strip).addEventListener("click",function(){self.toggle(self.sel);});
  $(".prw-stq",strip).addEventListener("click",function(e){e.stopPropagation();side.scrollIntoView({behavior:still?"auto":"smooth",block:"start"});setTimeout(function(){qp.classList.add("prw-open");qb.setAttribute("aria-expanded","true");},still?0:450);});
  this.pick=function(k){var it=sec.items[self.active],P=it.plans[k];self.sel=k;self.cards.forEach(function(c,j){c.classList.toggle("prw-sel",j===k);c.setAttribute("aria-checked",j===k);});
    $(".prw-sn",side).textContent=it.name+" · "+P.n;$(".prw-nt",side).textContent=P.u.split(" · ")[0];
    if(P.p==null){cancelAnimationFrame(craf);$(".prw-tot",side).textContent="Custom";}else self.count(P.p,P.from?"From ":"");self.sync();self.strip();};
  this.sync=function(){var it=sec.items[self.active];self.cards.forEach(function(c,k){var on=!!quote[qkey(it,it.plans[k])];$(".prw-plus",c).classList.toggle("prw-on",on);});
    $(".prw-cl",side).textContent=quote[qkey(it,it.plans[self.sel])]?"IN YOUR QUOTE":"ADD TO MY QUOTE";self.strip();};
  this.toggle=function(k){var it=sec.items[self.active],P=it.plans[k],kk=qkey(it,P);
    if(quote[kk]){delete quote[kk];setCount(count-1);toast("Removed from your quote");}else{quote[kk]=P;if(innerWidth>820)fly($(".prw-th",self.cards[k]),qb);setTimeout(function(){setCount(count+1);},still?0:700);toast(kk+" added to your quote");}
    RW.forEach(function(r){r.sync();});};
  $(".prw-cta",side).addEventListener("click",function(){var c=this;c.classList.remove("prw-sweep");void c.offsetWidth;c.classList.add("prw-sweep");var it=sec.items[self.active],P=it.plans[self.sel],kk=qkey(it,P);
    if(quote[kk]){toast("Already in your quote");return;}quote[kk]=P;fly($(".prw-th",self.cards[self.sel]),qb);setTimeout(function(){setCount(count+1);},still?0:700);toast(kk+" added to your quote");RW.forEach(function(r){r.sync();});});
  /* timeline + autoplay (only while this section is on screen) */
  var autoT=null;
  this.timeline=function(){self.segs.forEach(function(s,i){s.classList.toggle("prw-act",i===self.active);s.classList.toggle("prw-done",i<self.active);s.setAttribute("aria-selected",i===self.active);var f=$(".prw-sbar i",s);f.style.transition="none";f.style.width=i<self.active?"100%":"0";});};
  this.auto=function(){clearTimeout(autoT);var f=$(".prw-sbar i",self.segs[self.active]);f.style.transition="none";f.style.width="0";
    if(!self.playing||!self.visible||dragging===self||document.hidden)return;void f.offsetWidth;f.style.transition="width 5200ms linear";f.style.width="100%";autoT=setTimeout(function(){self.go(self.active+1,1);},5200);};
  this.setPlay=function(p){self.playing=p;$(".prw-pp svg",el).innerHTML=p?PAUSE:PLAY;$(".prw-pp",el).setAttribute("aria-label",p?"Pause autoplay":"Play autoplay");self.auto();};
  $(".prw-pp",el).addEventListener("click",function(){self.setPlay(!self.playing);});
  $(".prw-prev",el).addEventListener("click",function(){self.go(self.active-1,-1);});
  $(".prw-next",el).addEventListener("click",function(){self.go(self.active+1,1);});
  /* drag, swipe and click */
  var sx=0,sp=0,moved=false,swallow=false;
  modelsEl.addEventListener("pointerdown",function(e){if(e.button!==0)return;dragging=self;moved=false;sx=e.clientX;sp=self.pos;if(self.tw){cancelAnimationFrame(self.tw.raf);self.tw=null;tweening--;}clearTimeout(autoT);});
  addEventListener("pointermove",function(e){if(dragging!==self)return;var dx=e.clientX-sx;if(Math.abs(dx)>6){moved=true;self.hidePins();}if(moved){self.pos=sp-dx/(self.G.narrow?self.G.W*.8:170*self.G.U);self.render();}});
  addEventListener("pointerup",function(){if(dragging!==self)return;dragging=null;if(moved){swallow=true;setTimeout(function(){swallow=false;},50);self.go(Math.round(self.pos));}else self.auto();});
  addEventListener("pointercancel",function(){if(dragging===self){dragging=null;self.go(Math.round(self.pos));}});
  modelsEl.addEventListener("click",function(e){if(swallow){e.stopPropagation();return;}var h=e.target.closest(".hit");if(!h)return;var i=+h.dataset.i;if(i!==self.active)self.go(i);},true);
  if(window.ResizeObserver)new ResizeObserver(function(){self.measure();}).observe(run);
  this.measure();this.fill();this.timeline();$(".prw-floor",el).style.background="radial-gradient(closest-side,"+sec.items[0].tone+",transparent)";
  this.indexOf=function(anchor){for(var i=0;i<N;i++)if(sec.items[i].anchor===anchor)return i;return -1;};
}
/* prices saved in the admin panel (js/cms.js puts them in window.AMUWA_PRICING); checked field by field so nothing
   saved there can break the page or add code to it. Anything that does not pass falls back to the built-in prices. */
var DEFAULT=SECTIONS;
function cleanPricing(o){
  if(!o||!Array.isArray(o.sections))return null;
  var str=function(v,n){return v==null?"":String(v).replace(/[<>"`]/g,"").slice(0,n||300);},
      hex=function(v,f){return /^#[0-9a-f]{3,8}$/i.test(v)?v:f;},rgba=function(v,f){return /^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|1|0?\.\d+)\s*\)$/.test(v)?v:f;},
      seen={},out=[];
  o.sections.slice(0,8).forEach(function(sec,si){
    if(!sec||!Array.isArray(sec.items))return;var base=DEFAULT[si]||DEFAULT[0];
    var items=[];sec.items.slice(0,40).forEach(function(it){
      if(!it||it.hide||!Array.isArray(it.plans)||!it.plans.length)return;
      var anchor=String(it.anchor||"").toLowerCase();if(!/^[a-z0-9-]{1,60}$/.test(anchor)||seen[anchor])return;seen[anchor]=1;
      var plans=it.plans.slice(0,8).map(function(P){var p=P&&P.p;p=p===null||p===""||p===undefined?null:Number(p);if(p!==null&&!(isFinite(p)&&p>=0&&p<1e9))p=null;
        var q={n:str(P&&P.n,80)||"Plan",p:p,u:str(P&&P.u,160)};if(P&&P.badge)q.badge=str(P.badge,40);if(P&&P.best)q.best=1;if(P&&P.hl)q.hl=1;if(P&&P.from)q.from=1;return q;});
      if(!plans.some(function(P){return P.best;}))plans[0].best=1;
      var pins=(Array.isArray(it.pins)?it.pins:[]).slice(0,3).filter(function(f){return Array.isArray(f)&&isFinite(f[0])&&isFinite(f[1]);}).map(function(f){return [Math.min(1,Math.max(0,+f[0])),Math.min(1,Math.max(0,+f[1])),str(f[2],80),str(f[3],160)];});
      var x={name:str(it.name,80)||"Service",anchor:anchor,screen:S[it.screen]?it.screen:"wa",tone:rgba(it.tone,"rgba(59,91,196,.24)"),col:hex(it.col,"#3B5BC4"),tint:hex(it.tint,"#EEF1FA"),
        ic:ICON[it.ic]?it.ic:"spark",tag:str(it.tag,300),plans:plans,inc:(Array.isArray(it.inc)?it.inc:[]).slice(0,12).map(function(v){return str(v,200);}).filter(Boolean),note:str(it.note,300),pins:pins};
      if(it.soon)x.soon=str(it.soon,30);if(it.hlnote)x.hlnote=str(it.hlnote,200);items.push(x);});
    if(!items.length)return;
    out.push({id:/^[a-z0-9-]{1,40}$/.test(sec.id)?sec.id:base.id,no:str(sec.no,4)||("0"+(out.length+1)),name:str(sec.name,40)||base.name,col:hex(sec.col,base.col),title:str(sec.title,160),sub:str(sec.sub,200),items:items});});
  return out.length?out:null;
}
/* the plain list under the runways (also what search engines and screen readers read) */
function priceTable(){var list=$(".prw-list tbody");if(!list)return;var rows=[];
  SECTIONS.forEach(function(sec){rows.push('<tr class="grp"><td colspan="3">'+esc(sec.name)+'</td></tr>');
    sec.items.forEach(function(it){it.plans.forEach(function(P,k){rows.push("<tr>"+(k?"":'<th scope="row" rowspan="'+it.plans.length+'">'+esc(it.name)+(it.soon?' <span class="soon-tag">'+esc(it.soon)+'</span>':"")+"</th>")+
      "<td>"+esc(P.n)+(P.badge&&P.hl?' <span class="pbadge-s">'+esc(P.badge)+"</span>":"")+"</td><td><b>"+price(P)+"</b> "+esc(P.u)+"</td></tr>");});
      if(it.anchor==="ai-calling"&&/₹\s*5\b/.test(it.note))rows.push('<tr><th scope="row">AI Calling call charges</th><td>Pay only for what you use</td><td><b>₹5</b> per minute</td></tr>');});});
  list.innerHTML=rows.join("");}
var io=null,built=null;
var built0=0;
function build(){var o=window.AMUWA_PRICING,c=cleanPricing(o),key=JSON.stringify(c);if(key===built)return;built=key;
  RW.forEach(function(r){r.visible=false;r.setPlay(false);r.el.remove();});RW.length=0;
  SECTIONS=c||DEFAULT;SECTIONS.forEach(function(s){RW.push(new Runway(s));});
  if(io)RW.forEach(function(r){io.observe(r.el);});
  if(c||built0)priceTable();built0=1;
  setTimeout(function(){RW.forEach(function(r){r.showPins();});},300);}
build();
document.addEventListener("amuwa:pricing",function(){build();openHash();});
addEventListener("resize",function(){RW.forEach(function(r){r.measure();});});
document.addEventListener("visibilitychange",function(){RW.forEach(function(r){r.auto();});});

/* links such as pricing.html#ai-calling open the right section with that service in front */
function openHash(){var h=decodeURIComponent((location.hash||"").slice(1));if(!h)return;
  RW.forEach(function(r){var i=r.indexOf(h);if(i>=0){r.go(i,0,true);r.el.scrollIntoView({block:"start"});}});}
addEventListener("hashchange",openHash);openHash();

io=new IntersectionObserver(function(es){es.forEach(function(e){var r=RW.filter(function(x){return x.el===e.target;})[0];r.visible=e.intersectionRatio>.5;r.auto();});},{threshold:[0,.5,1]});
RW.forEach(function(r){io.observe(r.el);});
addEventListener("keydown",function(e){if(/input|textarea|select/i.test(e.target.tagName)||e.target.isContentEditable)return;var r=RW.filter(function(x){return x.visible;})[0];if(!r)return;
  if(e.key==="ArrowLeft"){r.go(r.active-1,-1);}else if(e.key==="ArrowRight"){r.go(r.active+1,1);}});

/* VIEW cursor: shown over a side phone */
var last={x:-1,y:-1},fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
if(fine){addEventListener("pointermove",function(e){last={x:e.clientX,y:e.clientY};});document.addEventListener("pointerleave",function(){last={x:-1,y:-1};});
  (function loop(){view.style.left=last.x+"px";view.style.top=last.y+"px";
    if(last.x>=0&&!tweening&&!dragging){var t=document.elementFromPoint(last.x,last.y),h=t&&t.closest&&t.closest(".prw .hit");view.classList.toggle("prw-on",!!h&&!h.parentNode.classList.contains("c"));}
    else view.classList.remove("prw-on");requestAnimationFrame(loop);})();}
