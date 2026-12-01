# Italian Street by Nacho García · web

Web de una sola página para un restaurante italiano en Málaga (Av. Jane Bowles, 17 · Las Virreinas · 29011). HTML + CSS + JS sin frameworks ni build. Se abre con `index.html` (mejor con Live Server). Todo el texto de la web y la comunicación con el usuario, en **español**.

## Estructura
- `index.html`: todas las secciones (intro, portada, oferta, «Directo a tu mesa», carta, sugerencias, «En la cocina», «Crea tu pasta», el local, opiniones, horario y reservas, pie). Diálogos de reservas y visor de fotos al final.
- `css/styles.css` (todo) y `css/intro.css` (animación de entrada).
- `js/menu.js`: **la carta** (platos, precios, alérgenos, `v` vegetariano, `hot` picante) y datos de las salsas.
- `js/platos.js`: fotos de platos (`seccion` + nombre EXACTO de la carta). `destacado: true` → carrusel; sin él → miniatura en la carta.
- `js/main.js`: carta (pestañas, buscador, filtros), **HORARIO**, utilidades (`$`, `esc`, `euro`, `alText`, `dishKey`, `madridNow`, `reduceMotion`).
- `js/oferta.js` (`OFERTA_ACTIVA`, `FRANJAS`), `js/sugerencias.js` (pizarra; hoja de Google opcional `HOJA_CSV`), `js/resenas.js` (reseñas reales), `js/reservas.js`, `js/mapa.js`, `js/local.js`, `js/hero3d.js`, `js/dalforno.js`, `js/intro.js`.
- `seo/generar.mjs`: regenera la carta para buscadores y el JSON-LD a partir de `js/menu.js` → ejecutar `node seo/generar.mjs` tras cambiar la carta.
- `legal.html`: aviso legal/privacidad/cookies (faltan datos del titular: nombre, NIF, correo).
- Docs: `README.md` (incluye lista de tareas de publicación), `SEO.md`, `PROPUESTA.md`.

## Datos del negocio
- Teléfono y WhatsApp: 624 25 33 16 (`+34624253316`).
- Horario: lunes y martes cerrado (descanso); miércoles a domingo 13:00–16:00 y 20:00–00:00.
- Oferta «Pizzas a 10 € para llevar»: miércoles y jueves mediodía y noche, domingo noche. Solo recoger; pedidos **por teléfono** (no WhatsApp).
- Reservas solo por WhatsApp o teléfono. Mensaje: a nombre de, día, hora, personas, mesa dentro o terraza.
- La pizza es **romana** (no napoletana). Barrio: **Las Virreinas**.

## Estilo y decisiones (respetarlas)
- Paleta: verde bosque `#1c2820`, crema `#f4ecdd`, dorado `#c9a25a`, rojo vino `#9e3428`, oliva. Tipos: Playfair Display (títulos) + DM Sans.
- Diseño pensado **primero para móvil**; también debe verse igual de bien en ordenador y pantallas grandes (hay un escalado para 4K).
- Fotos del local en marcos con forma de arco. Títulos de sección con etiqueta encima y una palabra en cursiva (el cliente lo quiere así).
- Al usuario **no le gustó**: dibujos/ilustraciones tipo «dibujos animados», el plato dibujado, la comanda, el *jackpot*, efectos de feria (chispas, humo, polvo, parpadeos). Prefiere animaciones **elegantes y sobrias** (portada: foco de luz que descubre la Vespa delante del rótulo 3D).
- Sin emojis como iconos (usar SVG). No inventar reseñas ni datos: preguntar.
- Platos vegetarianos/picantes marcados por ingredientes: pendiente de confirmar con cocina.

## Notas
- La web empaquetada en un solo archivo (`Italian-Street-web.html`, con imágenes en base64) es solo para enviar al cliente; **no editarla**.
- Desde la vista previa de WhatsApp los enlaces no funcionan; probar en el navegador o con la web publicada.
- Publicación prevista: Netlify (`netlify.toml` en la raíz del repo) + dominio propio (propuesta: italianstreetmalaga.es).
