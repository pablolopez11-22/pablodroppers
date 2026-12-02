# Web de Matías Pereira, clases de pádel en Málaga

Abre `index.html` en el navegador para ver la web. Todo lo que falta está marcado en el código con `<!-- PENDIENTE -->`.

## Datos que necesito

- [x] Nombre: Matías Pereira
- [x] Ciudad: Málaga
- [ ] Club(es) donde das clase y dirección (o enlace de Google Maps)
- [ ] Teléfono / WhatsApp, correo e Instagram
- [ ] Nota y número de reseñas en Google, y el enlace a tu ficha de Google
- [ ] Titulación exacta (por ejemplo, Monitor Nacional FEP)
- [ ] Cifras: años dando clases y número de alumnos
- [ ] Tu historia para "Sobre mí" (2 párrafos) y tu formación/logros
- [ ] Confirmar los 4 puntos de "Por qué entrenar conmigo" (¿haces vídeo-análisis?)
- [ ] Tipos de clase: duración, nº de alumnos, nivel, edades
- [ ] Precios: clase de prueba (¿la ofreces?), clase suelta y bonos; si la pista va incluida
- [ ] Política de cancelación y validez de los bonos
- [ ] Revisar las respuestas de "Preguntas frecuentes" (¿prestas pala?)
- [ ] Horario de clases
- [ ] 3 opiniones de alumnos (nombre y tipo de clase)
- [ ] Datos para el aviso legal: NIF y domicilio
- [ ] Dominio de la web (por ejemplo, matiaspereirapadel.com)

## Fotos que necesito

| Archivo | Dónde sale | Formato recomendado |
|---|---|---|
| `img/sobre-mi.jpg` | Sobre mí | Vertical, retrato en pista |
| `img/galeria/01.jpg` | Galería (ancha) | Horizontal |
| `img/galeria/02.jpg` | Galería (alta) | Vertical |
| `img/galeria/03.jpg` | Galería | Cualquiera |
| `img/galeria/04.jpg` | Galería | Cualquiera |
| `img/galeria/05.jpg` | Galería (ancha) | Horizontal |
| `img/og.jpg` | Vista previa al compartir el enlace | 1200 × 630 px |
| Logo (opcional) | Cabecera y pala 3D | SVG o PNG con fondo transparente |

La portada ya no necesita foto: muestra una pala 3D con tus iniciales.

## Estructura

```
padel/
├── index.html          ← todo el contenido de la web
├── legal.html          ← aviso legal y privacidad
├── css/styles.css      ← colores y diseño (paleta al principio del archivo)
├── js/main.js          ← número de WhatsApp (primera línea), menú y formulario
├── js/racket.js        ← pala 3D (iniciales, nombre y colores en CONFIG)
├── js/vendor/three.min.js  ← librería 3D (no tocar)
└── img/                ← fotos
```

Todos los botones de reserva abren WhatsApp con un mensaje ya escrito. No hace falta servidor.
