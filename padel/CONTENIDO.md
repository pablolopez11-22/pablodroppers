# Web de Matías Pereira, clases de pádel en Málaga y Benalmádena

Abre `index.html` en el navegador para ver la web. Todo lo que falta está marcado en el código con `<!-- PENDIENTE -->`.

## Datos que necesito

- [x] Nombre: Matías Pereira
- [x] Zonas: Málaga y Benalmádena
- [x] Titulación: entrenador Nivel 1 de pádel por la FAP
- [x] Instagram: @matiasp.padel
- [x] Presentación ("Sobre mí") y método de entrenamiento
- [ ] Club(es) o pistas donde das clase y dirección (o enlace de Google Maps)
- [ ] Teléfono / WhatsApp y correo
- [ ] Tipos de clase: duración, nº de alumnos, nivel, edades (¿das clases a niños?)
- [ ] Precios: clase de prueba (¿la ofreces?), clase suelta y bonos; si la pista va incluida
- [ ] Política de cancelación y validez de los bonos
- [ ] Revisar las respuestas de "Preguntas frecuentes" (¿prestas pala?)
- [ ] Horario de clases
- [ ] Opiniones de alumnos (la sección está oculta hasta tenerlas)
- [ ] Datos para el aviso legal: NIF y domicilio
- [ ] Revisar los 4 ejercicios de la pista 3D (salida de pared, bandeja, volea, globo) y sus textos
- [ ] Dominio de la web (por ejemplo, matiaspereirapadel.com)

## Fotos

Ya tengo:
- [x] Logo (`img/logo-original.png` y versiones recortadas)
- [x] Portada: Matías preparando un remate (`img/matias-remate.webp`)
- [x] Sobre mí: retrato con la pala (`img/matias-retrato.webp`)
- [x] Galería: Matías golpeando un revés (`img/matias-reves.webp`)

Me faltan, para completar la galería "En pista":

| Archivo | Formato recomendado | Ideas |
|---|---|---|
| `img/galeria/01.jpg` | Horizontal | Clase en grupo |
| `img/galeria/03.jpg` | Cualquiera | Alumnos |
| `img/galeria/04.jpg` | Cualquiera | Escuela infantil |
| `img/galeria/05.jpg` | Horizontal | Torneo o club |

## Estructura

```
padel/
├── index.html          ← todo el contenido de la web
├── legal.html          ← aviso legal y privacidad
├── css/styles.css      ← colores y diseño (paleta al principio del archivo)
├── js/main.js          ← número de WhatsApp (primera línea), menú y formulario
├── js/scroll-fx.js     ← animaciones, scroll sección a sección, índice lateral y cursor
├── js/racket.js        ← pala 3D (colores al principio del archivo)
├── js/court.js         ← pista 3D con los ejercicios (trayectorias en DRILLS)
├── js/logo-data.js     ← logo incrustado para la pala 3D
├── tools/build-single.py ← genera la web en un solo archivo HTML
├── js/vendor/three.min.js  ← librería 3D (no tocar)
└── img/                ← fotos
```

Todos los botones de reserva abren WhatsApp con un mensaje ya escrito. No hace falta servidor.

Tipografía: Montserrat (Google Fonts). Títulos en mayúsculas con efecto cromado plateado, relieve y destellos; textos en Montserrat normal.

La web está probada en móviles de 280 a 430 px de ancho (vertical y horizontal), tablets (iPad mini, Air y Pro) y pantallas de 1280 px a 4K. Si el dispositivo tiene activado "reducir movimiento", las animaciones se desactivan.
