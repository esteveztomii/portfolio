/* Arreglo del audio en celulares. Cargar ANTES de musica.js / home.js.
   - iPhone: el botón de silencio apaga el Web Audio API. Reproducir un <audio> silencioso
     (y declarar audioSession = "playback") hace que iOS trate la página como reproductor de música.
   - Todos: el AudioContext se "despierta" en el mismo toque en el que se crea. */
(function () {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}

  var SILENCE = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==', keep = null;
  function unlockMedia() {
    if (keep) return;
    var a = new Audio(SILENCE); a.loop = true; a.setAttribute('playsinline', '');
    var p = a.play();
    if (p && p.then) p.then(function () { keep = a; off(); }, function () {});
    else { keep = a; off(); }
  }
  var evs = ['touchend', 'pointerup', 'click', 'keydown'];
  function off() { evs.forEach(function (e) { document.removeEventListener(e, unlockMedia, true); }); }
  evs.forEach(function (e) { document.addEventListener(e, unlockMedia, true); });

  var Native = window.AudioContext || window.webkitAudioContext;
  if (Native) {
    var Patched = function (opts) {
      var c = opts ? new Native(opts) : new Native();
      try { if (c.state !== 'running' && c.resume) { var r = c.resume(); if (r && r.catch) r.catch(function () {}); } } catch (e) {}
      return c;
    };
    Patched.prototype = Native.prototype;
    window.AudioContext = Patched; window.webkitAudioContext = Patched;
  }
})();
