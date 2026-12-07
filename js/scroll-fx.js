/* Interacciones de scroll con estética Win95 + cielo/pasto. Cargar después de extra.js */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  function safe(n, f) { try { f(); } catch (e) { if (window.console) console.warn('[scroll-fx:' + n + ']', e); } }

  /* ---- cielo: amanece arriba, atardece en el medio y es de noche al final ---- */
  var SKY = [[0, [255, 255, 255, 0]], [.55, [255, 140, 80, .5]], [1, [18, 14, 64, .88]]];
  var GRASS = [[0, [0, 0, 0, 0]], [.55, [80, 30, 0, .12]], [1, [0, 0, 30, .5]]];
  function mix(st, p) {
    for (var i = 1; i < st.length; i++) if (p <= st[i][0]) {
      var a = st[i - 1], b = st[i], t = (p - a[0]) / (b[0] - a[0]);
      return 'rgba(' + [0, 1, 2].map(function (k) { return Math.round(lerp(a[1][k], b[1][k], t)); }).join(',') + ',' + lerp(a[1][3], b[1][3], t).toFixed(3) + ')';
    }
    return 'rgba(0,0,0,0)';
  }
  var tint, tk, half = 0, pos = 0, runner, runDir = 1, runW = 40;

  safe('setup', function () {
    if (reduce) return;
    var sky = $('.sky');
    tint = document.createElement('div'); tint.className = 'sky-tint'; tint.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(tint, sky ? sky.nextSibling : document.body.firstChild);

    tk = $('.tk');
    if (tk) { tk.style.animation = 'none'; var meas = function () { half = tk.scrollWidth / 2; }; meas(); addEventListener('resize', meas); addEventListener('load', meas); }

    runner = document.createElement('div'); runner.className = 'runner'; runner.setAttribute('aria-hidden', 'true');
    runner.innerHTML = '<span class="say"></span><img src="images/gifs/mario.webp" alt="" width="40" height="54">';
    document.body.appendChild(runner);
    var talk = ['¡Yahoo!', '¡Wahoo!', "¡Let's-a go!", '¡Seguí bajando!'];
    runner.addEventListener('click', function () {
      $('.say', runner).textContent = talk[Math.floor(Math.random() * talk.length)];
      runner.classList.remove('jump'); void runner.offsetWidth; runner.classList.add('jump');
    });
    runner.addEventListener('animationend', function (e) { if (e.target.tagName === 'IMG') runner.classList.remove('jump'); });
    runW = runner.offsetWidth || 40;

    var lastY = scrollY, vel = 0;
    (function frame() {
      var y = scrollY, dy = y - lastY; lastY = y; vel = vel * .85 + dy * .15;
      var max = Math.max(1, document.documentElement.scrollHeight - innerHeight), p = clamp(y / max, 0, 1);
      var sk = mix(SKY, p);
      tint.style.background = 'linear-gradient(' + sk + ' 0,' + sk + ' 230px,' + mix(GRASS, p) + ' 230px)';
      tint.style.setProperty('--st', clamp((p - .6) / .3, 0, 1).toFixed(2));
      /* cartel de noticias: va más rápido al bajar y retrocede al subir */
      if (tk && half) { pos -= .8 + vel * .6; if (pos <= -half) pos += half; if (pos > 0) pos -= half; tk.style.transform = 'translateX(' + pos.toFixed(1) + 'px)'; }
      /* Mario avanza con el progreso del scroll y mira para donde vas */
      if (Math.abs(dy) > 1) { runDir = dy > 0 ? 1 : -1; runner.style.setProperty('--dir', runDir); }
      runner.style.transform = 'translateX(' + (p * (innerWidth - runW - 4)).toFixed(1) + 'px)';
      requestAnimationFrame(frame);
    })();
  });

  /* ---- las ventanas "aparecen" al llegar ---- */
  safe('pop', function () {
    if (reduce || !('IntersectionObserver' in window)) return;
    var els = $$('main > .win, main > .ticker, main > .contacto, .proy > .win');
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .06, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { el.classList.add('pop'); io.observe(el); });
  });

  /* ---- botones de la barra de título: minimizar / maximizar / cerrar (no te deja) ---- */
  safe('controls', function () {
    var dlg = document.createElement('div');
    dlg.className = 'w95-err'; dlg.hidden = true; dlg.setAttribute('role', 'alertdialog'); dlg.setAttribute('aria-label', 'Error');
    dlg.innerHTML = '<header>Error</header><div class="b"><span class="ico" aria-hidden="true">×</span><p></p></div><button type="button" class="btn btn-gris">Aceptar</button>';
    document.body.appendChild(dlg);
    var msg = $('p', dlg), ok = $('button', dlg);
    var close = function () { dlg.hidden = true; };
    ok.addEventListener('click', close);
    addEventListener('keydown', function (e) { if (!dlg.hidden && e.key === 'Escape') close(); });
    var JOKES = [
      function (t) { return 'No se puede cerrar «' + t + '». Tomás todavía la está usando.'; },
      function () { return 'Error 0xFUN: esta ventana es demasiado linda para cerrarse.'; },
      function () { return '¿Querés cerrar el portfolio? Mejor contratá a Tomás.'; }
    ];
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.win > header i b'); if (!b) return;
      var win = b.closest('.win'), idx = $$('b', b.parentNode).indexOf(b), title = ($('header span', win) || {}).textContent || 'esta ventana';
      if (idx === 0 && !win.classList.contains('hero')) { win.classList.toggle('min'); return; }
      if (idx === 1) {
        win.classList.remove('min'); win.classList.add('flash'); setTimeout(function () { win.classList.remove('flash'); }, 700);
        win.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); return;
      }
      win.classList.remove('shake'); void win.offsetWidth; win.classList.add('shake');
      msg.textContent = idx === 0 ? 'No se puede minimizar el Game Boy: se pone triste.' : JOKES[Math.floor(Math.random() * JOKES.length)](title);
      dlg.hidden = false; ok.focus();
    });
  });

  /* ---- confeti pixelado al llegar a "Contacto" ---- */
  safe('confetti', function () {
    var sec = $('#contacto'); if (!sec || reduce || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); burst(); } }, { threshold: .6 });
    io.observe(sec);
    function burst() {
      var c = document.createElement('canvas'); c.id = 'fxc'; c.setAttribute('aria-hidden', 'true');
      c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
      var g = c.getContext('2d'), cols = ['#ff6bff', '#16d93a', '#fff94a', '#ff5a1f', '#1a00d4', '#e8202a'], ps = [], n = 80, f = 0;
      for (var i = 0; i < n; i++) ps.push({ x: innerWidth / 2, y: innerHeight * .4, vx: (Math.random() - .5) * 14, vy: -4 - Math.random() * 9, s: 6 + Math.floor(Math.random() * 3) * 2, c: cols[i % cols.length] });
      (function step() {
        g.clearRect(0, 0, c.width, c.height);
        ps.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; g.fillStyle = p.c; g.fillRect(Math.round(p.x / 4) * 4, Math.round(p.y / 4) * 4, p.s, p.s); });
        if (++f < 120) requestAnimationFrame(step); else c.remove();
      })();
    }
  });
})();
