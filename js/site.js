(function(){
'use strict';
var root=document.documentElement,$=function(id){return document.getElementById(id)},all=function(q,p){return [].slice.call((p||document).querySelectorAll(q))};
var lib=window.Che,still=lib.checkReducedMotion(),SV='http://www.w3.org/2000/svg';
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))},lerp=function(a,b,t){return a+(b-a)*t};
var smooth=function(t){return t*t*(3-2*t)};
function make(n,a,p){var e=document.createElementNS(SV,n);for(var k in a)e.setAttribute(k,a[k]);p.append(e);return e}

/* ---------- arrivals: headline words rise, copy follows ---------- */
all('h2:not(.sr)').forEach(function(h){
  var i=0;h.classList.add('wait');
  h.innerHTML=h.textContent.trim().split(/\s+/).map(function(w){return '<span class="w" style="--i:'+(i++)+'"><span>'+w+'</span></span>'}).join(' ');
});
all('.cols,.floor,.copy>p,.copy>.row,.copy>h3,.data dl div,.cloud figcaption,.ways-stage,.tabs,.quote,.menu li,.bubhead .btn,.arthead p,.plates li,#paper,.hello p,.bleed figcaption').forEach(function(e){e.classList.add('up','wait')});
$('hello').classList.add('wait');
var seen=new IntersectionObserver(function(es){
  var n=0;es.forEach(function(e){if(!e.isIntersecting)return;seen.unobserve(e.target);
    if(e.target.classList.contains('up'))e.target.style.transitionDelay=(n++)*90+'ms';
    e.target.classList.remove('wait')});
},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
all('.wait').forEach(function(e){seen.observe(e)});

/* ---------- typewriter: one function of time, so it can play or be dragged ---------- */
var typed=$('typed'),sheet=$('sheet'),keysBox=$('keys'),ring=$('ring'),range=$('frame'),keys=all('span',keysBox);
typed.innerHTML=typed.textContent.split(' ').map(function(w){return '<span style="white-space:nowrap">'+w.split('').map(function(c){return '<b>'+c+'</b>'}).join('')+'</span>'}).join(' ');
var chars=all('b',typed),K=null,raf=0,playing=false,shown=-1;
function measure(){
  K=keys.map(function(k){return{x:k.offsetLeft+k.offsetWidth/2,y:k.offsetTop+k.offsetHeight/2,d:k.offsetWidth}});
}
function put(x,y,d,sx,sy){ring.style.transform='translate('+(x-50)+'px,'+(y-50)+'px) scale('+d/100*(sx||1)+','+d/100*(sy||1)+')'}
var HOPS=9;/* the ring crosses the four keys and back while the line is typed */
var ORDER=[0,1,2,3,2,1,0,1,2,3];
function show(t){
  var d=K[0].d,p=t*HOPS,i=Math.min(Math.floor(p),HOPS-1),q=clamp(p-i,0,1),A=K[ORDER[i]],B=K[ORDER[i+1]];
  var e=smooth(q),lift=4*q*(1-q)*d*.62,end=t>=1;
  put(lerp(A.x,B.x,e),A.y-lift,d*(1.17-.42*Math.sin(q*Math.PI)));
  keys.forEach(function(k,j){
    var dn=0;if(j===ORDER[i])dn=Math.max(0,1-q*5);if(j===ORDER[i+1])dn=Math.max(dn,1-(1-q)*5);if(end)dn=0;
    k.style.transform=dn?'translateY('+dn*d*.075+'px)':'none';
  });
  var n=Math.round(t*chars.length);
  if(n!==shown){for(var c=0;c<chars.length;c++)chars[c].className=c<n?'in':'';shown=n}
  sheet.style.transform='translateX('+(end?0:lerp(34,-34,(p*.9)%1))*(end?0:Math.sin(Math.min(t*8,(1-t)*8,1)*1.57))+'px)';
}
function stop(){cancelAnimationFrame(raf);playing=false}
function play(){
  stop();if(still){show(1);range.value=100;return}
  playing=true;var t0=0;
  raf=requestAnimationFrame(function step(n){
    if(!t0)t0=n;var t=Math.min((n-t0)/5200,1);show(t);range.value=t*100;
    if(t<1)raf=requestAnimationFrame(step);else playing=false;
  });
}
range.addEventListener('input',function(){stop();show(range.value/100)});
$('replay').addEventListener('click',function(){if(still)setStill(false);play()});
function tap(k){if(still||playing)return;k.animate([{transform:'none'},{transform:'translateY(12px)',offset:.35},{transform:'none'}],{duration:320,easing:'ease-out'});var a=K[keys.indexOf(k)];
  ring.animate([{transform:ring.style.transform},{transform:'translate('+(a.x-50)+'px,'+(a.y-50)+'px) scale('+a.d/100*1.17+')'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'});put(a.x,a.y,a.d*1.17)}
keys.forEach(function(k){k.addEventListener('pointerdown',function(){tap(k)})});
document.addEventListener('keydown',function(e){
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||!e.key)return;var c=e.key==='’'?"'":e.key.toLowerCase();
  keys.forEach(function(k){if(k.dataset.k===c)tap(k)});
});

/* ---------- switches ---------- */
var mBtn=$('motion'),lBtn=$('lights');
function setStill(v){still=v;root.classList.toggle('still',v);mBtn.setAttribute('aria-pressed',v);if(v){stop();if(K){show(1);range.value=100}}wake();fizzOn();cloudOn()}
function lights(off){root.classList.toggle('dark',off);lBtn.setAttribute('aria-pressed',off);try{localStorage.setItem('lights',off?'off':'on')}catch(e){}}
lBtn.setAttribute('aria-pressed',root.classList.contains('dark'));
lBtn.addEventListener('click',function(){var off=!root.classList.contains('dark');if(still||!document.startViewTransition)lights(off);else document.startViewTransition(function(){lights(off)})});
mBtn.addEventListener('click',function(){setStill(!still)});
lib.onReducedMotionChange(setStill);

/* ---------- scroll: positions are measured once, then glide toward the scroll instead of snapping to it ---------- */
var mast=$('mast'),man=$('man'),album=$('album'),line=$('line'),fill=$('fill'),rider=$('rider'),G={y:0,on:false,last:0},M={};
function abs(e){var t=0;while(e){t+=e.offsetTop;e=e.offsetParent}return t}
function map(){
  M.vh=innerHeight;M.line=abs(line);M.lineH=line.offsetHeight;
  M.stops=all('.jobs li').map(function(li){return{li:li,y:li.offsetTop+li.querySelector('.yr').offsetTop-(li.offsetParent===line?0:0)+li.querySelector('.yr').offsetHeight/2}});
  if(M.stops[0].li.querySelector('.yr').offsetParent===line)M.stops.forEach(function(s){var y=s.li.querySelector('.yr');s.y=y.offsetTop+y.offsetHeight/2});
  var f=album.parentNode;M.album=abs(f);M.albumH=f.offsetHeight;
}
function render(){
  var y=G.y;
  if(!still){
    if(y<M.vh*1.2){mast.style.transform='translateY('+y*.32+'px)';man.style.transform='translateX(-50%) translateY('+y*.1+'px)'}
    var a=clamp((y+M.vh-M.album)/(M.vh+M.albumH),0,1);if(a>0&&a<1)album.style.transform='translateY('+-a*M.albumH*.18+'px)';
  }else{mast.style.transform='';man.style.transform='';album.style.transform=''}
  var first=M.stops[0].y,last=M.stops[M.stops.length-1].y,raw=y+M.vh*.56-M.line,p=still?M.lineH:clamp(raw,first,last);
  fill.style.transform='scaleY('+(still?1:p/M.lineH)+')';
  /* the ring lingers on each year, then glides to the next */
  var i=0;while(i<M.stops.length-2&&p>M.stops[i+1].y)i++;
  var A=M.stops[i].y,B=M.stops[i+1].y,q=clamp((p-A)/(B-A),0,1),h=smooth(smooth(q));
  rider.style.transform='translateY('+lerp(A,B,h)+'px) scale('+(1-.3*Math.sin(h*Math.PI))+')';
  M.stops.forEach(function(s){if(still||raw>=s.y-60)s.li.classList.add('on')});
}
function tick(n){
  var dt=Math.min(n-(G.last||n-16),50),d=scrollY-G.y;G.last=n;
  G.y+=d*(1-Math.exp(-dt/95));
  if(still||Math.abs(d)<.3)G.y=scrollY;
  render();
  if(G.y!==scrollY)requestAnimationFrame(tick);else G.on=false;
}
function wake(){if(!M.stops||G.on)return;G.on=true;G.last=0;requestAnimationFrame(tick)}
addEventListener('scroll',wake,{passive:true});

/* ---------- a fine gold frame follows keyboard focus. The plain outline is always there too ---------- */
var flyer=$('flyer'),at=null,target=null;
function box(el){var r=el.getBoundingClientRect(),g=12;return{x:r.left+scrollX-g,y:r.top+scrollY-g,w:r.width+2*g,h:r.height+2*g}}
function place(b){flyer.style.width=b.w+'px';flyer.style.height=b.h+'px';flyer.style.transform='translate('+b.x+'px,'+b.y+'px)'}
document.addEventListener('focusin',function(e){
  var el=e.target;if(!el.matches(':focus-visible')||el.id==='main'){flyer.hidden=true;target=null;return}
  target=el;var f=at,t=box(el);at=t;flyer.hidden=false;place(t);if(still||!f)return;
  flyer.getAnimations().forEach(function(a){a.cancel()});
  flyer.animate([{transform:'translate('+f.x+'px,'+f.y+'px) scale('+f.w/t.w+','+f.h/t.h+')'},{transform:'translate('+t.x+'px,'+t.y+'px)'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
});
document.addEventListener('focusout',function(e){if(!e.relatedTarget){flyer.hidden=true;target=null}});
['click','keyup'].forEach(function(t){document.addEventListener(t,function(){requestAnimationFrame(function(){if(target){at=box(target);place(at)}})})});

/* ---------- four ways, on tatami-a11y Tabs ---------- */
var ways=[1,2,3,4].map(function(n){return $('p'+n)}),mark=$('mark');
function act(i){
  var b=$('w'+(i+1));mark.style.transform='translateY('+(b.offsetTop+b.offsetHeight/2)+'px)';
  ways.forEach(function(w){w.classList.remove('go')});if(still)return;void ways[i].offsetWidth;ways[i].classList.add('go');
}
new lib.Tabs({tabList:$('waysTabs'),onTabChange:act});

/* ---------- mats, on tatami-a11y ReorderableList ---------- */
var mats=$('mats'),heard=$('heard'),tops=null;
var list=new lib.ReorderableList({list:mats,dragAndDrop:true,onReorder:function(items,moved){
  heard.textContent='“'+moved.textContent.trim()+' moved to position '+(items.indexOf(moved)+1)+' of '+items.length+'”';
  if(still||!tops)return;
  tops.forEach(function(y,e){var d=y-e.getBoundingClientRect().top;if(d)e.animate([{transform:'translateY('+d+'px)'},{transform:'none'}],{duration:620,easing:'cubic-bezier(.22,1,.36,1)'})});
}});
function snap(){tops=new Map(list.getItems().map(function(e){return[e,e.getBoundingClientRect().top]}))}
mats.addEventListener('keydown',snap,true);mats.addEventListener('drop',snap,true);
function move(key,btn){
  var li=list.getItems().find(function(e){return e.tabIndex===0})||list.getItems()[0];
  li.dispatchEvent(new KeyboardEvent('keydown',{key:key,ctrlKey:true,bubbles:true,cancelable:true}));btn.focus({preventScroll:true});
}
$('up').addEventListener('click',function(){move('ArrowUp',this)});$('down').addEventListener('click',function(){move('ArrowDown',this)});

/* ---------- cups, on kanpai-toast. A broken cup drifts apart, comes back, and is mended with gold ---------- */
lib.toast.configure({position:'bottom-right'});
document.querySelectorAll('.kanpai-region').forEach(function(r){r.removeAttribute('aria-label')});
var svgCups=$('glasses'),cups=all('.mugL,.mugR',svgCups),turn=0;
var CUT=[[-20,-10],[60,-12],[118,-10],[212,-8],[214,70],[206,190],[122,196],[60,192],[-18,186],[-22,84]],HUB=[88,84];
CUT.forEach(function(p,i){var q=CUT[(i+1)%CUT.length];make('path',{d:'M'+HUB+'L'+p+'L'+q+'z'},make('clipPath',{id:'cut'+i},svgCups.querySelector('defs')))});
function clink(){
  if(still)return;
  cups.forEach(function(g,i){var s=i?-1:1;g.animate([{transform:'none'},{transform:'translateX('+-14*s+'px)',offset:.3,easing:'cubic-bezier(.5,0,.8,.4)'},{transform:'translateX('+50*s+'px)',offset:.52,easing:'cubic-bezier(.2,.7,.3,1)'},{transform:'none'}],{duration:1300,easing:'cubic-bezier(.4,0,.2,1)'})});
  all('.drops circle').forEach(function(c,i){var a=(-155+i*26)*Math.PI/180,d=60+(i%3)*34,x=Math.cos(a)*d,y=Math.sin(a)*d;
    c.animate([{transform:'none',easing:'cubic-bezier(.1,.7,.5,1)'},{transform:'translate('+x+'px,'+y+'px)',offset:.45,easing:'cubic-bezier(.5,0,.9,.5)'},{transform:'translate('+x*1.4+'px,170px)'}],{duration:1000,delay:660})});
  document.querySelector('.drops').animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:1000,delay:660});
}
function mend(seams){
  seams.classList.remove('mended');seams.textContent='';
  CUT.forEach(function(p,i){if(i===1||i===7)return;var mx=(HUB[0]+p[0])/2+(i%2?7:-7),my=(HUB[1]+p[1])/2+(i%3?5:-6);make('path',{d:'M'+HUB+'L'+mx+' '+my+'L'+p,pathLength:1},seams)});
  void seams.getBoundingClientRect();seams.classList.add('mended');
}
function shatter(g){
  if(g.dataset.gone)return;g.dataset.gone='1';
  var whole=g.querySelector('.whole'),seams=g.querySelector('.seams'),bits=make('g',{},whole.parentNode);
  seams.classList.remove('mended');seams.textContent='';
  function done(){bits.remove();whole.style.visibility='';mend(seams);delete g.dataset.gone}
  if(still){setTimeout(done,0);return}
  whole.style.visibility='hidden';var left=CUT.length;
  CUT.forEach(function(p,i){
    var q=CUT[(i+1)%CUT.length],mx=(HUB[0]+p[0]+q[0])/3,my=(HUB[1]+p[1]+q[1])/3,b=make('g',{},bits);
    make('use',{href:'#cup',fill:whole.getAttribute('fill')},make('g',{'clip-path':'url(#cut'+i+')'},b));
    var dx=(mx-HUB[0])*1.9,dy=(my-HUB[1])*1.5-46,r=(i%2?1:-1)*(24+i*5);
    var T=function(k,rr,yy){return 'translate('+(dx*k+mx)+'px,'+(dy*k+my+(yy||0))+'px) rotate('+r*rr+'deg) translate('+-mx+'px,'+-my+'px)'};
    b.animate([{transform:T(0,0),easing:'cubic-bezier(.05,.8,.25,1)'},{transform:T(1,1),offset:.36,easing:'linear'},{transform:T(1.12,1.35,9),offset:.6,easing:'cubic-bezier(.7,0,.2,1)'},{transform:T(0,0)}],{duration:2600}).onfinish=function(){if(!--left)done()};
  });
}
function broke(){lib.toast.error('Somebody broke a cup.')}
cups.forEach(function(g){g.addEventListener('click',function(){if(!g.dataset.gone){shatter(g);broke()}})});
$('cheers').addEventListener('click',function(){clink();lib.toast.success('Kanpai!')});
$('broke').addEventListener('click',function(){clink();var g=cups[turn++%2];setTimeout(function(){shatter(g)},still?0:660);broke()});

/* ---------- result-guard: a coupe slides off the shelf ---------- */
var guard=$('guard'),coupe=$('coupe'),bits=$('bits'),gOn=$('guardOn'),verdict=$('verdict'),braf=0,refill=0;
function glass(x,y,r){coupe.setAttribute('transform','translate('+x+' '+y+') rotate('+r+')')}
function rest(){cancelAnimationFrame(braf);clearTimeout(refill);bits.textContent='';coupe.style.visibility='';verdict.textContent='';glass(196,157,0)}
function land(on){
  verdict.textContent=on?'Caught. It comes back as a value, and you check it before you use it.':'Nobody caught it. You find out when it breaks.';
  if(on)return;
  coupe.style.visibility='hidden';
  /* somebody sweeps up and puts out a new glass */
  refill=setTimeout(function(){
    bits.textContent='';glass(196,157,0);coupe.style.visibility='';
    if(!still)coupe.animate([{opacity:0},{opacity:1}],{duration:900,easing:'ease-out'});
  },3200);
  for(var i=0;i<16;i++){var s=10+Math.random()*26,x=410,a=-Math.PI*(.08+.84*i/15),d=60+Math.random()*130,p=make('path',{d:'M0 0L'+s+' '+-s*.4+'L'+s*.5+' '+s*.7+'z',fill:i%3?'#e9c66f':'#fff','fill-opacity':.85,stroke:'currentColor','stroke-width':1.5},bits);
    var X=x+Math.cos(a)*d,Y=500+Math.sin(a)*d*.8,fx=x+Math.cos(a)*d*1.5;
    p.style.transform='translate('+fx+'px,500px) rotate('+i*40+'deg)';
    if(!still)p.animate([{transform:'translate('+x+'px,480px)',easing:'cubic-bezier(.1,.7,.4,1)'},{transform:'translate('+X+'px,'+Y+'px) rotate('+i*24+'deg)',offset:.45,easing:'cubic-bezier(.6,0,.9,.6)'},{transform:'translate('+fx+'px,500px) rotate('+i*40+'deg)'}],{duration:900});
  }
}
gOn.addEventListener('click',function(){var on=gOn.getAttribute('aria-pressed')!=='true';gOn.setAttribute('aria-pressed',on);guard.classList.toggle('guarded',on);$('fnname').textContent=on?'guard(charge)':'charge()';rest()});
$('throw').addEventListener('click',function(){
  var on=gOn.getAttribute('aria-pressed')==='true',floor=on?399:506;rest();
  if(still){glass(410,floor,0);land(on);return}
  var t0=0,SL=.75,g=1350,F=Math.sqrt(2*(floor-157)/g),hit=false;
  braf=requestAnimationFrame(function step(n){
    if(!t0)t0=n;var t=(n-t0)/1000;
    if(t<SL){var u=t/SL;glass(lerp(196,286,u*u),157,0)}
    else if(t<SL+F){var f=t-SL,q=f/F;glass(lerp(286,410,q),157+g*f*f/2,on?Math.sin(q*Math.PI)*16:q*64)}
    else{
      if(!hit){hit=true;land(on)}
      if(!on)return;
      var b=t-SL-F,k=Math.exp(-b*4.5);glass(410,floor-Math.abs(Math.sin(b*11))*16*k,Math.sin(b*15)*5*k);
      if(b>1.3){glass(410,floor,0);return}
    }
    braf=requestAnimationFrame(step);
  });
});
rest();

/* ---------- pepper popper: a pepper catches fire, burns from the bottom up and grows back ---------- */
function rnd(a,z){return a+Math.random()*(z-a)}
function burn(b,cls,frames,o){var e=document.createElement('i');e.className=cls;b.append(e);o.fill='both';e.animate(frames,o).onfinish=function(){e.remove()}}
all('#peppers button').forEach(function(b,hot){
  var img=b.querySelector('img'),busy=false;
  b.addEventListener('click',function(){
    if(busy)return;busy=true;
    if(still){img.style.opacity=.25;setTimeout(function(){img.style.opacity='';busy=false},900);return}
    var s=b.offsetWidth,n,heat=.62+hot*.22,many=22+hot*8;/* mild to hottest, left to right */
    /* the flames climb with the burning edge */
    for(n=0;n<many;n++){
      var k=n/many,x=rnd(-.36,.36)*s*(1-k*.4),y=s*(.42-k*.55),up=rnd(.28,.6)*s*heat,z=rnd(.8,1.5)*heat;
      burn(b,'flame',[
        {transform:'translate('+x+'px,'+y+'px) scale('+z*.25+')',opacity:0},
        {transform:'translate('+(x+rnd(-.05,.05)*s)+'px,'+(y-up*.35)+'px) scale('+z+')',opacity:1,offset:.3},
        {transform:'translate('+(x+rnd(-.12,.12)*s)+'px,'+(y-up)+'px) scale('+z*.15+','+z*.5+')',opacity:0}
      ],{duration:rnd(520,820),delay:k*640,easing:'ease-out'});
    }
    for(n=0;n<6+hot*6;n++){
      var ex=rnd(-.3,.3)*s,ey=rnd(-.3,.3)*s;
      burn(b,'ember',[
        {transform:'translate('+ex+'px,'+ey+'px)',opacity:0},{opacity:1,offset:.15},
        {transform:'translate('+(ex+rnd(-.35,.35)*s)+'px,'+(ey-rnd(.5,1.1)*s)+'px) scale(.2)',opacity:0}
      ],{duration:rnd(800,1500),delay:rnd(150,700),easing:'cubic-bezier(.2,.6,.4,1)'});
    }
    var whole='inset(-10% -10% -10% -10%)';
    img.animate([
      {filter:'brightness(1) sepia(0)',clipPath:whole,transform:'none'},
      {filter:'brightness(1.5) sepia(0)',clipPath:'inset(-10% -10% -2% -10%)',transform:'scale(1.06)',offset:.06},
      {filter:'brightness(.35) sepia(1)',clipPath:'inset(-10% -10% 45% -10%)',transform:'scale(1.02)',offset:.2},
      {filter:'brightness(.05) sepia(1)',clipPath:'inset(-10% -10% 106% -10%)',transform:'none',offset:.33},
      {filter:'brightness(1) sepia(0)',clipPath:whole,transform:'scale(0)',offset:.34},
      {transform:'scale(0)',offset:.66,easing:'cubic-bezier(.3,1.6,.5,1)'},
      {filter:'brightness(1) sepia(0)',clipPath:whole,transform:'none'}
    ],{duration:2400}).onfinish=function(){busy=false};
  });
});

/* ---------- word cloud: every word has a home and a spring. Hold one and the rest get out of its way ---------- */
var sky=$('sky'),cloud=[],CW=0,CH=0,craf=0,cvis=false,ct=0,rough=0,held=null;
cloud=all('.word',sky).map(function(el,i){return{el:el,pick:el.querySelector('input'),x:0,y:0,vx:0,vy:0,p:i*2.4,born:false}});
/* biggest first, each one as close to the middle as it fits */
function arrange(){
  var done=[],lo=0,hi=0;
  cloud.slice().sort(function(a,b){return b.w*b.h-a.w*a.h||Math.random()-.5}).forEach(function(w){
    var a=Math.random()*6.283,r=0,x,y;
    for(var i=0;i<4000;i++){
      x=Math.cos(a)*r*1.25;y=Math.sin(a)*r;a+=.33;r+=.32;
      if(Math.abs(x)+w.w/2>CW/2-6)continue;
      if(!done.some(function(d){return Math.abs(d.x-x)<(d.w+w.w)/2+13&&Math.abs(d.y-y)<(d.h+w.h)/2+3}))break;
    }
    done.push({it:w,x:x,y:y,w:w.w,h:w.h});lo=Math.min(lo,y-w.h/2);hi=Math.max(hi,y+w.h/2);
  });
  return{spots:done,h:hi-lo,mid:(hi+lo)/2};
}
function pack(fresh){
  sky.classList.add('afloat');CW=sky.clientWidth;
  cloud.forEach(function(w){w.w=w.el.offsetWidth;w.h=w.el.offsetHeight});
  /* a shake looks for a new arrangement that fits the same space, and keeps the old one if there isn't one */
  var best=null;for(var i=0;i<(fresh?14:60);i++){var t=arrange();if(fresh?!best||t.h<best.h:t.h+12<=CH){best=t;if(!fresh)break}}
  if(!best)return;
  if(fresh){CH=best.h+36;sky.style.height=CH+Math.max.apply(null,all('.note',sky).map(function(n){return n.offsetHeight}))+22+'px'}
  best.spots.forEach(function(s){s.it.hx=CW/2+s.x;s.it.hy=CH/2+s.y-best.mid});
  cloud.forEach(function(w){if(!w.born){w.born=true;w.x=CW/2;w.y=CH/2}if(still||fresh&&cvis){w.x=w.hx;w.y=w.hy;w.vx=w.vy=0}});
  paint();
}
function paint(){cloud.forEach(function(w){w.el.style.transform='translate('+(w.x-w.w/2)+'px,'+(w.y-w.h/2)+'px)'})}
function float(n){
  var dt=Math.min((n-(ct||n))/1000,.032);ct=n;rough=Math.max(0,rough-dt);if(held)rough=1.1;
  cloud.forEach(function(w){
    if(w===held)return;
    /* a word you're pointing at or tabbed to holds still */
    var calm=w.over||w.pick===document.activeElement?0:1,tx=w.hx+Math.sin(n/1700+w.p)*4*calm,ty=w.hy+Math.cos(n/2100+w.p*1.7)*3*calm,k=rough>.5?14:46;
    w.vx=(w.vx+(tx-w.x)*k*dt)*Math.exp(-dt*(rough>.5?2.2:7));w.vy=(w.vy+(ty-w.y)*k*dt)*Math.exp(-dt*(rough>.5?2.2:7));
    w.x+=w.vx*dt;w.y+=w.vy*dt;
    if(rough){var a=w.w/2,b=w.h/2;if(w.x<a||w.x>CW-a){w.x=clamp(w.x,a,CW-a);w.vx*=-.7}if(w.y<b||w.y>CH-b){w.y=clamp(w.y,b,CH-b);w.vy*=-.7}}
  });
  if(rough>.5)for(var i=0;i<cloud.length;i++)for(var j=i+1;j<cloud.length;j++){
    var A=cloud[i],B=cloud[j],dx=B.x-A.x,dy=B.y-A.y,ox=(A.w+B.w)/2-Math.abs(dx),oy=(A.h+B.h)/2-6-Math.abs(dy);
    if(ox<=0||oy<=0)continue;
    var side=ox<oy,s=(side?dx:dy)<0?-1:1,o=(side?ox:oy)*s,ka=A===held?0:B===held?1:.5,q=side?'x':'y',v='v'+q;
    A[q]-=o*ka;B[q]+=o*(1-ka);A[v]-=o*ka*9;B[v]+=o*(1-ka)*9;
  }
  paint();if(cvis&&!still)craf=requestAnimationFrame(float);
}
function cloudOn(){
  cancelAnimationFrame(craf);ct=0;if(!CW)return;
  if(still){held=null;cloud.forEach(function(w){w.x=w.hx;w.y=w.hy;w.vx=w.vy=0;w.el.classList.remove('held')});paint();return}
  if(cvis)craf=requestAnimationFrame(float);
}
new IntersectionObserver(function(e){cvis=e[0].isIntersecting;cloudOn()},{threshold:.15}).observe(sky);
cloud.forEach(function(w){
  var from=null;
  w.el.addEventListener('pointerenter',function(){w.over=true});w.el.addEventListener('pointerleave',function(){w.over=false});
  w.el.addEventListener('pointerdown',function(e){if(still||e.button)return;from={x:e.clientX-w.x,y:e.clientY-w.y,sx:e.clientX,sy:e.clientY,t:e.timeStamp}});
  w.el.addEventListener('pointermove',function(e){
    if(!from)return;
    if(held!==w){if(Math.hypot(e.clientX-from.sx,e.clientY-from.sy)<6)return;held=w;w.el.setPointerCapture(e.pointerId);w.el.classList.add('held');w.pick.checked=true}
    var x=clamp(e.clientX-from.x,w.w/2,CW-w.w/2),y=clamp(e.clientY-from.y,w.h/2,CH-w.h/2),dt=Math.max(e.timeStamp-from.t,4)/1000;from.t=e.timeStamp;
    w.vx=lerp(w.vx,(x-w.x)/dt,.5);w.vy=lerp(w.vy,(y-w.y)/dt,.5);w.x=x;w.y=y;
  });
  function let_go(e){if(held===w){held=null;w.el.classList.remove('held');if(e.timeStamp-from.t>90)w.vx=w.vy=0;w.vx=clamp(w.vx,-1500,1500);w.vy=clamp(w.vy,-1500,1500)}from=null}
  ['pointerup','pointercancel'].forEach(function(t){w.el.addEventListener(t,let_go)});
  w.el.addEventListener('dragstart',function(e){e.preventDefault()});
});
$('shake').addEventListener('click',function(){
  pack(false);if(still)return;
  rough=1.3;cloud.forEach(function(w){var a=Math.random()*6.283,f=350+Math.random()*650;w.vx+=Math.cos(a)*f;w.vy+=Math.sin(a)*f});
});

/* ---------- champagne ---------- */
var fz=$('fizz'),fx=fz.getContext('2d'),B=[],pops=[],W=0,H=0,fraf=0,vis=false,surge=0,ft=0,hint=null,words=[];
function size(){var r=Math.min(devicePixelRatio||1,2);W=fz.offsetWidth;H=fz.offsetHeight;fz.width=W*r;fz.height=H*r;fx.setTransform(r,0,0,r,0,0);
  /* where the writing is, so a bubble's label never sits on top of it */
  var o=fz.getBoundingClientRect(),g=document.createRange();words=[];
  all('.bubbling h2,.bubbling h3,.bubbling p,.bubbling .btn').forEach(function(el){g.selectNodeContents(el);[].forEach.call(el.matches('.btn')?[el.getBoundingClientRect()]:g.getClientRects(),function(r){words.push([r.left-o.left,r.top-o.top,r.right-o.left,r.bottom-o.top])})});
  var n=Math.round(W/15);B=[];for(var i=0;i<n;i++)B.push(born(Math.random()*H));draw(0)}
function labels(){return B.filter(function(b){return b.say}).length}
function born(y,fast){var r=2+Math.pow(Math.random(),2.4)*17;
  /* now and then a bigger, slower one that says "pop me" */
  if(!fast&&labels()<Math.max(2,Math.round(W/300))&&Math.random()<.14){r=27+Math.random()*7;
    /* the emptiest of a few spots, so the label shows for longer */
    var x=0,least=1e9;for(var i=0;i<6;i++){var c=r*1.8+Math.random()*(W-r*3.6),n=words.filter(function(q){return c+r*1.7>q[0]&&c-r*1.7<q[2]}).length;if(n<least){least=n;x=c}}
    return{x:x,y:y==null?H+r*2:y,r:r,v:38+Math.random()*16,p:Math.random()*6.3,once:false,say:true,ink:0}}
  return{x:Math.random()*W,y:y==null?H+r*2:y,r:r,v:26+r*4+Math.random()*24+(fast?300*Math.random():0),p:Math.random()*6.3,once:!!fast}}
/* one bubble says "pop me" and keeps up with the reader until they pop something */
function placeHint(){var top=-fz.getBoundingClientRect().top,low=top+innerHeight;return{top:top,low:low}}
function drawHint(dt){
  if(!hint||still)return;var s=placeHint(),small=innerWidth<=860;hint.p+=dt*1.3;hint.y-=40*dt;hint.r=small?34:42;
  /* no room between the words on a small screen, so it waits beside the cork button */
  if(small&&!hint.done){var c=$('cork').getBoundingClientRect(),f=fz.getBoundingClientRect();hint.y=c.top-f.top+c.height/2+Math.sin(hint.p*.8)*4;hint.x=(c.right-f.left+W)/2}
  else{
  if(hint.y<s.top-hint.r||hint.y>s.low+hint.r*2){if(hint.done){hint=false;return}hint.y=Math.min(s.low+hint.r,H+hint.r)}
  if(!small)hint.x=W*.515+Math.sin(hint.p)*14}
  fx.fillStyle='rgba(16,13,13,.82)';fx.strokeStyle='#dcbc78';fx.lineWidth=1.5;fx.beginPath();fx.arc(hint.x,hint.y,hint.r,0,6.3);fx.fill();fx.stroke();
  fx.strokeStyle='rgba(255,246,220,.9)';fx.beginPath();fx.arc(hint.x,hint.y,hint.r*.8,3.6,4.4);fx.stroke();fx.lineWidth=1;
  fx.fillStyle='#fff6dc';fx.font='italic '+(small?17:20)+'px Caslon,Georgia,serif';fx.textAlign='center';fx.textBaseline='middle';fx.fillText('pop me',hint.x,hint.y+1);
}
function draw(dt){
  fx.clearRect(0,0,W,H);fx.lineWidth=1;
  for(var i=B.length-1;i>=0;i--){var b=B[i];b.y-=b.v*dt;b.p+=dt*1.6;if(b.y<-40){if(b.once){B.splice(i,1);continue}B[i]=b=born()}
    var x=b.x+Math.sin(b.p)*b.r*.7,a=clamp(b.y/160,0,1)*.62;
    fx.strokeStyle='rgba(220,188,120,'+a+')';fx.beginPath();fx.arc(x,b.y,b.r,0,6.3);fx.stroke();
    if(b.r>5){fx.strokeStyle='rgba(255,246,220,'+a+')';fx.beginPath();fx.arc(x,b.y,b.r*(b.say?.82:.68),3.5,4.5);fx.stroke()}
    if(b.say&&!still){
      var over=words.some(function(q){return x+b.r>q[0]&&x-b.r<q[2]&&b.y+b.r*.45>q[1]&&b.y-b.r*.45<q[3]});
      b.ink=clamp(b.ink+(over?-dt:dt)*3,0,1);
      if(b.ink){fx.fillStyle='rgba(255,246,220,'+b.ink*clamp(b.y/160,0,1)*.9+')';fx.font='italic '+Math.round(b.r*.5)+'px Caslon,Georgia,serif';fx.textAlign='center';fx.textBaseline='middle';fx.fillText('pop me',x,b.y+1)}}}
  for(i=pops.length-1;i>=0;i--){var p=pops[i];p.t+=dt*2.4;if(p.t>1){pops.splice(i,1);continue}
    fx.strokeStyle='rgba(255,240,200,'+(1-p.t)+')';for(var k=0;k<10;k++){var g=k/10*6.283,r0=p.r*(1+p.t*1.4),r1=r0+p.r*.55*(1-p.t);fx.beginPath();fx.moveTo(p.x+Math.cos(g)*r0,p.y+Math.sin(g)*r0);fx.lineTo(p.x+Math.cos(g)*r1,p.y+Math.sin(g)*r1);fx.stroke()}}
  drawHint(dt);
}
function fizz(n){var dt=Math.min((n-(ft||n))/1000,.05);ft=n;if(surge>0){surge-=dt;for(var i=0;i<5;i++)B.push(born(null,true))}draw(dt);if(vis&&!still)fraf=requestAnimationFrame(fizz)}
function fizzOn(){cancelAnimationFrame(fraf);ft=0;if(vis&&!still)fraf=requestAnimationFrame(fizz)}
new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&hint===null)hint={x:0,y:1e9,r:42,p:0,done:false};fizzOn()}).observe(fz);
fz.addEventListener('pointerdown',function(e){
  if(still)return;var x=e.offsetX,y=e.offsetY,hit=false;
  if(hint&&Math.hypot(hint.x-x,hint.y-y)<hint.r+12){pops.push({x:hint.x,y:hint.y,r:hint.r+3,t:0});hint=false;return}
  B.forEach(function(b,i){if(Math.hypot(b.x-x,b.y-y)<b.r+34){pops.push({x:b.x+Math.sin(b.p)*b.r*.7,y:b.y,r:b.r+3,t:0});b.say=false;B[i]=born();hit=true}});
  /* they've got it, so let the sign float away */
  if(hit&&hint)hint.done=true;
  if(!hit)pops.push({x:x,y:y,r:9,t:0});
});
$('cork').addEventListener('click',function(){surge=1.6;lib.announce(still?'Motion is off, so the cork stays in.':'Pop. The bubbles are rushing up.')});

/* ---------- charcoal ---------- */
var cv=$('paper'),cx=cv.getContext('2d'),pen=null,kp={x:600,y:400},sketch=0;
function rub(a,b,p){
  var n=Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)/2.2);
  for(var i=0;i<n;i++){var x=lerp(a.x,b.x,i/n),y=lerp(a.y,b.y,i/n);
    for(var j=0;j<9;j++){var q=Math.random()*6.28,r=Math.pow(Math.random(),.7)*11*p;cx.fillStyle='rgba(24,20,22,'+(.08+Math.random()*.3)+')';cx.fillRect(x+Math.cos(q)*r,y+Math.sin(q)*r,1+Math.random()*2.4,1+Math.random()*2.4)}}
}
function pt(e){return{x:e.offsetX*cv.width/cv.clientWidth,y:e.offsetY*cv.height/cv.clientHeight}}
cv.addEventListener('pointerdown',function(e){cancelAnimationFrame(sketch);pen=pt(e);cv.setPointerCapture(e.pointerId);rub(pen,pen,1)});
cv.addEventListener('pointermove',function(e){if(!pen)return;var n=pt(e);rub(pen,n,e.pointerType==='pen'?.5+e.pressure:1);pen=n});
['pointerup','pointercancel'].forEach(function(t){cv.addEventListener(t,function(){pen=null})});
cv.addEventListener('keydown',function(e){var d={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];if(!d)return;e.preventDefault();cancelAnimationFrame(sketch);
  var n={x:clamp(kp.x+d[0],20,1180),y:clamp(kp.y+d[1],20,780)};rub(kp,n,1);kp=n});
$('wipe').addEventListener('click',function(){cancelAnimationFrame(sketch);cx.clearRect(0,0,1200,800)});
/* the page's own sketch: a bow tie */
function tie(){
  var out=[];
  function curve(P,w){for(var i=0;i<=44;i++){var t=i/44,u=1-t;out.push([u*u*u*P[0]+3*u*u*t*P[2]+3*u*t*t*P[4]+t*t*t*P[6],u*u*u*P[1]+3*u*u*t*P[3]+3*u*t*t*P[5]+t*t*t*P[7],i===0,w||1])}}
  [-1,1].forEach(function(s){var X=function(v){return 600+s*v};
    for(var k=0;k<2;k++){var o=k*4;
      curve([X(52),360+o,X(150),300,X(260),232,X(372),232+o]);curve([X(372),232+o,X(404),330,X(404),470,X(372),568-o]);curve([X(372),568-o,X(260),568,X(150),500,X(52),440-o])}
    curve([X(60),384,X(130),372,X(190),344,X(236),318],.6);curve([X(60),416,X(130),428,X(190),456,X(236),482],.6);curve([X(62),400,X(150),398,X(220),400,X(290),404],.45);
    for(var h=0;h<9;h++)curve([X(300+h*8),270+h*4,X(292+h*8),350,X(292+h*8),450,X(300+h*8),530-h*4],.42);
  });
  curve([548,352,580,338,620,338,652,352]);curve([652,352,664,384,664,416,652,448]);curve([652,448,620,462,580,462,548,448]);curve([548,448,536,416,536,384,548,352]);
  curve([574,356,584,390,584,410,574,444],.5);curve([626,356,616,390,616,410,626,444],.5);
  return out;
}
function drawTie(){var s=tie(),i=1;(function step(){for(var n=still?s.length:9;n--&&i<s.length;i++)if(!s[i][2])rub({x:s[i-1][0],y:s[i-1][1]},{x:s[i][0],y:s[i][1]},.8*s[i][3]);if(i<s.length)sketch=requestAnimationFrame(step)})()}

/* ---------- in-page links: a longer trip takes longer, and any scroll, tap or key takes back control ---------- */
var trip=0;
function halt(){if(trip){cancelAnimationFrame(trip);trip=0}}
['wheel','touchstart','mousedown','keydown'].forEach(function(k){addEventListener(k,function(e){if(e.isTrusted)halt()},{passive:true})});
all('a[href^="#"]:not(.skip)').forEach(function(a){a.addEventListener('click',function(e){
  var to=$(a.hash.slice(1));if(still||!to||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();halt();
  /* before moving, so the back button returns to where the trip started */
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  var from=scrollY,last=0,run=0,ms=0;
  function end(){return clamp(to.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(to).scrollMarginTop)||0),0,root.scrollHeight-innerHeight)}
  ms=Math.min(600+26*Math.sqrt(Math.abs(end()-from)),3600);
  trip=requestAnimationFrame(function go(n){
    run+=Math.min(n-(last||n),40);last=n;var p=still?1:Math.min(run/ms,1);
    scrollTo({top:from+(end()-from)*(.5-Math.cos(Math.PI*p)/2),behavior:'instant'});
    /* arriving through the address makes Tab carry on from here */
    if(p<1)trip=requestAnimationFrame(go);else{trip=0;location.replace(a.hash)}
  });
})});

/* ---------- cues ---------- */
function cue(el,fn,th){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();fn()}},{threshold:th}).observe(el)}
var lastW=0;
function layout(){map();G.y=scrollY;render();if(innerWidth!==lastW){lastW=innerWidth;measure();if(!playing)show(range.value/100);size();pack(true);var b=all('.tabs [aria-selected=true]')[0];mark.style.transform='translateY('+(b.offsetTop+b.offsetHeight/2)+'px)'}}
document.fonts.ready.then(function(){
  setStill(still);layout();if(!still){show(0);range.value=0}
  new ResizeObserver(layout).observe(document.body);addEventListener('resize',layout);
  cue($('machine'),play,.35);
  cue(ways[0],function(){if(!ways[0].hidden)act(0)},.4);
  cue(svgCups,clink,.6);cue(cv,drawTie,.4);
});
})();
