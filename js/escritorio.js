/* Escritorio: el scroll avanza el "juego" del Game Boy; los botones también. */
(function(){
  var stage=document.querySelector('.stage');if(!stage)return;
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
  var sticky=$('.sticky',stage),desk=$('.desk',stage),kid=$('.kid',stage),hint=$('.hint',stage),slot=$('#slotcart'),vid=$('.pv video',stage);
  var panes={boot:$('.boot',stage),menu:$('.menu',stage),proj:$('.proj',stage)},carts=$$('.cart',stage),menuLis=$$('.menu li',stage);
  var P=[{t:'FILO NEWS',s:'FILO',go:'#filo',img:1},{t:'EDICIÓN DE VIDEO',s:'VIDEO',go:'#edicion-video',vid:'videos/reel1.mp4',poster:'images/posters/reel1.jpg'},{t:'ANIMACIÓN',s:'ANIM',go:'#animacion',vid:'videos/animacion.mp4',poster:'images/posters/animacion.jpg'},{t:'VAGARI',s:'VAGARI',go:'#vagari',vid:'videos/vagari_branding.mp4',poster:'images/posters/vagari_branding.jpg'}];
  var BOOT=.14,END=.04,W=(1-BOOT-END)/P.length,cur=-2,menuOn=false,mi=0,lastP=0,idle,jumpT;
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
  function range(){return Math.max(1,stage.offsetHeight-sticky.offsetHeight)}
  function top0(){return stage.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(sticky).top||0)}
  function prog(){return clamp((scrollY-top0())/range(),0,1)}
  function goP(p){scrollTo({top:top0()+p*range(),behavior:reduce?'auto':'smooth'})}
  function goState(i){goP(i<0?0:BOOT+W*(Math.min(i,P.length-1)+.5))}
  function stateOf(p){return p<BOOT?-1:Math.min(P.length-1,Math.floor((p-BOOT)/W))}
  function toEl(sel){var el=$(sel);if(el)el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}
  function showPane(n){Object.keys(panes).forEach(function(k){panes[k].classList.toggle('on',k===n)})}
  function pose(c){kid.classList.remove('walk','wave','play');if(c)kid.classList.add(c)}
  function restPose(){pose(cur<0?'wave':'play')}
  function setState(i){
    if(i===cur)return;var prev=cur;cur=i;
    carts.forEach(function(c,k){c.classList.toggle('on',k===i)});
    if(i<0){slot.textContent='';vid.pause();if(!menuOn)showPane('boot')}
    else{
      var d=P[i];slot.textContent=d.s;slot.classList.remove('ins');void slot.offsetWidth;slot.classList.add('ins');
      $('.pn',stage).textContent='0'+(i+1);$('.pt',stage).textContent=d.t;
      var pimg=$('.pimg',stage);pimg.style.display=d.img?'block':'none';vid.style.display=d.img?'none':'block';
      if(d.vid){vid.poster=d.poster;vid.src=d.vid;if(!reduce){var pl=vid.play();if(pl&&pl.catch)pl.catch(function(){})}}else vid.pause();
      if(!menuOn)showPane('proj');
    }
    if(prev!==-2&&!reduce){kid.classList.remove('jump');void kid.getBoundingClientRect();kid.classList.add('jump');clearTimeout(jumpT);jumpT=setTimeout(function(){kid.classList.remove('jump')},720)}
  }
  function setMenu(on){menuOn=on;menuLis.forEach(function(l,k){l.classList.toggle('sel',k===mi)});if(on)showPane('menu');else showPane(cur<0?'boot':'proj')}
  function moveMenu(d){mi=(mi+d+menuLis.length)%menuLis.length;setMenu(true)}
  function press(b){
    if(b==='start'){setMenu(!menuOn);return}
    if(menuOn){if(b==='up'||b==='left')moveMenu(-1);else if(b==='down'||b==='right')moveMenu(1);else if(b==='a'){var g=$('button',menuLis[mi]).dataset.go;setMenu(false);toEl(g)}else if(b==='b')setMenu(false);return}
    if(b==='up'||b==='left')goState(cur-1);else if(b==='down'||b==='right')goState(cur+1);
    else if(b==='a'){if(cur<0)goState(0);else toEl(P[cur].go)}else if(b==='b'){goState(-1)}
  }
  $$('[data-b]',stage).forEach(function(el){el.addEventListener('click',function(){press(el.dataset.b)})});
  $$('.menu button',stage).forEach(function(b,k){b.addEventListener('click',function(){mi=k;setMenu(false);toEl(b.dataset.go)})});
  carts.forEach(function(c,k){c.addEventListener('click',function(){setMenu(false);goState(k)})});
  addEventListener('keydown',function(e){
    var r=stage.getBoundingClientRect();if(r.bottom<innerHeight*.3||r.top>innerHeight*.7)return;
    var t=e.target.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='VIDEO')return;
    var m={ArrowLeft:'left',ArrowRight:'right',Enter:'a',Escape:'b'}[e.key];
    if(!m||(e.key==='Enter'&&/BUTTON|A/.test(t)))return;e.preventDefault();press(m);
  });
  // objetos arrastrables (solo mouse/lápiz; en táctil se deja scrollear)
  var z=10;
  desk.addEventListener('pointerdown',function(e){
    var o=e.target.closest('.obj');if(!o||e.pointerType==='touch'||e.button)return;
    var dr=desk.getBoundingClientRect(),or=o.getBoundingClientRect(),dx=e.clientX-or.left,dy=e.clientY-or.top;
    o.setPointerCapture(e.pointerId);o.classList.add('drag');o.style.zIndex=++z;
    function mv(ev){o.style.left=((ev.clientX-dx-dr.left)/dr.width*100)+'%';o.style.top=((ev.clientY-dy-dr.top)/dr.height*100)+'%'}
    function up(){o.classList.remove('drag');o.removeEventListener('pointermove',mv);o.removeEventListener('pointerup',up);o.removeEventListener('pointercancel',up)}
    o.addEventListener('pointermove',mv);o.addEventListener('pointerup',up);o.addEventListener('pointercancel',up);e.preventDefault();
  });
  // momento del día
  var tb=$$('.tod button'),saved=null;try{saved=localStorage.getItem('tod')}catch(x){}
  function setTod(t){root.dataset.tod=t;tb.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.tod===t)});try{localStorage.setItem('tod',t)}catch(x){}}
  tb.forEach(function(b){b.addEventListener('click',function(){setTod(b.dataset.tod)})});setTod(saved||'day');
  // scroll
  var q=0;
  function frame(){
    q=0;var p=prog(),d=p-lastP;lastP=p;
    kid.style.setProperty('--kx',(8+84*p).toFixed(2));
    if(Math.abs(d)>.0004){kid.classList.toggle('flip',d<0);pose('walk');clearTimeout(idle);idle=setTimeout(restPose,220);hint.classList.add('off')}
    setState(stateOf(p));
    var inView=stage.getBoundingClientRect().bottom>0&&stage.getBoundingClientRect().top<innerHeight;
    if(!inView&&!vid.paused)vid.pause();else if(inView&&vid.paused&&cur>=0&&P[cur].vid&&!reduce){var pl=vid.play();if(pl&&pl.catch)pl.catch(function(){})}
  }
  addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(frame)},{passive:true});
  addEventListener('resize',function(){if(!q)q=requestAnimationFrame(frame)});
  setMenu(false);frame();restPose();
})();
