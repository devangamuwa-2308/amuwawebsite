/* AIQR scroll showcase: one rAF-throttled passive scroll listener drives text, scene and stand */
(function(){
  var root=document.getElementById('aiqr-showcase');if(!root)return;
  var track=root.querySelector('.aqs-track'),texts=[].slice.call(root.querySelectorAll('.aqs-t')),
      bgs=[].slice.call(root.querySelectorAll('.aqs-bg')),dots=[].slice.call(root.querySelectorAll('.aqs-dots i')),
      stand=root.querySelector('.aqs-standwrap'),shadow=root.querySelector('.aqs-shadow'),no=root.querySelector('.aqs-no');
  var N=texts.length,rm=matchMedia('(prefers-reduced-motion: reduce)').matches,top=64,sig='',tick=false,activeK=-1;
  var clamp=function(x){return x<0?0:x>1?1:x},ease=function(x){return 1-Math.pow(1-x,3)};
  function measure(){var h=document.querySelector('.hdr');top=h?Math.round(h.getBoundingClientRect().height):64;root.style.setProperty('--aqs-top',top+'px')}
  function render(){
    tick=false;
    var r=track.getBoundingClientRect(),total=r.height-(innerHeight-top);
    var u=clamp((top-r.top)/total)*N,k=Math.min(N-1,Math.floor(u)),f=u>=N?1:u-k;
    if(rm)f=.5;
    var last=k===N-1,enter=clamp(f/.3),exit=last?0:clamp((f-.7)/.3);
    var s=k+'|'+enter.toFixed(3)+'|'+exit.toFixed(3);if(s===sig)return;sig=s;
    for(var i=0;i<N;i++)bgs[i].style.opacity=i<k?1:i===k?(i===0||rm?1:enter):0;
    var e=ease(enter),x=ease(exit),lift=(1-e)+x,op=Math.min(e,1-x);
    stand.style.transform='translate3d(0,'+(-190*lift).toFixed(2)+'%,0)';
    stand.style.opacity=rm?1:op.toFixed(3);
    shadow.style.opacity=rm?1:(op*.95).toFixed(3);
    shadow.style.transform='scale('+(.6+.4*e*(1-x)).toFixed(3)+')';
    for(var t=0;t<N;t++){
      var el=texts[t];
      if(t!==k){el.style.opacity=0;el.style.transform='';continue}
      el.style.transform='translate3d(0,'+(rm?0:((1-enter)*44-exit*44)).toFixed(1)+'px,0)';
      el.style.opacity=rm?1:Math.min(enter,1-exit).toFixed(3);
    }
    if(k!==activeK){activeK=k;
      dots.forEach(function(d,i){d.classList.toggle('on',i===k)});
      no.textContent=('0'+(k+1)).slice(-2);
      bgs.forEach(function(b,i){b.setAttribute('aria-hidden',i===k?'false':'true')});
    }
  }
  function on(){if(!tick){tick=true;requestAnimationFrame(render)}}
  function resize(){measure();sig='';on()}
  measure();addEventListener('scroll',on,{passive:true});addEventListener('resize',resize);render();
})();
