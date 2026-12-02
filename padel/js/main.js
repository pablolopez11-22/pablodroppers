/* =========================================================
   CONFIGURACIÓN — cambia aquí tu número de WhatsApp
   Formato internacional sin "+" ni espacios. Ej.: 34600111222
   ========================================================= */
const WHATSAPP = "34600000000";

// Menú móvil
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("menu");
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

// Etiquetas de columna para la tabla de tarifas en móvil
const heads = [...document.querySelectorAll(".prices thead th")].map((th) => th.textContent);
document.querySelectorAll(".prices tbody tr").forEach((tr) => {
  tr.querySelectorAll("td").forEach((td, i) => td.setAttribute("data-col", heads[i + 1] || ""));
});

// Formulario → abre WhatsApp con el mensaje ya escrito
const form = document.getElementById("reserva-form");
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
  const texto =
    `Hola, soy ${nombre}. Me gustaría reservar una clase.\n` +
    `Tipo de clase: ${data.get("clase")}\n` +
    `Nivel: ${data.get("nivel")}\n` +
    (data.get("mensaje").trim() ? `Disponibilidad: ${data.get("mensaje").trim()}` : "");
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
});

// Año del pie
document.getElementById("year").textContent = new Date().getFullYear();
