/* =========================================================
   Italian Street · «Dal forno»
   Carrusel de fotos y vídeos de platos (datos en js/platos.js),
   visor a pantalla completa y enlace al plato en la carta.
   Usa MENU (js/menu.js) y de js/main.js: esc, euro, alText,
   dishKey, selectTab, clearFilters, reduceMotion.
   ========================================================= */
(function () {
  var section = document.getElementById('platos');
  var track = document.getElementById('dfTrack');
  if (!section || !track || typeof PLATOS === 'undefined') return;

  // Une cada foto con su plato de la carta (precio, descripción, alérgenos)
  var items = PLATOS.map(function (p) {
    var cat = MENU.find(function (c) { return c.id === p.seccion; });
    if (!cat) return null;
    var all = (cat.featured ? [cat.featured] : []).concat(cat.items);
    var dish = all.find(function (d) { return d.name === p.plato; });
    if (!dish) { console.warn('Dal forno: no encuentro «' + p.plato + '» en ' + p.seccion); return null; }
    return { p: p, dish: dish, cat: cat, key: dishKey(cat.id, dish.name) };
  }).filter(Boolean);
  var hint = document.getElementById('photoHint'); if (hint && items.length) hint.hidden = false;
  // En el carrusel solo los destacados; el visor recorre todas las fotos
  var destacados = items.filter(function (it) { return it.p.destacado; });
  if (!items.length) return;
  section.hidden = !destacados.length;

  var precio = function (d) { return d.price != null ? euro(d.price) : d.prices.map(function (x) { return x[0] + ' ' + euro(x[1]); }).join(' · '); };
  var precioCorto = function (d) { return d.price != null ? euro(d.price) : 'desde ' + euro(Math.min.apply(null, d.prices.map(function (x) { return x[1]; }))); };
  var frase = function (it) {
    if (it.p.frase) return it.p.frase;
    var d = it.dish.desc.replace(/^Base (de [^,]+|blanca)(, )?/i, '');
    d = d.charAt(0).toUpperCase() + d.slice(1);
    return d.length > 70 ? d.slice(0, d.lastIndexOf(' ', 68)) + '…' : d;
  };
  function mediaHTML(p, inLb) {
    if (p.video) {
      return '<video src="' + p.video + '"' + (p.poster ? ' poster="' + p.poster + '"' : '') +
        ' muted loop playsinline preload="' + (inLb ? 'auto' : 'none') + '"' + (inLb ? ' autoplay' : '') + '></video>';
    }
    return '<img src="' + p.foto + '" alt="' + esc(p.plato) + '" loading="' + (inLb ? 'eager' : 'lazy') + '" decoding="async">';
  }

  // ---------- Carrusel ----------
  track.innerHTML = destacados.map(function (it) {
    var i = items.indexOf(it);
    return '<li class="dfc"><button type="button" class="dfc__btn" data-i="' + i + '" aria-label="' + esc(it.dish.name) + ', ' + precio(it.dish) + '. Ver de cerca">' +
      '<span class="dfc__media">' + mediaHTML(it.p, false) + (it.p.video ? '<span class="dfc__badge" aria-hidden="true">▶</span>' : '') + '<span class="dfc__open" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v2H7.4l3.3 3.3-1.4 1.4L6 7.4V10H4zm10 0h6v6h-2V7.4l-3.3 3.3-1.4-1.4L16.6 6H14zM4 14h2v2.6l3.3-3.3 1.4 1.4L7.4 18H10v2H4zm14 0h2v6h-6v-2h2.6l-3.3-3.3 1.4-1.4 3.3 3.3z"/></svg><b>Ver</b></span></span>' +
      '<span class="dfc__cap"><span class="dfc__row"><b class="dfc__name">' + esc(it.dish.name) + '</b><span class="dfc__price">' + precioCorto(it.dish) + '</span></span>' +
      '<span class="dfc__txt">' + esc(frase(it)) + '</span></span></button></li>';
  }).join('');
  var cards = [].slice.call(track.querySelectorAll('.dfc'));
  if (!cards.length) cards = [document.createElement('li')];
  var dots = document.getElementById('dfDots');
  dots.innerHTML = cards.map(function () { return '<span></span>'; }).join('');

  // Los vídeos solo se reproducen mientras se ven
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !reduceMotion) { v.preload = 'auto'; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: .6 });
    track.querySelectorAll('video').forEach(function (v) { vio.observe(v); });
  }

  // Puntos y flechas
  function current() {
    var r = track.getBoundingClientRect(), best = 0, bd = 1e9;
    cards.forEach(function (c, i) { var d = Math.abs(c.getBoundingClientRect().left - r.left - 16); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  function paint() {
    var i = current();
    [].forEach.call(dots.children, function (d, k) { d.classList.toggle('is-on', k === i); });
    var max = track.scrollWidth - track.clientWidth;
    document.getElementById('dfPrev').disabled = track.scrollLeft < 8;
    document.getElementById('dfNext').disabled = track.scrollLeft > max - 8;
  }
  function go(dir) {
    var step = cards[0].getBoundingClientRect().width / (window.__Z || 1) + 16;
    track.scrollBy({ left: dir * step, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  document.getElementById('dfPrev').addEventListener('click', function () { go(-1); });
  document.getElementById('dfNext').addEventListener('click', function () { go(1); });
  var tick = false;
  track.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; paint(); }); } }, { passive: true });
  window.addEventListener('resize', paint);
  paint();

  // ---------- Visor a pantalla completa ----------
  var lb = document.getElementById('lb');
  var idx = 0, opener = null;
  function fill(i) {
    idx = (i + items.length) % items.length;
    var it = items[idx];
    document.getElementById('lbMedia').innerHTML = mediaHTML(it.p, true);
    document.getElementById('lbCat').textContent = it.cat.tab;
    document.getElementById('lbName').textContent = it.dish.name;
    document.getElementById('lbPrice').textContent = precio(it.dish);
    document.getElementById('lbDesc').textContent = it.dish.desc;
    document.getElementById('lbAl').textContent = it.dish.al ? 'Alérgenos: ' + alText(it.dish.al) : '';
    var many = items.length > 1;
    document.getElementById('lbPrev').hidden = !many;
    document.getElementById('lbNext').hidden = !many;
  }
  function open(i, from) {
    opener = from || null;
    fill(i);
    if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
    document.documentElement.classList.add('reserve-open');
  }
  function close() { lb.close ? lb.close() : lb.removeAttribute('open'); }
  lb.addEventListener('close', function () {
    document.getElementById('lbMedia').innerHTML = '';
    document.documentElement.classList.remove('reserve-open');
    if (opener) opener.focus();
  });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('[data-close]')) close(); });
  document.getElementById('lbPrev').addEventListener('click', function () { fill(idx - 1); });
  document.getElementById('lbNext').addEventListener('click', function () { fill(idx + 1); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') fill(idx - 1);
    if (e.key === 'ArrowRight') fill(idx + 1);
  });
  // Deslizar a los lados en el visor
  var x0 = null;
  lb.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
  lb.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50 && items.length > 1) fill(idx + (dx < 0 ? 1 : -1));
  });

  track.addEventListener('click', function (e) {
    var b = e.target.closest('.dfc__btn'); if (b) open(+b.dataset.i, b);
  });
  // Icono de cámara en la carta
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.dish__cam, .dish__thumb'); if (!b) return;
    var i = items.findIndex(function (it) { return it.key === b.dataset.foto; });
    if (i > -1) open(i, b);
  });

  // «Ver en la carta»: abre su sección, baja hasta el plato y lo resalta
  document.getElementById('lbGo').addEventListener('click', function () {
    var it = items[idx];
    close();
    if (menuState.query || menuState.veg || menuState.exclude.size) clearFilters();
    selectTab(it.cat.id, false);
    setTimeout(function () {
      var el = document.querySelector('[data-dish="' + it.key + '"]');
      if (!el) return;
      var top = el.getBoundingClientRect().top / (window.__Z || 1) + window.scrollY - window.innerHeight / (window.__Z || 1) * .35;
      window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
      el.classList.remove('is-highlight'); void el.offsetWidth; el.classList.add('is-highlight');
    }, 60);
  });
})();
