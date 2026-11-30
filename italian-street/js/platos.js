/* =========================================================
   Italian Street · «Dal forno»: fotos y vídeos de los platos
   Para añadir un plato:
     1. Guarda la foto o el vídeo en img/platos/
     2. Añade una línea a PLATOS (en el orden en que deben salir):
        { seccion: 'pizzas', plato: 'Emiliana', foto: 'img/platos/emiliana.jpg' },
        { seccion: 'pasta',  plato: 'Carbonara', video: 'img/platos/carbonara.mp4',
          poster: 'img/platos/carbonara.jpg' },
   - seccion: pizzas, pasta, rellena, forno, risotto, antipasti, insalate, dolci
   - plato: el nombre EXACTO de la carta (js/menu.js). El precio, la
     descripción y los alérgenos se sacan de la carta automáticamente.
   - frase (opcional): texto corto para la tarjeta; si no, se usa el
     principio de la descripción de la carta.
   Si la lista está vacía, la sección no se muestra.
   Recomendado: 6 platos (máximo 8).
   ========================================================= */
const PLATOS = [
  { seccion: 'pizzas',    plato: 'Emiliana',   foto: 'img/platos/emiliana.jpg', frase: 'Mortadela, burrata, crema de pistacho y ricotta. La especialidad de la casa.' },
  { seccion: 'pizzas',    plato: 'Prosciutto', foto: 'img/platos/prosciutto.jpg' },
  { seccion: 'pasta',     plato: 'Pesto Verde', foto: 'img/platos/pesto-verde.jpg', frase: 'Pesto verde con mini burratina cremosa y pecorino romano.' },
  { seccion: 'antipasti', plato: 'Tabla Mixta de Quesos y Embutidos', foto: 'img/platos/tabla-mixta.jpg', frase: 'Quesos y embutidos italianos para compartir.' },
  { seccion: 'insalate',  plato: 'Caprese',    foto: 'img/platos/caprese.jpg' },
  { seccion: 'dolci',     plato: 'Pizza Dolce Street', foto: 'img/platos/dolce-nutella.jpg', frase: 'Masa artesanal con crema de Nutella, para compartir.' },
];
