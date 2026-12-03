/* =========================================================
   Pala de pádel en 3D (Three.js) — Matías Pereira
   - Cara de carbono con el logo, marco plateado y agujeros con goma EVA
   - La pelota tiene física: choca con la pala y rebota, nunca la atraviesa
   ========================================================= */
(() => {
  const COLORS = {
    plataAlta: "#FFFFFF",
    plataMedia: "#C9CED4",
    plataBaja: "#8E959D",
    pelota: "#DED605",     // verde-amarillo de la pelota
    pelotaClara: "#F4F57A",
    oro: "#EEBF11",
  };

  const host = document.getElementById("racket-3d");
  if (!host || !window.THREE) return;
  const THREE = window.THREE;
  const DELAY = 600;
  const boot = () => {

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    return; // Sin WebGL: la portada se queda solo con el texto
  }
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  host.classList.add("is-ready");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 600);

  /* ---------- Estudio de luz: reflejos para el plateado ---------- */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(
    new THREE.BoxGeometry(100, 100, 100),
    new THREE.MeshBasicMaterial({ color: 0x0b0b0b, side: THREE.BackSide })
  ));
  const softbox = (w, h, pos, intensity, color = [1, 1, 1]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color[0] * intensity, color[1] * intensity, color[2] * intensity), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  };
  softbox(60, 18, [0, 45, 10], 3);                      // cenital
  softbox(12, 70, [-45, 0, 25], 2.2);                   // tira izquierda
  softbox(10, 70, [45, 5, -5], 1.6);                    // tira derecha
  softbox(40, 8, [10, -40, 30], 1.2, [0.95, 0.9, 0.2]); // rebote verde-amarillo
  softbox(20, 20, [30, 20, 40], 1.0, [1, 0.8, 0.25]);   // toque dorado
  scene.environment = pmrem.fromScene(envScene, 0.02).texture;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x000000, 0.25));
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(-35, 45, 70);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 250 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xe8e24a, 1.4);
  rim.position.set(45, 15, -45);
  scene.add(rim);

  /* ---------- Silueta de la pala (unidades = cm) ---------- */
  const outline = new THREE.Shape();
  outline.moveTo(0, 16);
  outline.bezierCurveTo(8, 16, 13, 11, 13, 3);
  outline.bezierCurveTo(13, -5, 10, -11, 5.5, -15);
  outline.bezierCurveTo(3, -17.5, 2, -21, 1.9, -26);
  outline.lineTo(-1.9, -26);
  outline.bezierCurveTo(-2, -21, -3, -17.5, -5.5, -15);
  outline.bezierCurveTo(-10, -11, -13, -5, -13, 3);
  outline.bezierCurveTo(-13, 11, -8, 16, 0, 16);

  // Corazón (hueco del puente)
  const heart = new THREE.Path();
  heart.moveTo(-3.4, -15.6);
  heart.quadraticCurveTo(0, -15.0, 3.4, -15.6);
  heart.quadraticCurveTo(1.2, -19, 0, -22.5);
  heart.quadraticCurveTo(-1.2, -19, -3.4, -15.6);
  outline.holes.push(heart);

  // Polígono del contorno, sin puntos repetidos (para agujeros y colisiones)
  const poly = outline.getPoints(60).filter((p, i, a) => i === 0 || p.distanceTo(a[i - 1]) > 1e-6);
  if (poly[0].distanceTo(poly[poly.length - 1]) < 1e-6) poly.pop();

  const insidePoly = (x, y) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  };
  // Punto del contorno más cercano a (x, y)
  const nearestOnPoly = (x, y, out) => {
    let best = Infinity;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
      const px = a.x + t * dx, py = a.y + t * dy;
      const d = (x - px) ** 2 + (y - py) ** 2;
      if (d < best) { best = d; out.x = px; out.y = py; }
    }
    return Math.sqrt(best);
  };

  // Agujeros de la cara, dejando libre la zona del logo
  const tmp2 = new THREE.Vector2();
  const logoZone = (x, y) => (x / 8.6) ** 4 + ((y + 6.4) / 5.6) ** 4 < 1;
  const HOLE_R = 0.7;
  const holeCenters = [];
  for (let row = 0, y = 13.6; y > -12.6; row++, y -= 2.0) {
    for (let x = -12 + (row % 2) * 1.15; x <= 12; x += 2.3) {
      if (insidePoly(x, y) && nearestOnPoly(x, y, tmp2) > 2.3 && !logoZone(x, y)) {
        const h = new THREE.Path();
        h.absarc(x, y, HOLE_R, 0, Math.PI * 2, true);
        outline.holes.push(h);
        holeCenters.push([x, y]);
      }
    }
  }

  const DEPTH = 3;
  const BEVEL_T = 0.45;
  const HALF_T = DEPTH / 2 + BEVEL_T; // media anchura de la pala (cm)
  let faceGeo = new THREE.ExtrudeGeometry(outline, {
    depth: DEPTH, bevelEnabled: true, bevelThickness: BEVEL_T, bevelSize: 0.35, bevelSegments: 4, curveSegments: 14,
  });
  faceGeo.translate(0, 0, -DEPTH / 2);

  // Invierte la textura de la cara trasera para que el logo no salga en espejo
  {
    const pos = faceGeo.attributes.position, uv = faceGeo.attributes.uv;
    const caps = faceGeo.groups[0];
    for (let i = caps.start; i < caps.start + caps.count; i++) {
      if (pos.getZ(i) < 0) uv.setX(i, -uv.getX(i));
    }
  }

  // Separa las paredes de los agujeros (goma EVA) del marco (plateado)
  faceGeo = (() => {
    const pos = faceGeo.attributes.position, nor = faceGeo.attributes.normal, uv = faceGeo.attributes.uv;
    const [caps, sides] = faceGeo.groups;
    const r2 = (HOLE_R + 0.15) ** 2;
    const frameTris = [], holeTris = [];
    for (let i = sides.start; i < sides.start + sides.count; i += 3) {
      const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
      const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
      const isHole = holeCenters.some(([hx, hy]) => (cx - hx) ** 2 + (cy - hy) ** 2 < r2);
      (isHole ? holeTris : frameTris).push(i);
    }
    const order = [];
    for (let i = caps.start; i < caps.start + caps.count; i++) order.push(i);
    frameTris.forEach((i) => order.push(i, i + 1, i + 2));
    holeTris.forEach((i) => order.push(i, i + 1, i + 2));
    const copy = (attr) => {
      const out = new Float32Array(order.length * attr.itemSize);
      order.forEach((src, dst) => { for (let k = 0; k < attr.itemSize; k++) out[dst * attr.itemSize + k] = attr.array[src * attr.itemSize + k]; });
      return new THREE.BufferAttribute(out, attr.itemSize);
    };
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", copy(pos));
    g.setAttribute("normal", copy(nor));
    g.setAttribute("uv", copy(uv));
    g.addGroup(0, caps.count, 0);
    g.addGroup(caps.count, frameTris.length * 3, 1);
    g.addGroup(caps.count + frameTris.length * 3, holeTris.length * 3, 2);
    faceGeo.dispose();
    return g;
  })();

  /* ---------- Cara: carbono, banda plateada y logo ---------- */
  const B = { xmin: -13.4, xmax: 13.4, ymin: -26.4, ymax: 16.4 };
  const W = 1024, H = Math.round(W * (B.ymax - B.ymin) / (B.xmax - B.xmin));
  const S = W / (B.xmax - B.xmin);
  const X = (x) => (x - B.xmin) * S;
  const Y = (y) => (B.ymax - y) * S;

  // Tejido de carbono 3K (sarga 2x2)
  const weave = (light) => {
    const c = document.createElement("canvas");
    const cell = 9, n = 4;
    c.width = c.height = cell * n;
    const g = c.getContext("2d");
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const horizontal = (i + j) % 4 < 2;
      const x = i * cell, y = j * cell;
      const grad = horizontal ? g.createLinearGradient(0, y, 0, y + cell) : g.createLinearGradient(x, 0, x + cell, 0);
      const [a, b] = light ? ["#111", "#eee"] : ["#0d0d0d", "#2c2c2c"];
      grad.addColorStop(0, a); grad.addColorStop(0.5, b); grad.addColorStop(1, a);
      g.fillStyle = grad;
      g.fillRect(x, y, cell, cell);
    }
    return c;
  };

  // Banda diagonal (como el trazo de la M del logo): y = 0.55·x + b
  const band = (g, b0, b1, fill) => {
    g.beginPath();
    g.moveTo(X(-14), Y(0.55 * -14 + b0));
    g.lineTo(X(14), Y(0.55 * 14 + b0));
    g.lineTo(X(14), Y(0.55 * 14 + b1));
    g.lineTo(X(-14), Y(0.55 * -14 + b1));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  const SILVER_BAND = [3.2, 5.6];
  const BALL_BAND = [6.6, 7.3];

  const logoImg = new Image();
  let logoReady = false;

  const faceCanvas = document.createElement("canvas");
  faceCanvas.width = W; faceCanvas.height = H;
  const drawFace = () => {
    const g = faceCanvas.getContext("2d");
    g.globalCompositeOperation = "source-over";
    g.fillStyle = g.createPattern(weave(false), "repeat");
    g.fillRect(0, 0, W, H);

    // Plata cepillada
    const silver = g.createLinearGradient(X(-10), Y(10), X(10), Y(-2));
    silver.addColorStop(0, COLORS.plataAlta);
    silver.addColorStop(0.45, COLORS.plataMedia);
    silver.addColorStop(0.55, COLORS.plataBaja);
    silver.addColorStop(1, "#E6E6E6");
    band(g, ...SILVER_BAND, silver);

    // Verde-amarillo de la pelota difuminado hacia el dorado
    const lime = g.createLinearGradient(X(-12), 0, X(12), 0);
    lime.addColorStop(0, COLORS.pelotaClara);
    lime.addColorStop(0.5, COLORS.pelota);
    lime.addColorStop(1, COLORS.oro);
    band(g, ...BALL_BAND, lime);

    if (logoReady) {
      const w = 15.4 * S, h = w * (logoImg.height / logoImg.width);
      g.globalCompositeOperation = "lighten"; // el fondo negro del logo desaparece sobre el carbono
      g.drawImage(logoImg, X(0) - w / 2, Y(-6.4) - h / 2, w, h);
      g.globalCompositeOperation = "source-over";
    } else {
      g.fillStyle = COLORS.plataAlta;
      g.textAlign = "center";
      g.font = `900 ${Math.round(5 * S)}px Montserrat, sans-serif`;
      g.fillText("MP", X(0), Y(-8.4));
    }
  };

  // Mapa de material: plata metálica en la banda, carbono barnizado en el resto
  // (canal G = rugosidad, canal B = metalicidad)
  const propsCanvas = document.createElement("canvas");
  propsCanvas.width = W / 4; propsCanvas.height = H / 4;
  {
    const g = propsCanvas.getContext("2d");
    g.scale(0.25, 0.25);
    g.fillStyle = "rgb(0,115,40)";
    g.fillRect(0, 0, W, H);
    band(g, ...SILVER_BAND, "rgb(0,30,255)");
    band(g, ...BALL_BAND, "rgb(0,90,90)");
  }

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = W; bumpCanvas.height = H;
  {
    const g = bumpCanvas.getContext("2d");
    g.fillStyle = g.createPattern(weave(true), "repeat");
    g.fillRect(0, 0, W, H);
    band(g, ...SILVER_BAND, "#808080");
    band(g, ...BALL_BAND, "#808080");
  }

  const faceTex = (canvas, srgb) => {
    const t = new THREE.CanvasTexture(canvas);
    if (srgb) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.repeat.set(1 / (B.xmax - B.xmin), 1 / (B.ymax - B.ymin));
    t.offset.set(-B.xmin / (B.xmax - B.xmin), -B.ymin / (B.ymax - B.ymin));
    return t;
  };
  drawFace();
  const faceMap = faceTex(faceCanvas, true);
  const propsMap = faceTex(propsCanvas, false);
  const bumpMap = faceTex(bumpCanvas, false);

  logoImg.onload = () => { logoReady = true; drawFace(); faceMap.needsUpdate = true; };
  if (window.MP_LOGO) logoImg.src = window.MP_LOGO;

  const faceMat = new THREE.MeshPhysicalMaterial({
    map: faceMap,
    roughnessMap: propsMap, metalnessMap: propsMap, roughness: 1, metalness: 1,
    bumpMap, bumpScale: 0.025,
    clearcoat: 1, clearcoatRoughness: 0.06,
  });
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef0f3, metalness: 1, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05,
  });
  const foamMat = new THREE.MeshStandardMaterial({ color: 0xd9d8cf, roughness: 0.95 });
  const goldMat = new THREE.MeshPhysicalMaterial({ color: COLORS.oro, metalness: 0.85, roughness: 0.3, clearcoat: 0.5 });

  /* ---------- Mango con overgrip, tapón y cordón ---------- */
  const gripCanvas = document.createElement("canvas");
  gripCanvas.width = gripCanvas.height = 256;
  {
    const g = gripCanvas.getContext("2d");
    g.fillStyle = "#141414";
    g.fillRect(0, 0, 256, 256);
    // vueltas del overgrip: cada banda más clara arriba y con sombra en el solape
    for (let i = -256; i < 512; i += 42) {
      const grad = g.createLinearGradient(i, 0, i + 42, 42);
      grad.addColorStop(0, "#0a0a0a");
      grad.addColorStop(0.2, "#2a2a2a");
      grad.addColorStop(0.85, "#1c1c1c");
      grad.addColorStop(1, "#050505");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(i, 0); g.lineTo(i + 42, 0); g.lineTo(i + 42 + 256, 256); g.lineTo(i + 256, 256);
      g.closePath(); g.fill();
    }
    // perforado del overgrip
    g.fillStyle = "rgba(0,0,0,.5)";
    for (let y = 4; y < 256; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < 256; x += 8) g.fillRect(x, y, 1.5, 1.5);
  }
  const gripTex = new THREE.CanvasTexture(gripCanvas);
  gripTex.encoding = THREE.sRGBEncoding;
  gripTex.wrapS = gripTex.wrapT = THREE.RepeatWrapping;
  gripTex.repeat.set(1, 2.5);
  const gripBump = new THREE.CanvasTexture(gripCanvas);
  gripBump.wrapS = gripBump.wrapT = THREE.RepeatWrapping;
  gripBump.repeat.copy(gripTex.repeat);
  const gripMat = new THREE.MeshStandardMaterial({ map: gripTex, bumpMap: gripBump, bumpScale: 0.06, roughness: 0.8 });

  const racket = new THREE.Group();
  const face = new THREE.Mesh(faceGeo, [faceMat, frameMat, foamMat]);
  racket.add(face);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.25, 1.2, 32), goldMat);
  collar.position.y = -26.4;
  collar.scale.z = 0.9;
  racket.add(collar);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.95, 13.4, 8, 1), gripMat);
  grip.position.y = -33.6;
  grip.scale.z = 0.85;
  racket.add(grip);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 1.1, 32), frameMat);
  cap.position.y = -40.8;
  cap.scale.z = 0.9;
  racket.add(cap);

  const strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -41.2, 0),
    new THREE.Vector3(1.8, -45, 1.2),
    new THREE.Vector3(2.6, -50, 0.6),
    new THREE.Vector3(0, -54, -0.4),
    new THREE.Vector3(-2.6, -50, 0),
    new THREE.Vector3(-1.8, -45, -1),
  ], true);
  racket.add(new THREE.Mesh(
    new THREE.TubeGeometry(strapCurve, 90, 0.3, 8, true),
    new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.7 })
  ));

  racket.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  racket.position.y = 14; // centra la pala en su eje de giro

  const spin = new THREE.Group();  // gira
  spin.add(racket);
  const stage = new THREE.Group(); // flota
  stage.add(spin);
  scene.add(stage);

  /* ---------- Pelota con fieltro ---------- */
  const BALL_R = 3.4;
  const feltCanvas = document.createElement("canvas");
  feltCanvas.width = feltCanvas.height = 256;
  {
    const g = feltCanvas.getContext("2d");
    const img = g.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (Math.random() - 0.5) * 120;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  const feltTex = new THREE.CanvasTexture(feltCanvas);
  feltTex.wrapS = feltTex.wrapT = THREE.RepeatWrapping;
  feltTex.repeat.set(3, 2);

  const ball = new THREE.Group();
  ball.add(new THREE.Mesh(
    new THREE.SphereGeometry(BALL_R, 40, 28),
    new THREE.MeshPhysicalMaterial({
      color: COLORS.pelota, roughness: 1, bumpMap: feltTex, bumpScale: 0.04,
      sheen: 1, sheenColor: new THREE.Color(COLORS.pelotaClara), sheenRoughness: 0.8,
    })
  ));
  class Seam extends THREE.Curve {
    getPoint(t, target = new THREE.Vector3()) {
      const a = 0.75, b = 0.25, u = t * Math.PI * 2;
      return target.set(
        a * Math.cos(u) + b * Math.cos(3 * u),
        a * Math.sin(u) - b * Math.sin(3 * u),
        2 * Math.sqrt(a * b) * Math.sin(2 * u)
      ).multiplyScalar(BALL_R * 0.996);
    }
  }
  ball.add(new THREE.Mesh(
    new THREE.TubeGeometry(new Seam(), 140, 0.11, 6, true),
    new THREE.MeshStandardMaterial({ color: 0xf2f2e6, roughness: 0.7 })
  ));
  ball.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(ball);

  /* ---------- Tamaño y encuadre ---------- */
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(35 / tan, 27 / (tan * camera.aspect));
    camera.position.set(0, dist * 0.12, dist);
    camera.lookAt(0, -2, 0);
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host);
  resize();

  /* ---------- Interacción: arrastrar y teclado ---------- */
  let userY = 0, velY = 0, dragging = false, lastX = 0;
  let mx = 0, my = 0, pmx = 0, pmy = 0;
  const MAX_SPIN = 0.12; // rad por fotograma: evita que la pala "salte" la pelota

  host.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    velY = 0;
    host.setPointerCapture(e.pointerId);
  });
  host.addEventListener("pointermove", (e) => {
    const r = host.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width) * 2 - 1;
    my = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    velY = THREE.MathUtils.clamp(dx * 0.012, -MAX_SPIN, MAX_SPIN);
    userY += velY;
  });
  const endDrag = () => { dragging = false; };
  host.addEventListener("pointerup", endDrag);
  host.addEventListener("pointercancel", endDrag);
  host.addEventListener("pointerleave", () => { mx = my = 0; });
  host.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { velY = -MAX_SPIN; e.preventDefault(); }
    if (e.key === "ArrowRight") { velY = MAX_SPIN; e.preventDefault(); }
  });

  /* ---------- Pose de la pala ---------- */
  const REST = { x: 0.1, y: -0.5, z: -0.3 };
  const RACKET_INTRO = reduceMotion ? 0 : 1.4;
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);
  const poseRacket = (t) => {
    const motion = reduceMotion ? 0 : 1;
    const k = RACKET_INTRO ? easeOut(Math.min(t / RACKET_INTRO, 1)) : 1;
    pmx += (mx - pmx) * 0.05;
    pmy += (my - pmy) * 0.05;
    spin.rotation.set(
      REST.x + pmy * 0.15 + Math.sin(t * 0.8) * 0.04 * motion,
      REST.y - (1 - k) * Math.PI * 2.5 + userY + pmx * 0.3 + Math.sin(t * 0.55) * 0.18 * motion,
      REST.z
    );
    stage.position.y = (1 - k) * -18 + Math.sin(t * 1.1) * 1.2 * motion;
    stage.scale.setScalar(0.7 + 0.3 * k);
    stage.updateMatrixWorld(true);
  };

  // Punto de impacto de la pelota, calculado con la pala en su pose de reposo.
  // Después la pelota se queda botando sobre la cara de la pala (toquecitos)
  // y la acompaña cuando se mueve o se gira: nunca se queda flotando en el aire.
  spin.rotation.set(REST.x, REST.y, REST.z);
  stage.position.set(0, 0, 0);
  stage.scale.setScalar(1);
  stage.updateMatrixWorld(true);
  const IMPACT = racket.localToWorld(new THREE.Vector3(3, 6, 0));
  const BALL_HOME = racket.localToWorld(new THREE.Vector3(3, 7, HALF_T + BALL_R + 0.05));
  const HOP_H = 7, HOP_T = 0.8; // altura (cm) y duración (s) de cada toque
  const homeLocal = new THREE.Vector3();

  /* ---------- Física de la pelota ---------- */
  const ballPos = BALL_HOME.clone();
  const ballVel = new THREE.Vector3();
  let phase = reduceMotion ? "home" : "waiting"; // waiting → flight → home
  let homeAt = 0;
  let side = 1, flipAt = -1;     // cara donde bota la pelota (1: la del golpe) y salto de cara
  const FLIP_T = 0.55;
  let HEAD_TOP = 0;              // punto más alto de la cabeza sobre la vertical de la pelota
  for (let y = 0; y < 80; y += 0.25) if (insidePoly(3, y)) HEAD_TOP = y;
  const LAUNCH_AT = 1.05, FLIGHT = 0.45;
  ball.visible = phase === "home";
  ball.position.copy(ballPos);

  const prevMatrix = new THREE.Matrix4().copy(racket.matrixWorld);
  const v3 = { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), n: new THREE.Vector3(), home: new THREE.Vector3() };
  const near2 = new THREE.Vector2();

  // Punto de la pala más cercano a p (en coordenadas locales de la pala).
  // Devuelve la distancia con signo (<0 si el centro está dentro de la pala).
  const closestOnRacket = (p, q, n) => {
    // Cabeza y puente: polígono extruido de grosor 2·HALF_T
    let best = Infinity;
    const inside = insidePoly(p.x, p.y);
    if (inside && Math.abs(p.z) <= HALF_T) {
      // centro dentro de la pala: sale por la cara más cercana
      const side = p.z >= 0 ? 1 : -1;
      q.set(p.x, p.y, side * HALF_T);
      n.set(0, 0, side);
      best = -(HALF_T - Math.abs(p.z));
    } else {
      if (inside) { near2.set(p.x, p.y); } else { nearestOnPoly(p.x, p.y, near2); }
      q.set(near2.x, near2.y, THREE.MathUtils.clamp(p.z, -HALF_T, HALF_T));
      n.subVectors(p, q);
      best = n.length();
      if (best > 1e-6) n.divideScalar(best); else n.set(0, 0, p.z >= 0 ? 1 : -1);
    }
    // Mango: cilindro macizo del puño al tapón (radio 2.1)
    const HR = 2.1, r = Math.hypot(p.x, p.z);
    let hd;
    if (r < HR && p.y > -41.4 && p.y < -26) {
      hd = -(HR - r);
      if (hd < best) {
        const k = r > 1e-6 ? 1 / r : 0;
        q.set(p.x * k * HR, p.y, p.z * k * HR);
        n.set(p.x * k, 0, p.z * k);
        if (!r) n.set(1, 0, 0);
        best = hd;
      }
    } else {
      const qr = Math.min(r, HR), k = r > 1e-6 ? qr / r : 0;
      const hx = p.x * k, hy = THREE.MathUtils.clamp(p.y, -41.4, -26), hz = p.z * k;
      hd = Math.hypot(p.x - hx, p.y - hy, p.z - hz);
      if (hd < best) {
        best = hd;
        q.set(hx, hy, hz);
        n.set(p.x - hx, p.y - hy, p.z - hz).divideScalar(hd || 1);
      }
    }
    return best;
  };

  const RESTITUTION = 0.65;
  const collide = (dt) => {
    const s = stage.scale.x;
    const R = BALL_R / s;
    const pl = racket.worldToLocal(v3.a.copy(ballPos));
    const q = v3.b, n = v3.n;
    const d = closestOnRacket(pl, q, n);
    if (d >= R) return false;

    // saca la pelota de la pala
    pl.copy(q).addScaledVector(n, R + 0.01);
    ballPos.copy(racket.localToWorld(pl));
    const nWorld = n.transformDirection(racket.matrixWorld);

    // velocidad de la superficie de la pala en el punto de contacto
    const now = racket.localToWorld(v3.c.copy(q));
    const before = q.applyMatrix4(prevMatrix);
    const vSurf = now.sub(before).divideScalar(Math.max(dt, 1e-3));
    const rel = ballVel.clone().sub(vSurf);
    const vn = rel.dot(nWorld);
    if (vn < 0) {
      ballVel.addScaledVector(nWorld, -(1 + RESTITUTION) * vn);
      const tangential = rel.addScaledVector(nWorld, -vn);
      ballVel.addScaledVector(tangential, -0.15); // rozamiento
    }
    return true;
  };

  const spinAxis = new THREE.Vector3();
  const stepBall = (t, dt) => {
    if (phase === "waiting") {
      if (t < LAUNCH_AT) return;
      // lanza la pelota contra la cara de la pala
      ballPos.set(-75, 18, 70);
      ballVel.subVectors(IMPACT, ballPos).divideScalar(FLIGHT);
      ball.visible = true;
      phase = "flight";
    }

    const motion = reduceMotion ? 0 : 1;
    // sitio de la pelota: tocando la cara del logo,
    // más la altura del bote (parábola, como una pelota que cae por gravedad)
    const s = stage.scale.x;
    const ph = (t % HOP_T) / HOP_T;
    const hop = 4 * HOP_H * ph * (1 - ph) * motion;
    const settled = phase === "home" && t - homeAt > 0.6;
    // si giras la pala y su cara se aleja de la cámara, la pelota salta
    // por encima de la cabeza a la cara que se ve
    if (settled && flipAt < 0) {
      const cam = racket.worldToLocal(v3.c.copy(camera.position)).normalize();
      if (cam.z * side < -0.25) { side = -side; flipAt = t; }
    }
    const faceZ = HALF_T + (BALL_R + 0.05 + hop) / s;
    let bx = 3 + Math.sin(t * 0.9) * 1.5 * motion, by = 7 + Math.cos(t * 0.7) * 1.5 * motion, bz = side * faceZ;
    if (flipAt >= 0) {
      const u = Math.min((t - flipAt) / FLIP_T, 1);
      const e = u * u * (3 - 2 * u);
      bz = THREE.MathUtils.lerp(-side * faceZ, side * faceZ, e);
      by = THREE.MathUtils.lerp(by, HEAD_TOP + (BALL_R + 3) / s, Math.sqrt(Math.sin(Math.PI * u)));
      if (u >= 1) flipAt = -1;
    }
    homeLocal.set(bx, by, bz);
    const home = v3.home.copy(racket.localToWorld(homeLocal));

    // ya asentada: la pelota va con la pala aunque se gire rápido
    if (settled) {
      ballVel.subVectors(home, ballPos).divideScalar(Math.max(dt, 1e-3));
      ballPos.copy(home);
    } else {
    const steps = Math.max(2, Math.ceil(dt * 180)), h = dt / steps; // pasos cortos: la pelota nunca atraviesa la pala
    for (let i = 0; i < steps; i++) {
      if (phase === "home") {
        // muelle suave que devuelve la pelota a su sitio
        ballVel.addScaledVector(v3.a.copy(home).sub(ballPos), 160 * h);
        ballVel.multiplyScalar(1 - 16 * h);
      }
      if (ballVel.length() > 260) ballVel.setLength(260);
      ballPos.addScaledVector(ballVel, h);
      if (collide(h) && phase === "flight") { phase = "home"; homeAt = t; }
    }
    }
    if (phase === "flight" && t > LAUNCH_AT + FLIGHT * 2.5) { phase = "home"; homeAt = t; }

    ball.position.copy(ballPos);
    // giro de la pelota según su velocidad
    const speed = ballVel.length();
    if (speed > 0.5) {
      spinAxis.set(ballVel.y, -ballVel.x, 0).normalize();
      ball.rotateOnWorldAxis(spinAxis, (speed * dt) / BALL_R * 0.6);
    }
    ball.rotation.y += 0.006 * motion;
  };

  /* ---------- Bucle ---------- */
  // El tiempo solo avanza mientras la pala está en pantalla: la entrada
  // (giro + golpe de la pelota) se ve cuando el visitante llega a la sección.
  const clock = new THREE.Clock();
  let visible = false, started = false, t = 0;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (entry.intersectionRatio >= 0.35) started = true;
    clock.getDelta();
  }, { threshold: [0, 0.35] }).observe(host);

  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible || !started) return;
    const dt = Math.min(clock.getDelta(), 1 / 15);
    t += dt;

    if (!dragging) { userY += velY; velY *= 0.94; }
    prevMatrix.copy(racket.matrixWorld);
    poseRacket(t);
    stepBall(t, dt);

    renderer.render(scene, camera);
  };
  tick();
  };
  // El 3D se prepara cuando el navegador está libre después de cargar la página,
  // o antes si el visitante se acerca a esta sección: así la página carga rápido.
  let booted = false;
  const bootOnce = () => { if (!booted) { booted = true; boot(); } };
  const near = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { near.disconnect(); bootOnce(); }
  }, { rootMargin: "400px 0px" });
  near.observe(host);
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1));
  const later = () => setTimeout(() => idle(bootOnce, { timeout: 2500 }), DELAY);
  if (document.readyState === "complete") later(); else window.addEventListener("load", later);
})();
