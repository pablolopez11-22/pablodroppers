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

## Fotos

Ya tengo:
- [x] Logo (`img/logo-original.png` y versiones recortadas)
- [x] Portada: Matías preparando un remate (`img/matias-remate.webp`)
- [x] Sobre mí: Matías golpeando un revés (`img/matias-reves.webp`)

Me faltan, para la galería "En pista" (5 fotos):

| Archivo | Formato recomendado | Ideas |
|---|---|---|
| `img/galeria/01.jpg` | Horizontal | Clase en grupo |
| `img/galeria/02.jpg` | Vertical | Golpe o remate |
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
├── js/racket.js        ← pala 3D (colores al principio del archivo)
├── js/logo-data.js     ← logo incrustado para la pala 3D
├── tools/build-single.py ← genera la web en un solo archivo HTML
├── js/vendor/three.min.js  ← librería 3D (no tocar)
└── img/                ← fotos
```

Todos los botones de reserva abren WhatsApp con un mensaje ya escrito. No hace falta servidor.
