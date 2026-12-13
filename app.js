(function(){
  /* Contact email (one place). */
  var CONTACT_EMAIL='tflament@icloud.com';
  var doc=document, root=doc.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  var mail=doc.getElementById('mail');if(mail&&CONTACT_EMAIL)mail.href='mailto:'+CONTACT_EMAIL+'?subject=New%20project';
  doc.getElementById('yr').textContent='© '+new Date().getFullYear();

  /* header state + pointer light */
  var bar=doc.querySelector('.bar');
  function bs(){bar.classList.toggle('s',scrollY>40)}
  addEventListener('scroll',bs,{passive:true});bs();
  if(!reduce&&matchMedia('(hover:hover)').matches){
    var ticking=false;
    addEventListener('pointermove',function(e){
      if(ticking)return;ticking=true;
      requestAnimationFrame(function(){root.style.setProperty('--mx',e.clientX+'px');root.style.setProperty('--my',e.clientY+'px');ticking=false});
    },{passive:true});
  }
  doc.querySelectorAll('.work svg *').forEach(function(n){n.setAttribute('pathLength','1')});

  /* reveal */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});
  doc.querySelectorAll('.rise').forEach(function(el,i){el.style.transitionDelay=(i%4)*80+'ms';io.observe(el)});

  /* language morph */
  var GLY='abcdefghijklmnopqrstuvwxyzéèàç';
  function morph(el,to){
    if(reduce){el.textContent=to;return}
    var from=el.textContent,len=Math.max(from.length,to.length),t0=performance.now(),dur=650;
    (function step(now){
      var p=Math.min((now-t0)/dur,1),out='';
      for(var i=0;i<len;i++){
        var done=p>=.1+.9*(i/len);
        var c=to[i]||'';
        out+= (done||c===' '||c==='')?c:GLY[Math.floor(Math.random()*GLY.length)];
      }
      el.textContent=out;
      if(p<1)requestAnimationFrame(step);else el.textContent=to;
    })(t0);
  }
  function setLang(l,animate){
    root.lang=l;localStorage.setItem('lang',l);
    doc.querySelectorAll('[data-en]').forEach(function(el){
      var to=el.getAttribute('data-'+l);
      if(animate)morph(el,to);else el.textContent=to;
    });
    doc.querySelectorAll('[data-alt-en]').forEach(function(im){im.alt=im.getAttribute('data-alt-'+l)});
    setTimeout(layout,animate?700:0);
  }
  var saved=localStorage.getItem('lang')||((navigator.language||'').toLowerCase().indexOf('fr')===0?'fr':'en');
  if(saved==='fr')setLang('fr',false);
  doc.getElementById('lang').addEventListener('click',function(){setLang(root.lang==='en'?'fr':'en',true)});

  /* thread */
  var svg=doc.getElementById('thread'),base=doc.getElementById('thread-base'),draw=doc.getElementById('thread-draw'),nodesG=doc.getElementById('thread-nodes');
  var len=0,pts=[],circles=[];
  function layout(){
    svg.style.height='0px';var ft=doc.querySelector('footer');var H=Math.ceil(ft.getBoundingClientRect().bottom+scrollY),W=doc.documentElement.clientWidth;
    svg.setAttribute('width',W);svg.setAttribute('height',H);svg.style.height=H+'px';
    var rail=parseFloat(getComputedStyle(root).getPropertyValue('--rail'));
    var small=W<=760;
    var rv=getComputedStyle(root).getPropertyValue('--rail').trim();
    /* resolve clamp() by measuring */
    var probe=doc.createElement('div');probe.style.cssText='position:absolute;width:var(--rail);visibility:hidden';doc.body.appendChild(probe);
    rail=probe.getBoundingClientRect().width;probe.remove();
    var xs=small?[18,18]:[rail*.45,rail*.9];
    pts=[];
    doc.querySelectorAll('[data-node]').forEach(function(s,i){
      var h=s.querySelector('h1,h2');var r=h.getBoundingClientRect();
      pts.push({x:xs[i%2],y:r.top+scrollY+r.height/2});
    });
    var d='M'+pts[0].x+' 0 L'+pts[0].x+' '+pts[0].y;
    for(var i=1;i<pts.length;i++){
      var a=pts[i-1],b=pts[i],m=(a.y+b.y)/2;
      d+=' C'+a.x+' '+m+' '+b.x+' '+m+' '+b.x+' '+b.y;
    }
    base.setAttribute('d',d);draw.setAttribute('d',d);
    len=draw.getTotalLength();draw.style.strokeDasharray=len;
    nodesG.innerHTML='';circles=pts.map(function(p){var c=doc.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',p.x);c.setAttribute('cy',p.y);c.setAttribute('r',7);nodesG.appendChild(c);return c});
    update();
  }
  function update(){
    if(!len)return;
    var maxS=doc.documentElement.scrollHeight-innerHeight;
    var y=scrollY+innerHeight*.55+Math.max(0,scrollY-(maxS-innerHeight*.5))/(innerHeight*.5)*innerHeight*.45*2;
    if(scrollY>=maxS-4)y=1e9;
    var last=pts[pts.length-1].y,first=pts[0].y;
    var f=Math.max(0,Math.min(1,y/last));
    /* map by arc length approx: use y proportion along path */
    var lo=0,hi=len;
    for(var k=0;k<18;k++){var mid=(lo+hi)/2;if(draw.getPointAtLength(mid).y<y)lo=mid;else hi=mid}
    var L=y>=last?len:lo;
    if(reduce)L=len;
    draw.style.strokeDashoffset=len-L;
    circles.forEach(function(c,i){c.classList.toggle('on',reduce||y>=pts[i].y)});
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',layout);
  doc.fonts&&doc.fonts.ready.then(layout);
  addEventListener('load',layout);
  layout();
})();
