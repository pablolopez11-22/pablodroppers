/* =========================================================
   Italian Street · «Dal forno»: fotos y vídeos de los platos
   Para añadir un plato:
     1. Guarda la foto o el vídeo en img/platos/
     2. Añade una línea a PLATOS (en el orden en que deben salir):
        { seccion: 'pizzas', plato: 'Emiliana', foto: 'img/platos/emiliana.jpg', destacado: true },
        { seccion: 'pasta',  plato: 'Carbonara', video: 'img/platos/carbonara.mp4',
          poster: 'img/platos/carbonara.jpg' },
   - seccion: pizzas, pasta, rellena, forno, risotto, antipasti, insalate, dolci
   - plato: el nombre EXACTO de la carta (js/menu.js). El precio, la
     descripción y los alérgenos se sacan de la carta automáticamente.
   - frase (opcional): texto corto para la tarjeta; si no, se usa el
     principio de la descripción de la carta.
   - destacado: true → sale en el carrusel «Dalla cucina» (recomendado 6, máximo 8).
     Sin «destacado», la foto solo aparece en la carta (miniatura junto al plato).
   Si no hay ningún destacado, el carrusel no se muestra.
   ========================================================= */
const PLATOS = [
  { seccion: 'pizzas',    plato: 'Emiliana',   foto: 'img/platos/emiliana.jpg', frase: 'Mortadela, burrata, crema de pistacho y ricotta. La especialidad de la casa.', destacado: true },
  { seccion: 'pizzas',    plato: 'Prosciutto', foto: 'img/platos/prosciutto.jpg', destacado: true },
  { seccion: 'pasta',     plato: 'Pesto Verde', foto: 'img/platos/pesto-verde.jpg', frase: 'Pesto verde con mini burratina cremosa y pecorino romano.', destacado: true },
  { seccion: 'antipasti', plato: 'Tabla Mixta de Quesos y Embutidos', foto: 'img/platos/tabla-mixta.jpg', frase: 'Quesos y embutidos italianos para compartir.', destacado: true },
  { seccion: 'insalate',  plato: 'Caprese',    foto: 'img/platos/caprese.jpg', destacado: true },
  { seccion: 'dolci',     plato: 'Pizza Dolce Street', foto: 'img/platos/dolce-nutella.jpg', frase: 'Masa artesanal con crema de Nutella, para compartir.', destacado: true },
  // Solo en la carta (miniatura)
  { seccion: 'pizzas',    plato: 'Basilico',   foto: 'img/platos/basilico.jpg' },
  { seccion: 'pizzas',    plato: 'Gaucha',     foto: 'img/platos/gaucha.jpg' },
  { seccion: 'pizzas',    plato: 'Carbonara',  foto: 'img/platos/carbonara-pizza.jpg' },
  { seccion: 'pasta',     plato: 'Carbonara',  foto: 'img/platos/carbonara-pasta.jpg' },
  { seccion: 'insalate',  plato: 'César Italian', foto: 'img/platos/cesar-italian.jpg' },
  { seccion: 'pizzas',    plato: 'Vegetariana',    foto: 'img/platos/vegetariana.jpg' },
  { seccion: 'pizzas',    plato: 'Italian Street', foto: 'img/platos/italian-street.jpg' },
  { seccion: 'pizzas',    plato: 'Street Amalfi',  foto: 'img/platos/street-amalfi.jpg' },
  { seccion: 'pizzas',    plato: 'Parmigiana',     foto: 'img/platos/parmigiana.jpg' },
  { seccion: 'pizzas',    plato: 'Inferno',        foto: 'img/platos/inferno.jpg' },
  { seccion: 'pizzas',    plato: 'BBQ',            foto: 'img/platos/bbq.jpg' },
  { seccion: 'rellena',   plato: 'Porcini e Tartufo', foto: 'img/platos/porcini-tartufo.jpg' },
  { seccion: 'forno',     plato: 'Gnocchi alla Sorrentina', foto: 'img/platos/gnocchi-sorrentina.jpg' },
  { seccion: 'risotto',   plato: 'Risotto Bosco e Tartufo', foto: 'img/platos/risotto-bosco.jpg' },
  { seccion: 'risotto',   plato: 'Risotto Carbonara di Roma', foto: 'img/platos/risotto-carbonara.jpg' },
];
