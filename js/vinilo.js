(function(){
var box=document.getElementById('v-stage');if(!box||!window.THREE)return;
var T=THREE,sec=document.getElementById('canciones'),btn=document.getElementById('v-play');
var D=[['Ribs','Lorde','ribs','#2b2b2e'],['Houdini','Dua Lipa','houdini','#8a5236'],['Psycho','Red Velvet','psycho','#14584a']];
var i=0,busy=false,audio=null,px=0,py=0,vis=true,raf=0;
var R;try{R=new T.WebGLRenderer({antialias:true,alpha:true});}catch(e){box.innerHTML='<img src="images/tapas/ribs.jpg" alt="Ribs" style="height:100%">';return;}
R.setPixelRatio(Math.min(devicePixelRatio,2));box.appendChild(R.domElement);
var S=new T.Scene(),C=new T.PerspectiveCamera(30,4/3,.1,50);C.position.z=9.4;
function canvas(n,draw){var c=document.createElement('canvas');c.width=c.height=n;var t=new T.CanvasTexture(c);draw(c.getContext('2d'),n,t);return t;}
function circle(g,x,r,c){g.fillStyle=c;g.beginPath();g.arc(x,x,r,0,7);g.fill();}
var art=D.map(function(d){var im=new Image();var o={im:im};
 function paint(flip){return canvas(640,function(g,n,t){im.addEventListener('load',function(){if(flip){g.translate(n,n);g.rotate(Math.PI);}g.drawImage(im,0,0,n,n);t.needsUpdate=true;});});}
 o.front=paint();o.back=paint(true);
 o.disc=canvas(1024,function(g,n,t){var h=n/2;function base(){circle(g,h,h,'#0c0c0e');for(var r=190;r<500;r+=4){g.strokeStyle=r%12?'#18181c':'#2a2a31';g.beginPath();g.arc(h,h,r,0,7);g.stroke();}}
  base();im.addEventListener('load',function(){g.save();g.beginPath();g.arc(h,h,175,0,7);g.clip();g.drawImage(im,h-175,h-175,350,350);g.restore();circle(g,h,13,'#d8d8d8');circle(g,h,9,'#050505');t.needsUpdate=true;});});
 im.src='images/tapas/'+d[2]+'.jpg';return o;});
var all=new T.Group();S.add(all);
function mat(o){return new T.MeshBasicMaterial(o);}
var edge=mat({color:0xd9d4c8}),front=mat({map:art[0].front}),back=mat({map:art[1].back});
var sleeve=new T.Mesh(new T.BoxGeometry(3,3,.14),[edge,edge,edge,edge,front,back]);all.add(sleeve);
var disc=new T.Group(),spin=new T.Group();all.add(disc);disc.add(spin);
var face=mat({map:art[0].disc,transparent:true});
[1,-1].forEach(function(z){var m=new T.Mesh(new T.CircleGeometry(1.44,96),face);m.position.z=z*.025;if(z<0)m.rotation.y=Math.PI;spin.add(m);});
spin.add(new T.Mesh(new T.TorusGeometry(1.43,.028,10,96),mat({color:0x1c1c21})));
var gloss=canvas(512,function(g){[-.6,2.5].forEach(function(a){for(var k=0;k<30;k++){g.strokeStyle='rgba(255,255,255,.012)';g.lineWidth=150;g.beginPath();g.arc(256,256,170,a+k*.008,a+.55-k*.008);g.stroke();}});});
var gm=new T.Mesh(new T.PlaneGeometry(2.88,2.88),mat({map:gloss,transparent:true,depthWrite:false}));gm.position.z=.03;disc.add(gm);
var sh=new T.Mesh(new T.PlaneGeometry(6,1.3),mat({transparent:true,depthWrite:false,map:canvas(256,function(g){var r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,256,256);})}));sh.position.set(0,-2.1,-.3);S.add(sh);
function pose(out){sleeve.position.set(-.65*out,0,0);disc.position.set(1.15*out,0,-.001-(1-out)*.02);disc.visible=out>.001;}
pose(1);
function stop(){if(audio){audio.pause();audio=null;}btn.textContent='Escuchar';btn.setAttribute('aria-pressed','false');}
btn.onclick=function(){if(audio)return stop();var t=(window.GB_AUDIO||[]).filter(function(a){return a.n===D[i][0];})[0];if(!t)return;audio=new Audio(t.src);audio.onended=stop;audio.play().catch(stop);btn.textContent='Pausar';btn.setAttribute('aria-pressed','true');};
var move=null;
function go(dir){if(busy)return;var n=(i+dir+3)%3;stop();back.map=art[n].back;
 function done(){i=n;front.map=art[i].front;face.map=art[i].disc;all.rotation.x=0;all.position.y=0;pose(1);busy=false;move=null;}
 sec.style.background=D[n][3];document.getElementById('v-name').textContent=D[n][0]+', '+D[n][1];
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return done();
 busy=true;move={t:performance.now(),dir:dir,n:n,done:done};}
function sm(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
function frame(now){raf=0;if(!vis||document.hidden)return;
 if(move){var p=Math.max(0,(now-move.t)/1280);
  if(p>=1)move.done();else{var a=sm(p/.32),f=sm((p-.32)/.36),b=sm((p-.68)/.32);pose(p<.68?1-a:b);all.rotation.x=move.dir*Math.PI*f;all.position.y=Math.sin(f*Math.PI)*.25;if(f>.5)face.map=art[move.n].disc;}}
 var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!still)spin.rotation.z-=.012;
 S.rotation.y+=((still?0:px*.22)-S.rotation.y)*.08;S.rotation.x+=((still?0:py*.14-.08)-S.rotation.x)*.08;
 R.render(S,C);raf=requestAnimationFrame(frame);}
function start(){if(!raf)raf=requestAnimationFrame(frame);}
new ResizeObserver(function(){R.setSize(box.clientWidth,box.clientWidth*.75);}).observe(box);
new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis)start();}).observe(box);
document.addEventListener('visibilitychange',start);
var last=0,sx=null;
box.addEventListener('wheel',function(e){if(e.ctrlKey)return;e.preventDefault();var t=performance.now(),fresh=t-last>190;last=t;if(fresh&&e.deltaY)go(e.deltaY>0?1:-1);},{passive:false});
box.addEventListener('pointerdown',function(e){sx=e.clientX;});
box.addEventListener('pointerup',function(e){if(sx===null)return;var d=e.clientX-sx;sx=null;go(d>30?-1:1);});
box.addEventListener('pointercancel',function(){sx=null;});
box.addEventListener('pointermove',function(e){var r=box.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;});
box.addEventListener('pointerleave',function(){px=py=0;});
box.addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();go(d);}});
})();
