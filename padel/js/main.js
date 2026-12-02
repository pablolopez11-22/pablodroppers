/* =========================================================
   CONFIGURACIÓN — cambia aquí tu número de WhatsApp
   Formato internacional sin "+" ni espacios. Ej.: 34600111222
   ========================================================= */
const WHATSAPP = "34600000000";

const waLink = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

// Todos los enlaces con la clase .js-wa abren WhatsApp con su mensaje (data-msg)
document.querySelectorAll(".js-wa").forEach((a) => {
  a.href = waLink(a.dataset.msg || "Hola Matías, me gustaría información sobre las clases de pádel.");
  a.target = "_blank";
  a.rel = "noopener";
});

// Menú móvil
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("menu");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    nav.classList.toggle("is-open", !open);
  });
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    }
  });
}

// Botón flotante: aparece al pasar la portada y se oculta en la sección de contacto
const float = document.querySelector(".wa-float");
const hero = document.getElementById("inicio");
const contact = document.getElementById("contacto");
if (float && hero && contact) {
  const state = { pastHero: false, inContact: false };
  const update = () => float.classList.toggle("is-visible", state.pastHero && !state.inContact);
  new IntersectionObserver(([e]) => { state.pastHero = !e.isIntersecting; update(); }).observe(hero);
  new IntersectionObserver(([e]) => { state.inContact = e.isIntersecting; update(); }, { threshold: 0.2 }).observe(contact);
}

// Etiquetas de columna para la tabla de tarifas en móvil
const heads = [...document.querySelectorAll(".prices thead th")].map((th) => th.textContent);
document.querySelectorAll(".prices tbody tr").forEach((tr) => {
  tr.querySelectorAll("td").forEach((td, i) => td.setAttribute("data-col", heads[i + 1] || ""));
});

// Formulario → abre WhatsApp con el mensaje ya escrito
const form = document.getElementById("reserva-form");
if (form) {
  const error = document.getElementById("form-error");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const nombre = (data.get("nombre") || "").trim();
    if (!nombre) {
      error.hidden = false;
      form.nombre.focus();
      return;
    }
    error.hidden = true;
    const disponibilidad = (data.get("mensaje") || "").trim();
    const texto =
      `Hola Matías, soy ${nombre}. Me gustaría reservar una clase.\n` +
      `Tipo de clase: ${data.get("clase")}\n` +
      `Nivel: ${data.get("nivel")}` +
      (disponibilidad ? `\nDisponibilidad: ${disponibilidad}` : "");
    window.open(waLink(texto), "_blank", "noopener");
  });
}

// Año del pie
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
