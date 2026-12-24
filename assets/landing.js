/* Planet Fluff landing: starfield, parallax, catchable fluffs, scroll reveal. No tracking, no storage. */
(function(){
  var d=document,w=window;
  d.documentElement.classList.remove('no-js');
  var reduce=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Fluff-Bilder erst nach dem Planeten (Hero/LCP) laden, damit sie ihm keine Bandbreite nehmen */
  (function(){var ims=d.querySelectorAll('.fl img[data-src]');if(!ims.length)return;var done=0;
    function go(){if(done++)return;ims.forEach(function(i){i.addEventListener('load',function(){i.classList.add('ok')});i.src=i.getAttribute('data-src');i.removeAttribute('data-src')})}
    var p=d.querySelector('.planet-wrap img');
    if(!p||p.complete)setTimeout(go,0);else{p.addEventListener('load',function(){setTimeout(go,0)});p.addEventListener('error',go)}
    setTimeout(go,4000)})();

  /* reveal on scroll */
  var rv=d.querySelectorAll('.rv');
  if(reduce||!('IntersectionObserver' in w)){rv.forEach(function(e){e.classList.add('in')})}
  else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});rv.forEach(function(e){io.observe(e)})}

  /* catch a fluff */
  var cnt=0,score=d.getElementById('score');
  d.querySelectorAll('.fl').forEach(function(b){
    b.addEventListener('click',function(){
      if(b.classList.contains('caught'))return;
      var r=b.getBoundingClientRect(),h=b.parentNode.getBoundingClientRect(),p=d.createElement('span');
      p.className='pop';p.textContent='+50';p.style.left=(r.left-h.left+r.width/2)+'px';p.style.top=(r.top-h.top)+'px';
      b.parentNode.appendChild(p);setTimeout(function(){p.remove()},1000);
      cnt+=50;if(score){score.textContent=cnt;score.parentNode.hidden=false}
      if(reduce){b.style.visibility='hidden'}else{b.classList.add('caught')}
      setTimeout(function(){b.classList.remove('caught');b.style.visibility=''},reduce?2500:4200);
    });
  });

  if(reduce)return;

  /* starfield with parallax */
  var c=d.getElementById('stars');if(!c||!c.getContext)return;
  var x=c.getContext('2d'),S=[],W,H,dpr=Math.min(w.devicePixelRatio||1,2),sy=0,mx=0,my=0,t=0,run=true;
  function size(){W=c.clientWidth;H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.round(Math.min(220,W*H/6500));S=[];
    for(var i=0;i<n;i++){var z=Math.random();S.push({x:Math.random()*W,y:Math.random()*H*1.6,z:z,r:.4+z*1.5,p:Math.random()*6.3,
      col:Math.random()<.15?'155,233,255':(Math.random()<.15?'205,184,245':'255,255,255')})}}
  function draw(){
    if(!run)return;t+=.016;x.clearRect(0,0,W,H);
    for(var i=0;i<S.length;i++){var s=S[i],k=.15+s.z*.6,
      yy=((s.y-sy*k*.35+my*s.z*12)%(H*1.6)+H*1.6)%(H*1.6)-H*.3,xx=s.x+mx*s.z*16;
      var a=.35+.65*Math.abs(Math.sin(t*(.6+s.z)+s.p));
      x.beginPath();x.arc(xx,yy,s.r,0,6.283);x.fillStyle='rgba('+s.col+','+a*(.4+s.z*.6)+')';x.fill()}
    requestAnimationFrame(draw)}
  size();draw();
  w.addEventListener('resize',size,{passive:true});
  w.addEventListener('scroll',function(){sy=w.scrollY},{passive:true});
  w.addEventListener('pointermove',function(e){mx=e.clientX/W-.5;my=e.clientY/H-.5},{passive:true});
  d.addEventListener('visibilitychange',function(){var v=!d.hidden;if(v&&!run){run=true;draw()}else run=v});

  /* hero parallax for fluffs + planet */
  var hero=d.querySelector('.hero2'),pl=d.querySelector('.planet-wrap'),fl=d.querySelector('.fluffs');
  if(hero&&pl&&fl){w.addEventListener('scroll',function(){var y=w.scrollY;if(y>H)return;
    pl.style.translate='0 '+(y*.18)+'px';fl.style.translate='0 '+(y*-.12)+'px'},{passive:true})}
})();
/* vacuum concept showcase: edition tabs (both editions visible without JS) */
(function(){var sc=document.getElementById('sauger');if(!sc)return;
  var tabs=[].slice.call(sc.querySelectorAll('[role=tab]'));if(!tabs.length)return;
  document.documentElement.classList.add('js');
  function sel(t,focus){tabs.forEach(function(x){var on=x===t,p=document.getElementById(x.getAttribute('aria-controls'));
    x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;
    if(on){p.hidden=false;p.classList.remove('show');void p.offsetWidth;p.classList.add('show')}else{p.hidden=true}});
    sc.setAttribute('data-ed',t.id.replace('tab-',''));if(focus)t.focus()}
  tabs.forEach(function(t,i){t.addEventListener('click',function(){sel(t)});
    t.addEventListener('keydown',function(e){var k=e.key,n=null;
      if(k==='ArrowRight')n=tabs[(i+1)%tabs.length];else if(k==='ArrowLeft')n=tabs[(i-1+tabs.length)%tabs.length];
      else if(k==='Home')n=tabs[0];else if(k==='End')n=tabs[tabs.length-1];
      if(n){e.preventDefault();sel(n,true)}})});
  var pre=function(){sc.querySelectorAll('img[loading=lazy]').forEach(function(i){i.loading='eager'})};
  sc.querySelector('[role=tablist]').addEventListener('pointerenter',pre,{once:true});sc.querySelector('[role=tablist]').addEventListener('focusin',pre,{once:true});
  sel(tabs[0]);sc.querySelector('.ed.show')&&sc.querySelector('.ed.show').classList.remove('show')})();

/* Spielinhalte: Kacheln umdrehen (Klick/Tipp, Enter/Space über den Button; aria-pressed + aria-hidden) */
(function(){
  var cards=document.querySelectorAll('.fc-btn');if(!cards.length)return;
  function set(b,on){
    b.setAttribute('aria-pressed',on?'true':'false');
    var f=b.querySelector('.fc-front'),k=b.querySelector('.fc-back');
    if(f)f.setAttribute('aria-hidden',on?'true':'false');
    if(k)k.setAttribute('aria-hidden',on?'false':'true');
  }
  cards.forEach(function(b){
    set(b,false);
    b.addEventListener('click',function(){set(b,b.getAttribute('aria-pressed')!=='true')});
    b.addEventListener('keydown',function(e){if(e.key==='Escape'&&b.getAttribute('aria-pressed')==='true'){set(b,false)}});
  });  /* Rückseiten-Schrift so groß wie möglich, je Gruppe einheitlich, ohne dass Text abgeschnitten wird */
  function over(t){for(var i=0;i<t.length;i++){if(t[i].scrollHeight>t[i].clientHeight+1)return true}return false}
  function fitGrid(g){
    var t=g.querySelectorAll('.fc-back .fc-text');if(!t.length)return;
    var bs=g.querySelectorAll('.fc-btn'),i;
    for(i=0;i<bs.length;i++)bs[i].style.minHeight='';
    /* größte Schrift zwischen 15 und 24 px (0,5er-Schritte), binär gesucht: wenige Layouts statt 18 */
    var lo=0,hi=18;
    while(lo<hi){var mid=Math.ceil((lo+hi)/2);g.style.setProperty('--fc-fs',(15+mid/2)+'px');if(over(t))hi=mid-1;else lo=mid}
    g.style.setProperty('--fc-fs',(15+lo/2)+'px');
    /* Passt der Text auch bei 15 px nicht (schmale Bildschirme, Zoom): Karten der Gruppe höher machen statt abschneiden */
    var extra=0;for(i=0;i<t.length;i++){extra=Math.max(extra,t[i].scrollHeight-t[i].clientHeight)}
    if(extra>1){var h=0;for(i=0;i<bs.length;i++)h=Math.max(h,bs[i].offsetHeight);for(i=0;i<bs.length;i++)bs[i].style.minHeight=Math.ceil(h+extra+6)+'px'}
  }
  /* Eine Gruppe je Task und erst nach dem ersten Bild, damit das Anpassen den Seitenaufbau nicht blockiert */
  var fq=[],fr=0;
  function fit(){
    if(fr)return;fq=[].slice.call(document.querySelectorAll('.fc-grid'));
    var step=function(){var g=fq.shift();if(g)fitGrid(g);if(fq.length)fr=setTimeout(step,0);else fr=0};
    fr=setTimeout(step,0);
  }
  /* Mit Maus "Klicken", mit Finger "Antippen" */
  if(window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    document.querySelectorAll('.fc-front .fc-hint').forEach(function(h){
      h.textContent=h.textContent.replace('Antippen zum Umdrehen','Klicken zum Umdrehen').replace('Tap to flip','Click to flip');
    });
  }
  /* Handy-Wischreihen: Positionsanzeige "3 / 12" */
  document.querySelectorAll('.fc-grid').forEach(function(g){
    var n=g.children.length;if(n<2)return;
    var c=document.createElement('p');c.className='fc-count';c.setAttribute('aria-hidden','true');c.textContent='1 / '+n;
    g.parentNode.insertBefore(c,g.nextSibling);
    var raf=0;g.addEventListener('scroll',function(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;
      var w=g.children[0].getBoundingClientRect().width+16;c.textContent=Math.min(n,Math.round(g.scrollLeft/w)+1)+' / '+n})},{passive:true});
  });
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(fit,150)},{passive:true});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  window.addEventListener('load',fit);requestAnimationFrame(function(){setTimeout(fit,0)});
})();

/* Burger-Menü (unter 860 px): aria-expanded, ESC schließt, Link-Klick schließt, Hintergrund scrollt nicht */
(function(){
  var d=document,root=d.documentElement,b=d.querySelector('.burger'),m=d.getElementById('hauptmenu'),hd=d.querySelector('header.top');
  if(!b||!m)return;
  function isOpen(){return b.getAttribute('aria-expanded')==='true'}
  function set(open,focusBtn){
    b.setAttribute('aria-expanded',open?'true':'false');
    root.classList.toggle('menu-open',open);
    if(open){var a=m.querySelector('a');if(a)a.focus({preventScroll:true})}
    else if(focusBtn)b.focus();
  }
  b.addEventListener('click',function(){set(!isOpen())});
  m.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen()){e.preventDefault();set(false,true)}});
  hd.addEventListener('focusout',function(e){if(isOpen()&&e.relatedTarget&&!hd.contains(e.relatedTarget))set(false)});
  var mq=window.matchMedia('(max-width:859.98px)');
  var onMq=function(e){if(!e.matches&&isOpen())set(false)};
  if(mq.addEventListener)mq.addEventListener('change',onMq);else if(mq.addListener)mq.addListener(onMq);
})();

/* 3D-Figuren der neuen Welten: model-viewer 4.4.0 (Apache-2.0, selbst gehostet) erst laden, wenn eine Kachel ins Bild kommt.
   Rückfall: das Standbild bleibt (kein WebGL, Datensparmodus, kein IntersectionObserver). Weniger Bewegung: keine Drehung. */
(function(){
  var w=window,d=document,box=d.querySelectorAll('.fc-3d[data-glb]');if(!box.length)return;
  var c=navigator.connection||{};if(c.saveData||/(^|-)2g$/.test(c.effectiveType||''))return;
  if(!('IntersectionObserver' in w)||!w.customElements)return;
  try{var cv=d.createElement('canvas');if(!(cv.getContext('webgl2')||cv.getContext('webgl')))return}catch(e){return}
  var reduce=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var src=(d.querySelector('script[src*="landing.js"]')||{}).src||'';
  var lib=src.replace(/landing\.js.*$/,'vendor/model-viewer-4.4.0.min.js');
  var loading=null;
  function load(){if(!loading){loading=new Promise(function(ok,no){var s=d.createElement('script');s.type='module';s.src=lib;s.onload=ok;s.onerror=no;d.head.appendChild(s)}).then(function(){return customElements.whenDefined('model-viewer')})}return loading}
  function mount(b){
    load().then(function(){
      var mv=d.createElement('model-viewer');var img=b.querySelector('img');
      mv.setAttribute('src',b.getAttribute('data-glb'));
      mv.setAttribute('alt',b.getAttribute('data-label')||'');
      mv.setAttribute('loading','eager');mv.setAttribute('reveal','auto');
      mv.setAttribute('interaction-prompt','none');mv.setAttribute('disable-zoom','');mv.setAttribute('disable-pan','');mv.setAttribute('disable-tap','');
      mv.setAttribute('camera-orbit','-25deg 78deg auto');mv.setAttribute('field-of-view','26deg');
      mv.setAttribute('shadow-intensity','0');mv.setAttribute('exposure','1.05');mv.setAttribute('tone-mapping','neutral');
      if(!reduce){mv.setAttribute('auto-rotate','');mv.setAttribute('auto-rotate-delay','0');mv.setAttribute('rotation-per-second','28deg')}
      mv.setAttribute('aria-hidden','true');mv.tabIndex=-1;b.setAttribute('aria-hidden','true');b.setAttribute('inert','');
      mv.addEventListener('load',function(){b.classList.add('live')},{once:true});
      mv.addEventListener('error',function(){mv.remove()},{once:true});
      b.appendChild(mv);
    }).catch(function(){});
  }
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);mount(e.target)}})},{rootMargin:'200px 200px'});
  box.forEach(function(b){io.observe(b)});
})();
