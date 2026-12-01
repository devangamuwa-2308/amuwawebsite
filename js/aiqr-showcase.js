/* AIQR scroll showcase: one rAF-throttled passive scroll listener drives text, scene and stand.
   Layout is measured once (and on resize), never per scroll; only changed values are written. */
(function(){
  var root=document.getElementById('aiqr-showcase');if(!root)return;
  var track=root.querySelector('.aqs-track'),texts=[].slice.call(root.querySelectorAll('.aqs-t')),
      bgs=[].slice.call(root.querySelectorAll('.aqs-bg')),dots=[].slice.call(root.querySelectorAll('.aqs-dots i')),
      stand=root.querySelector('.aqs-standwrap'),shadow=root.querySelector('.aqs-shadow'),no=root.querySelector('.aqs-no');
  var N=texts.length,rm=matchMedia('(prefers-reduced-motion: reduce)').matches,top=64,trackTop=0,total=1,vh=0;
  var sig='',tick=false,activeK=-1,bgOp=[],bgVis=[],txOp=[];
  var clamp=function(x){return x<0?0:x>1?1:x},ease=function(x){return 1-Math.pow(1-x,3)};
  function measure(){
    var h=document.querySelector('.hdr');top=h?Math.round(h.getBoundingClientRect().height):64;
    root.style.setProperty('--aqs-top',top+'px');
    vh=window.innerHeight;
    var r=track.getBoundingClientRect();trackTop=r.top+window.pageYOffset;total=Math.max(1,r.height-(vh-top));
  }
  function setBg(i,op,vis){
    if(bgOp[i]!==op){bgOp[i]=op;bgs[i].style.opacity=op}
    if(bgVis[i]!==vis){bgVis[i]=vis;bgs[i].style.visibility=vis?'visible':'hidden'}
  }
  function render(){
    tick=false;
    var u=clamp((top-(trackTop-window.pageYOffset))/total)*N,k=Math.min(N-1,Math.floor(u)),f=u>=N?1:u-k;
    if(rm)f=.5;
    var last=k===N-1,enter=clamp(f/.3),exit=last?0:clamp((f-.7)/.3);
    var s=k+'|'+enter.toFixed(3)+'|'+exit.toFixed(3);if(s===sig)return;sig=s;
    /* only the scene on top and the one beneath it are painted */
    for(var i=0;i<N;i++){
      var o=i<k?1:i===k?(i===0||rm?1:+enter.toFixed(3)):0;
      setBg(i,o,i===k||i===k-1);
    }
    var e=ease(enter),x=ease(exit),lift=(1-e)+x,op=rm?1:+Math.min(e,1-x).toFixed(3);
    stand.style.transform='translate3d(0,'+(-190*lift).toFixed(2)+'%,0)';
    stand.style.opacity=op;
    shadow.style.opacity=rm?1:+(op*.95).toFixed(3);
    shadow.style.transform='scale('+(.6+.4*e*(1-x)).toFixed(3)+')';
    for(var t=0;t<N;t++){
      var el=texts[t];
      if(t!==k){if(txOp[t]!==0){txOp[t]=0;el.style.opacity=0;el.style.transform=''}continue}
      var o2=rm?1:+Math.min(enter,1-exit).toFixed(3);txOp[t]=o2;
      el.style.transform='translate3d(0,'+(rm?0:((1-enter)*44-exit*44)).toFixed(1)+'px,0)';
      el.style.opacity=o2;
    }
    if(k!==activeK){activeK=k;
      dots.forEach(function(d,i){d.classList.toggle('on',i===k)});
      no.textContent=('0'+(k+1)).slice(-2);
      bgs.forEach(function(b,i){b.setAttribute('aria-hidden',i===k?'false':'true')});
    }
  }
  function on(){if(!tick){tick=true;requestAnimationFrame(render)}}
  function remeasure(){measure();sig='';on()}
  /* decode every scene picture ahead of time so nothing is decoded while scrolling */
  function warm(){
    bgs.forEach(function(img){img.loading='eager';if(img.decode)img.decode().catch(function(){})});
    if(stand.firstElementChild&&stand.firstElementChild.decode)stand.firstElementChild.decode().catch(function(){});
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();warm()}},{rootMargin:'1800px 0px'});io.observe(root);
  }else warm();
  measure();addEventListener('scroll',on,{passive:true});addEventListener('resize',remeasure);
  addEventListener('load',remeasure);
  if(window.ResizeObserver)new ResizeObserver(remeasure).observe(document.documentElement);
  render();
})();
