/* Neocities FX: pantalla de entrada, parallax, barra con Ness, mascota, reloj, brillitos. */
(function(){
  var root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // ---- pantalla de entrada (una vez por sesión; con #hash salta directo) ----
  var sp=document.getElementById('splash'),seen=false;
  try{seen=sessionStorage.getItem('entre')==='1'}catch(e){}
  function cerrar(){
    if(!sp||sp.dataset.k)return;sp.dataset.k=1;
    try{sessionStorage.setItem('entre','1')}catch(e){}
    sp.classList.add('go');root.classList.remove('splash-on');
    setTimeout(function(){sp.hidden=true},reduce?0:950);
  }
  if(sp&&!seen&&!location.hash){
    sp.hidden=false;root.classList.add('splash-on');
    var b=document.getElementById('enter');b.addEventListener('click',cerrar);setTimeout(function(){b.focus({preventScroll:true})},60);
    addEventListener('keydown',function(e){if(e.key==='Escape')cerrar()});
  }
  // ---- estrellitas parallax ----
  var st=document.createElement('div');st.className='fx-stars';st.setAttribute('aria-hidden','true');
  for(var i=0;i<14;i++){var s=document.createElement('i');s.textContent=i%3?'✦':'★';
    s.style.cssText='--x:'+(Math.random()*96)+'%;--y:'+(8+Math.random()*88)+'%;--v:'+(.05+Math.random()*.35).toFixed(2)+';--d:'+(-Math.random()*3).toFixed(1)+'s';st.appendChild(s)}
  document.body.insertBefore(st,document.body.firstChild);
  // ---- barra de progreso con Ness (en el banner) ----
  var bar=document.createElement('div');bar.className='prog idle';bar.setAttribute('aria-hidden','true');
  bar.innerHTML='<b></b><img src="images/ness.png" alt="" width="28" height="46">';
  var bn=document.querySelector('.banner');if(bn)bn.appendChild(bar);
  // ---- reloj ----
  var rl=document.getElementById('reloj');
  if(rl){var t0=function(){rl.textContent=new Date().toLocaleTimeString('es-AR',{hour12:false})};t0();setInterval(t0,1000)}
  // ---- mascota: cambia el mensaje según la sección visible ----
  var m=document.getElementById('mascota'),bub=document.getElementById('bub');
  var msgs={inicio:'¡Hola! Soy Ness',"sobre-mi":'Este soy yo, más o menos',educacion:'Mis herramientas favoritas',proyectos:'¡Mirá estos proyectos!',contacto:'¡Escribime!'};
  function hop(){if(!m)return;m.classList.remove('hop');void m.offsetWidth;m.classList.add('hop')}
  if(m)m.addEventListener('click',hop);
  if('IntersectionObserver' in window&&bub){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting&&msgs[e.target.id]&&bub.textContent!==msgs[e.target.id]){bub.textContent=msgs[e.target.id];if(!reduce)hop()}})},{rootMargin:'-40% 0px -55% 0px'});
    Object.keys(msgs).forEach(function(k){var el=document.getElementById(k);if(el)io.observe(el)});
  }
  // ---- "páginas": el marco, las pestañas y el subtítulo cambian según el tramo visible ----
  var tn={inicio:'Landing Page',graphics:'Graphics',colecciones:'Colecciones',blog:'Blogpage',contacto:'Contacto'},toast=document.createElement('div'),cur=null,tt;
  toast.id='pgtoast';toast.setAttribute('aria-hidden','true');document.body.appendChild(toast);
  var pgio;
  if('IntersectionObserver' in window){
    pgio=new IntersectionObserver(function(es){es.forEach(function(e){
      var k=e.target.dataset.pg;if(!e.isIntersecting||k===cur)return;
      var prev=cur;cur=k;root.dataset.pg=k;
      if(prev&&!splashOpen()){toast.textContent='▶ '+tn[k];toast.classList.remove('show');void toast.offsetWidth;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},1700)}
    })},{rootMargin:'-45% 0px -50% 0px'});
    document.querySelectorAll('.pg').forEach(function(el){pgio.observe(el)});
  }
  function splashOpen(){return root.classList.contains('splash-on')}
  if(reduce)return;
  // ---- scroll ----
  var last=scrollY,tm,tick=document.querySelector('.ticker'),q=0;
  function f(){
    var max=Math.max(1,root.scrollHeight-innerHeight),y=scrollY,v=y-last;last=y;
    root.style.setProperty('--sy',y);bar.style.setProperty('--p',Math.min(1,y/max).toFixed(4));
    bar.classList.remove('idle');clearTimeout(tm);tm=setTimeout(function(){bar.classList.add('idle')},160);
    if(tick)tick.style.setProperty('--tkv',(1+Math.min(3,Math.abs(v)/12)).toFixed(2));
  }
  addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(function(){q=0;f()})},{passive:true});f();
  // ---- brillitos del mouse ----
  if(matchMedia('(pointer:fine)').matches){
    var l=0,ch=['✦','★','·','✧'];
    addEventListener('pointermove',function(e){var n=performance.now();if(n-l<60)return;l=n;
      var s=document.createElement('i');s.className='sp';s.textContent=ch[Math.random()*4|0];
      s.style.cssText='left:'+e.clientX+'px;top:'+e.clientY+'px;--dx:'+((Math.random()-.5)*34|0)+'px;--dy:'+(10+Math.random()*24|0)+'px';
      document.body.appendChild(s);setTimeout(function(){s.remove()},820)},{passive:true});
  }
})();
