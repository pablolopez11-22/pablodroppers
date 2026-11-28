/* =========================================================
   Italian Street · portada en 3D
   El rótulo es un medallón con grosor que flota y gira despacio.
   Se inclina con el ratón (ordenador) o arrastrando el dedo
   (móvil). Por delante suben chispas del horno.
   ========================================================= */
(function () {
  var hero = document.querySelector('.hero');
  var sign = document.getElementById('sign3d');
  var scene = document.getElementById('scene') || sign;
  var moto = document.getElementById('moto');
  var layers = [].slice.call(document.querySelectorAll('.scene__layer'));
  var disc = document.getElementById('disc');
  if (!hero || !sign || !disc) return;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Canto del medallón: capas apiladas que dan grosor al girar
  var LAYERS = 18;
  var back = disc.querySelector('.sign3d__back');
  for (var i = 0; i < LAYERS; i++) {
    var e = document.createElement('div');
    e.className = 'sign3d__edge';
    var f = i / (LAYERS - 1) - 0.5;                       // -0.5 … 0.5
    e.style.setProperty('--z', 'calc(var(--t) * ' + f.toFixed(3) + ')');
    disc.insertBefore(e, back);
  }

  // Inclinación del usuario (ratón o dedo), suavizada
  var target = { x: 0, y: 0 }, user = { x: 0, y: 0 }, dragging = false;
  function aim(clientX, clientY) {
    var r = scene.getBoundingClientRect();
    target.x = Math.max(-1, Math.min(1, (clientX - (r.left + r.width / 2)) / (r.width / 2)));
    target.y = Math.max(-1, Math.min(1, (clientY - (r.top + r.height / 2)) / (r.height / 2)));
  }
  if (window.matchMedia('(hover: hover)').matches) {
    hero.addEventListener('mousemove', function (e) { aim(e.clientX, e.clientY); });
    hero.addEventListener('mouseleave', function () { target.x = target.y = 0; });
  }
  scene.addEventListener('pointerdown', function (e) { dragging = true; aim(e.clientX, e.clientY); });
  window.addEventListener('pointermove', function (e) { if (dragging) aim(e.clientX, e.clientY); });
  window.addEventListener('pointerup', function () { dragging = false; target.x = target.y = 0; });
  window.addEventListener('pointercancel', function () { dragging = false; target.x = target.y = 0; });

  // ---------- Chispas del horno ----------
  var canvas = document.getElementById('embers');
  var ctx = canvas && canvas.getContext('2d');
  var sparks = [], W = 0, H = 0, dpr = 1;
  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(70, Math.max(28, W / 22)));
    sparks = [];
    for (var k = 0; k < n; k++) sparks.push(spawn(true));
  }
  function spawn(anywhere) {
    return {
      x: W * (0.15 + Math.random() * 0.7),
      y: anywhere ? Math.random() * H : H + 10,
      r: 0.6 + Math.random() * 1.8,
      vy: 0.25 + Math.random() * 0.8,
      drift: Math.random() * Math.PI * 2,
      life: 0.5 + Math.random() * 0.5
    };
  }
  function drawSparks(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (var k = 0; k < sparks.length; k++) {
      var p = sparks[k];
      p.y -= p.vy;
      p.x += Math.sin(t / 900 + p.drift) * 0.35;
      var a = Math.max(0, Math.min(1, p.y / H)) * p.life * (0.6 + 0.4 * Math.sin(t / 120 + p.drift * 3));
      if (p.y < -10) { sparks[k] = spawn(false); continue; }
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, 'rgba(255,214,140,' + a + ')');
      g.addColorStop(0.4, 'rgba(255,140,40,' + a * 0.5 + ')');
      g.addColorStop(1, 'rgba(255,100,20,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // ---------- Animación ----------
  var visible = true, start = performance.now();
  function frame(now) {
    if (visible) {
      var t = now - start;
      user.x += (target.x - user.x) * 0.08;
      user.y += (target.y - user.y) * 0.08;
      var swayY = calm ? 0 : Math.sin(t / 2600) * 16;        // giro automático lento
      var swayX = calm ? 0 : Math.sin(t / 3700) * 4;
      var ry = swayY + user.x * 22;
      var rx = 6 + swayX - user.y * 16;
      var fy = calm ? 0 : Math.sin(t / 1900) * (sign.clientWidth * 0.012);  // flota
      disc.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      disc.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      disc.style.setProperty('--fy', fy.toFixed(1) + 'px');
      disc.style.setProperty('--shine', (50 - ry * 2.6).toFixed(1) + '%');
      // Profundidad: cada capa se desplaza según su distancia (parallax)
      var w = scene.clientWidth || 400;
      var autoX = calm ? 0 : Math.sin(t / 3100) * 0.25, autoY = calm ? 0 : Math.cos(t / 3900) * 0.2;
      layers.forEach(function (l) {
        var dpt = +l.dataset.depth || 0;
        l.style.setProperty('--px', ((user.x + autoX) * dpt * w * 0.03).toFixed(1) + 'px');
        l.style.setProperty('--py', ((user.y + autoY) * dpt * w * 0.015).toFixed(1) + 'px');
      });
      if (ctx && !calm) { drawSparks(t); drawBursts(); }
    }
    requestAnimationFrame(frame);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(hero);
  }
  // ---------- Secuencia de entrada (después de la animación de la fachada) ----------
  var started = false;
  function at(ms, fn) { setTimeout(fn, ms); }
  function show() {
    if (started) return; started = true;
    if (calm) { hero.classList.add('is-show', 'is-ride', 'is-lit'); return; }
    hero.classList.add('is-show');                       // el rótulo se enciende
    at(380, function () { burst(0.62, 0.45, 70); });     // chispas al encenderse
    at(500, function () { hero.classList.add('is-ride'); });  // entra la Vespa
    at(1200, function () { hero.classList.add('is-brake'); }); // frenazo y polvo
    at(1650, function () { hero.classList.add('is-idle'); });  // ralentí y humo
    at(2050, function () { hero.classList.add('is-lit'); });   // faro
  }
  var root = document.documentElement;
  if (root.classList.contains('intro-lock')) {
    var mo = new MutationObserver(function () {
      if (!root.classList.contains('intro-lock')) { mo.disconnect(); setTimeout(show, 250); }
    });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  } else requestAnimationFrame(function () { setTimeout(show, 120); });

  // Chispas doradas que salen del rótulo al encenderse
  var bursts = [];
  function burst(fx, fy, n) {
    if (!ctx) return;
    var r = sign.getBoundingClientRect(), h = hero.getBoundingClientRect(), z = window.__Z || 1;
    var cx = (r.left - h.left + r.width / 2) / z, cy = (r.top - h.top + r.height / 2) / z;
    for (var k = 0; k < n; k++) {
      var a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 6;
      bursts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 1, r: 1 + Math.random() * 2.2 });
    }
  }
  function drawBursts() {
    if (!bursts.length) return;
    ctx.globalCompositeOperation = 'lighter';
    bursts = bursts.filter(function (p) { return p.life > 0; });
    bursts.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += .12; p.vx *= .985; p.life -= .014;
      ctx.fillStyle = 'rgba(255,214,140,' + Math.max(0, p.life) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
})();
