/* Efectos de scroll: estrellas parallax, barra con Ness, reloj, ticker y brillitos. */
(function(){
  var root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var st=document.createElement('div');st.className='fx-stars';st.setAttribute('aria-hidden','true');
  for(var i=0;i<14;i++){var s=document.createElement('i');s.textContent=i%3?'✦':'★';
    s.style.cssText='--x:'+(Math.random()*96)+'%;--y:'+(8+Math.random()*88)+'%;--v:'+(.05+Math.random()*.35).toFixed(2)+';--d:'+(-Math.random()*3).toFixed(1)+'s';st.appendChild(s)}
  document.body.insertBefore(st,document.body.firstChild);
  var bar=document.createElement('div');bar.className='prog idle';bar.setAttribute('aria-hidden','true');
  bar.innerHTML='<b></b><img src="images/ness.png" alt="" width="26" height="43">';
  var hd=document.querySelector('.site');if(hd)hd.appendChild(bar);
  var rl=document.getElementById('reloj');
  if(rl){var t0=function(){rl.textContent=new Date().toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false})};t0();setInterval(t0,15000)}
  var n=document.querySelector('.ness');
  if(n)n.addEventListener('click',function(){n.classList.remove('hop');void n.offsetWidth;n.classList.add('hop')});
  if(reduce)return;
  var last=scrollY,tm,tick=document.querySelector('.ticker'),q=0;
  function f(){
    var max=Math.max(1,root.scrollHeight-innerHeight),y=scrollY,v=y-last;last=y;
    root.style.setProperty('--sy',y);bar.style.setProperty('--p',Math.min(1,y/max).toFixed(4));
    bar.classList.remove('idle');clearTimeout(tm);tm=setTimeout(function(){bar.classList.add('idle')},160);
    if(tick)tick.style.setProperty('--tkv',(1+Math.min(3,Math.abs(v)/12)).toFixed(2));
  }
  addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(function(){q=0;f()})},{passive:true});f();
  if(matchMedia('(pointer:fine)').matches){
    var l=0,ch=['✦','★','·','✧'];
    addEventListener('pointermove',function(e){var t=performance.now();if(t-l<60)return;l=t;
      var s=document.createElement('i');s.className='sp';s.textContent=ch[Math.random()*4|0];
      s.style.cssText='left:'+e.clientX+'px;top:'+e.clientY+'px;--dx:'+((Math.random()-.5)*34|0)+'px;--dy:'+(10+Math.random()*24|0)+'px';
      document.body.appendChild(s);setTimeout(function(){s.remove()},820)},{passive:true});
  }
})();
