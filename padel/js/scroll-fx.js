/* =========================================================
   Animaciones al hacer scroll
   - Los títulos entran palabra a palabra desde abajo.
   - Textos, tarjetas y fotos aparecen escalonados al llegar a ellos.
   - Cinta de texto que se mueve más rápido cuanto más rápido haces scroll.
   - Foto de portada con paralaje, números gigantes de sección y
     bloque de contacto que se abre al llegar.
   Si el dispositivo pide "reducir movimiento", todo se muestra quieto.
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Partir títulos en palabras ---------- */
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span");
            w.className = "w";
            var wi = document.createElement("span");
            wi.className = "wi";
            wi.style.setProperty("--i", i++);
            wi.textContent = part;
            w.appendChild(wi);
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    })(el);
    el.classList.add("is-split");
  }

  document.querySelectorAll("h1, main h2").forEach(function (h) {
    splitWords(h);
    h.setAttribute("data-reveal", "words");
  });

  /* ---------- 2. Marcar lo que aparece al hacer scroll ---------- */
  function mark(selector, type) {
    document.querySelectorAll(selector).forEach(function (el) {
      if (!el.hasAttribute("data-reveal")) el.setAttribute("data-reveal", type);
    });
  }
  // grupos escalonados: cada hijo entra un poco después que el anterior
  function stagger(selector, type, step) {
    document.querySelectorAll(selector).forEach(function (el) {
      var siblings = Array.prototype.filter.call(el.parentNode.children, function (s) {
        return s.matches(selector);
      });
      el.style.setProperty("--d", siblings.indexOf(el) * (step || 90) + "ms");
      el.setAttribute("data-reveal", type);
    });
  }

  mark(".kicker", "line");
  mark(".hero-lead, .section-intro, .lead, .about-text > p, .note, .insta p, .where address, .contact .btn-outline-dark", "up");
  mark(".hero-actions, .hero-trust", "up");
  stagger(".facts-row p", "up", 110);
  stagger(".benefits li", "up", 110);
  stagger(".class-item", "tilt", 110);
  stagger(".steps li", "up", 150);
  stagger(".faq details", "left", 70);
  stagger(".checklist li", "left", 90);
  stagger(".prices tbody tr", "left", 80);
  stagger(".hours div", "left", 80);
  stagger(".contact-list li", "up", 80);
  stagger(".gallery figure", "mask", 120);
  stagger(".quotes blockquote", "up", 120);
  mark(".about-photo", "mask");
  mark(".map", "mask");
  mark(".racket-stage", "zoom");
  mark(".trial", "zoom");
  mark(".form", "right");
  mark(".insta .btn, .about-ig", "pop");
  mark(".drills, .drill-info, .court-legend", "up");
  mark(".court-stage", "zoom");
  mark(".scroll-cue", "up");

  // retrasos de la portada (entra al cargar, no al hacer scroll)
  var heroH1 = document.querySelector(".hero h1");
  var heroLead = document.querySelector(".hero-lead");
  var heroActions = document.querySelector(".hero-actions");
  var heroTrust = document.querySelector(".hero-trust");
  if (heroLead) heroLead.style.setProperty("--d", "450ms");
  if (heroActions) heroActions.style.setProperty("--d", "600ms");
  if (heroTrust) heroTrust.style.setProperty("--d", "750ms");
  var cue = document.querySelector(".scroll-cue");
  if (cue) cue.style.setProperty("--d", "950ms");

  root.classList.add("fx");

  var revealEls = document.querySelectorAll("[data-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    revealEls.forEach(function (el) {
      if (el.closest(".hero")) return; // la portada entra sola
      io.observe(el);
    });
    // portada: en cuanto carga
    requestAnimationFrame(function () {
      setTimeout(function () {
        document.querySelectorAll(".hero [data-reveal]").forEach(function (el) { el.classList.add("is-in"); });
        document.querySelector(".hero").classList.add("is-in");
      }, 120);
    });
  }

  /* ---------- 3. Índice lateral de secciones ---------- */
  var snaps = Array.prototype.slice.call(document.querySelectorAll(".snap[data-label][id]"));
  if (snaps.length) {
    var dots = document.createElement("nav");
    dots.className = "dots";
    dots.setAttribute("aria-label", "Secciones");
    var links = snaps.map(function (sec, i) {
      var a = document.createElement("a");
      a.href = "#" + sec.id;
      a.innerHTML = '<span class="dot-label"></span><span class="dot-line" aria-hidden="true"></span>';
      a.querySelector(".dot-label").textContent = (i < 10 ? "0" : "") + i + "  " + sec.getAttribute("data-label");
      dots.appendChild(a);
      return a;
    });
    document.body.appendChild(dots);
    if ("IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var i = snaps.indexOf(e.target);
          links.forEach(function (l, j) {
            l.classList.toggle("is-active", j === i);
            if (j === i) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      snaps.forEach(function (sec) { spy.observe(sec); });
    }
  }

  /* ---------- 4. Scroll sección a sección con ratón o trackpad ----------
     Cada gesto de la rueda lleva a la sección siguiente o a la anterior.
     Si una sección es más alta que la pantalla, primero se recorre entera.
     (En móviles lo hace el propio navegador con scroll-snap, ver CSS.) */
  var header = document.querySelector(".site-header");
  if (snaps.length && window.matchMedia("(pointer: fine)").matches) {
    var locked = false, acc = 0, lastWheel = 0, settle = false;
    var headerH = function () { return header ? header.offsetHeight : 0; };
    var currentIndex = function () {
      var hh = headerH() + 2;
      for (var i = 0; i < snaps.length; i++) {
        var r = snaps[i].getBoundingClientRect();
        if (r.top <= hh && r.bottom > hh) return i;
      }
      return window.scrollY < 10 ? 0 : snaps.length; // más allá del último: pie de página
    };
    var goTo = function (i) {
      var top;
      if (i < 0) return;
      if (i >= snaps.length) top = root.scrollHeight;
      else top = snaps[i].getBoundingClientRect().top + window.scrollY - headerH();
      locked = true; settle = true;
      window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
      setTimeout(function () { locked = false; }, reduce ? 120 : 850);
    };
    window.addEventListener("wheel", function (e) {
      if (e.ctrlKey || window.innerHeight < 500) return; // zoom o pantallas muy bajas: scroll normal
      if (e.target.closest && e.target.closest(".nav.is-open, select, textarea")) return;
      var now = performance.now();
      var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      if (!dy) return;
      var idx = currentIndex();
      if (idx < snaps.length) {
        var r = snaps[idx].getBoundingClientRect();
        // sección más alta que la pantalla: scroll normal hasta llegar a su borde
        if (dy > 0 && r.bottom > window.innerHeight + 2) return;
        if (dy < 0 && r.top < headerH() - 2) return;
      }
      e.preventDefault();
      var gap = now - lastWheel;
      lastWheel = now;
      // ignora la inercia del trackpad: espera a una pausa antes del siguiente salto
      if (locked || (settle && gap < 160)) return;
      settle = false;
      acc += dy;
      if (Math.abs(acc) < 24) return;
      var dir = acc > 0 ? 1 : -1;
      acc = 0;
      goTo(idx >= snaps.length && dir < 0 ? snaps.length - 1 : idx + dir);
    }, { passive: false });
  }

  /* ---------- 5. Cursor con forma de bola (solo ratón) ---------- */
  var cursor = null, cx = -100, cy = -100, tx = -100, ty = -100;
  if (!reduce && window.matchMedia("(pointer: fine)").matches) {
    cursor = document.createElement("div");
    cursor.className = "cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = "<span>Arrastra</span>";
    document.body.appendChild(cursor);
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      if (!cursor.classList.contains("is-on")) { cx = tx; cy = ty; cursor.classList.add("is-on"); }
      var t = e.target;
      var drag = t.closest && t.closest(".racket-stage, .court-stage");
      var link = !drag && t.closest && t.closest("a, button, summary, select, input, textarea, label");
      cursor.classList.toggle("is-drag", !!drag && !(t.closest && t.closest("button")));
      cursor.classList.toggle("is-link", !!link);
    });
    document.documentElement.addEventListener("mouseleave", function () { cursor.classList.remove("is-on"); });
  }

  /* ---------- 6. Efectos ligados al scroll ---------- */
  var bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  if (reduce) { bar.style.display = "none"; return; }

  var heroImg = document.querySelector(".hero-photo img");
  var heroText = document.querySelector(".hero-text");
  var contact = document.querySelector(".contact");
  var numbered = Array.prototype.slice.call(document.querySelectorAll("[data-num]"));
  var rows = Array.prototype.slice.call(document.querySelectorAll(".marquee-row")).map(function (row, i) {
    return { el: row, track: row.querySelector(".marquee-track"), x: 0, dir: i % 2 ? 1 : -1 };
  });

  var lastY = window.scrollY, velocity = 0, lastT = performance.now();

  function frame(t) {
    var dt = Math.min((t - lastT) / 1000, 0.05);
    lastT = t;
    var y = window.scrollY;
    var vh = window.innerHeight;
    var max = root.scrollHeight - vh;

    // velocidad del scroll, suavizada
    velocity += ((y - lastY) / Math.max(dt, 0.001) - velocity) * 0.12;
    lastY = y;

    bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";

    // portada: la foto baja más despacio que la página y el texto se desvanece
    if (y < vh * 1.2) {
      if (heroImg) heroImg.style.transform = "translate3d(0," + (y * 0.28).toFixed(1) + "px,0)";
      if (heroText) {
        heroText.style.transform = "translate3d(0," + (y * -0.12).toFixed(1) + "px,0)";
        heroText.style.opacity = Math.max(0, 1 - y / (vh * 0.85)).toFixed(3);
      }
    }

    // cinta de texto: se acelera y se inclina con el scroll
    var boost = Math.min(Math.abs(velocity) * 0.25, 900);
    var skew = Math.max(-8, Math.min(8, velocity * -0.006));
    rows.forEach(function (r) {
      var rect = r.el.getBoundingClientRect();
      if (rect.bottom < -50 || rect.top > vh + 50) return;
      var half = r.track.scrollWidth / 2;
      r.x += r.dir * (45 + boost) * dt;
      if (half > 0) r.x = ((r.x % half) + half) % half;
      r.track.style.transform = "translate3d(" + (-r.x).toFixed(1) + "px,0,0) skewX(" + skew.toFixed(2) + "deg)";
    });

    // números gigantes de sección: suben a otra velocidad (profundidad)
    numbered.forEach(function (s) {
      var rect = s.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) return;
      var p = (vh - rect.top) / (vh + rect.height); // 0 → 1 mientras cruza la pantalla
      s.style.setProperty("--p", p.toFixed(3));
    });

    // contacto: el bloque se abre al entrar en pantalla
    if (contact) {
      var cr = contact.getBoundingClientRect();
      var cp = Math.max(0, Math.min(1, (vh - cr.top) / (vh * 0.7)));
      contact.style.setProperty("--open", cp.toFixed(3));
    }

    // cursor: sigue al ratón con un poco de retraso
    if (cursor) {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      cursor.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
