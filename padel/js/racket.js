/* =========================================================
   Pala de pádel en 3D (Three.js)
   Personaliza la pala en el bloque CONFIG.
   ========================================================= */
(() => {
  const CONFIG = {
    iniciales: "MP",
    nombre: "MATÍAS PEREIRA",
    colores: { cara: "#E6FF1A", negro: "#000000", gris: "#1C1C1C", pelota: "#E6FF1A" },
  };

  const host = document.getElementById("racket-3d");
  if (!host || !window.THREE) return;
  const THREE = window.THREE;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    return; // Sin WebGL: la portada se queda solo con el texto
  }
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.NoToneMapping;
  host.appendChild(renderer.domElement);
  host.classList.add("is-ready");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 600);

  /* ---------- Entorno de luz (reflejos tipo estudio) ---------- */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(
    new THREE.BoxGeometry(100, 100, 100),
    new THREE.MeshBasicMaterial({ color: 0x151515, side: THREE.BackSide })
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
  softbox(40, 20, [-30, 35, 30], 2.2);
  softbox(15, 60, [45, 0, 10], 1.4);
  softbox(30, 10, [0, -40, 30], 0.6, [0.9, 1, 0.3]);
  scene.environment = pmrem.fromScene(envScene, 0.03).texture;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x000000, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(-30, 40, 60);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xe6ff1a, 1.3);
  rim.position.set(40, 10, -40);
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

  // Agujeros de la cara, dejando libre la zona del logo
  const poly = outline.getPoints(60);
  const insidePoly = (x, y) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  };
  const edgeDist = (x, y) => {
    let d = Infinity;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      if (!dx && !dy) continue; // puntos repetidos
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
      d = Math.min(d, Math.hypot(x - (a.x + t * dx), y - (a.y + t * dy)));
    }
    return d;
  };
  const logoZone = (x, y) => (x * x) / (9.6 * 9.6) + ((y + 6.6) * (y + 6.6)) / (5.4 * 5.4) < 1;
  const HOLE_R = 0.82;
  for (let row = 0, y = 13.6; y > -12.6; row++, y -= 2.05) {
    for (let x = -12 + (row % 2) * 1.2; x <= 12; x += 2.4) {
      if (insidePoly(x, y) && edgeDist(x, y) > 2.3 && !logoZone(x, y)) {
        const h = new THREE.Path();
        h.absarc(x, y, HOLE_R, 0, Math.PI * 2, true);
        outline.holes.push(h);
      }
    }
  }

  const DEPTH = 3;
  const faceGeo = new THREE.ExtrudeGeometry(outline, {
    depth: DEPTH, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 0.35, bevelSegments: 4, curveSegments: 14,
  });
  faceGeo.translate(0, 0, -DEPTH / 2);

  // Invierte la textura de la cara trasera para que el logo no salga en espejo
  {
    const pos = faceGeo.attributes.position, uv = faceGeo.attributes.uv;
    const caps = faceGeo.groups[0];
    for (let i = caps.start; i < caps.start + caps.count; i++) {
      if (pos.getZ(i) < 0) uv.setX(i, -uv.getX(i));
    }
    uv.needsUpdate = true;
  }

  /* ---------- Gráfico de la cara (canvas) ---------- */
  const B = { xmin: -13.4, xmax: 13.4, ymin: -26.4, ymax: 16.4 };
  const W = 640, H = Math.round(W * (B.ymax - B.ymin) / (B.xmax - B.xmin));
  const S = W / (B.xmax - B.xmin);
  const X = (x) => (x - B.xmin) * S;
  const Y = (y) => (B.ymax - y) * S;
  const faceCanvas = document.createElement("canvas");
  faceCanvas.width = W;
  faceCanvas.height = H;
  const C = CONFIG.colores;

  const drawFace = () => {
    const g = faceCanvas.getContext("2d");
    // Cara amarilla: los agujeros dejan ver el fondo negro
    g.fillStyle = C.cara;
    g.fillRect(0, 0, W, H);

    // Tejido de carbono
    g.fillStyle = "rgba(0,0,0,0.045)";
    for (let y = 0; y < H; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < W; x += 16) g.fillRect(x, y, 8, 8);

    // Franjas diagonales
    [[-2.4, 3.2, C.negro], [1.6, 1.2, C.negro], [3.7, 0.45, C.negro]].forEach(([y0, t, color]) => {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(X(-14), Y(y0));
      g.lineTo(X(14), Y(y0 + 10));
      g.lineTo(X(14), Y(y0 + 10 + t));
      g.lineTo(X(-14), Y(y0 + t));
      g.closePath();
      g.fill();
    });

    // Monograma y nombre
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    if ("fontStretch" in g) g.fontStretch = "extra-condensed";
    g.fillStyle = C.negro;
    g.font = `800 ${Math.round(6.4 * S)}px Archivo, sans-serif`;
    g.fillText(CONFIG.iniciales, X(0), Y(-8.4));
    g.font = `700 ${Math.round(1.05 * S)}px Archivo, sans-serif`;
    if ("letterSpacing" in g) g.letterSpacing = "3px";
    g.fillText(CONFIG.nombre, X(0), Y(-10.3));
    if ("letterSpacing" in g) g.letterSpacing = "0px";

    // Detalle en el puente
    g.fillStyle = C.negro;
    g.fillRect(X(-3), Y(-23.6), X(3) - X(-3), 0.5 * S);
  };
  drawFace();

  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.encoding = THREE.sRGBEncoding;
  faceTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  faceTex.repeat.set(1 / (B.xmax - B.xmin), 1 / (B.ymax - B.ymin));
  faceTex.offset.set(-B.xmin / (B.xmax - B.xmin), -B.ymin / (B.ymax - B.ymin));

  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load("800 64px Archivo"),
      document.fonts.load("700 24px Archivo"),
    ]).then(() => { drawFace(); faceTex.needsUpdate = true; }).catch(() => {});
  }

  const faceMat = new THREE.MeshPhysicalMaterial({
    map: faceTex, roughness: 0.4, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12,
  });
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a0a0a, roughness: 0.28, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.15,
  });
  const accentMat = new THREE.MeshPhysicalMaterial({ color: C.pelota, roughness: 0.35, clearcoat: 0.6 });

  /* ---------- Mango, tapón y cordón ---------- */
  const gripCanvas = document.createElement("canvas");
  gripCanvas.width = gripCanvas.height = 256;
  {
    const g = gripCanvas.getContext("2d");
    g.fillStyle = C.gris;
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(230,255,26,0.35)";
    g.lineWidth = 6;
    for (let i = -256; i < 512; i += 32) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 256, 256);
      g.stroke();
    }
  }
  const gripTex = new THREE.CanvasTexture(gripCanvas);
  gripTex.encoding = THREE.sRGBEncoding;
  gripTex.wrapS = gripTex.wrapT = THREE.RepeatWrapping;
  gripTex.repeat.set(2, 3);
  const gripMat = new THREE.MeshStandardMaterial({ map: gripTex, roughness: 0.85 });

  const racket = new THREE.Group();
  racket.add(new THREE.Mesh(faceGeo, [faceMat, frameMat]));

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.25, 1.2, 24), accentMat);
  collar.position.y = -26.4;
  collar.scale.z = 0.9;
  racket.add(collar);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.9, 13.4, 8, 1), gripMat);
  grip.position.y = -33.6;
  grip.scale.z = 0.85;
  racket.add(grip);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 1.1, 24), frameMat);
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
  racket.add(new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 90, 0.32, 8, true), accentMat));

  racket.position.y = 14; // centra la pala en su eje de giro

  const spin = new THREE.Group(); // grupo que gira
  spin.add(racket);
  const stage = new THREE.Group(); // grupo que flota
  stage.add(spin);
  scene.add(stage);

  /* ---------- Pelota ---------- */
  const BALL_R = 3.4;
  const ball = new THREE.Group();
  ball.add(new THREE.Mesh(
    new THREE.SphereGeometry(BALL_R, 48, 32),
    new THREE.MeshPhysicalMaterial({ color: C.pelota, roughness: 0.8, sheen: 0.6, sheenColor: new THREE.Color(0xf6ff9a), sheenRoughness: 0.6 })
  ));
  class Seam extends THREE.Curve {
    getPoint(t, target = new THREE.Vector3()) {
      const a = 0.75, b = 0.25, u = t * Math.PI * 2;
      return target.set(
        a * Math.cos(u) + b * Math.cos(3 * u),
        a * Math.sin(u) - b * Math.sin(3 * u),
        2 * Math.sqrt(a * b) * Math.sin(2 * u)
      ).multiplyScalar(BALL_R * 1.004);
    }
  }
  ball.add(new THREE.Mesh(
    new THREE.TubeGeometry(new Seam(), 200, 0.09, 6, true),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 })
  ));
  scene.add(ball);

  /* ---------- Sombra suave ---------- */
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  {
    const g = shadowCanvas.getContext("2d");
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(230,255,26,0.18)");
    r.addColorStop(1, "rgba(230,255,26,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  }
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 34),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -38, 0);
  scene.add(shadow);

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
    velY = dx * 0.012;
    userY += velY;
  });
  const endDrag = () => { dragging = false; };
  host.addEventListener("pointerup", endDrag);
  host.addEventListener("pointercancel", endDrag);
  host.addEventListener("pointerleave", () => { mx = my = 0; });
  host.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { velY = -0.12; e.preventDefault(); }
    if (e.key === "ArrowRight") { velY = 0.12; e.preventDefault(); }
  });

  /* ---------- Animación ---------- */
  const REST = { x: 0.1, y: -0.5, z: -0.3 };
  const BALL_REST = new THREE.Vector3(17, 15, 6);
  const BALL_FROM = new THREE.Vector3(-80, -25, 30);
  const INTRO = reduceMotion ? 0 : 1.9;
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);
  const clock = new THREE.Clock();
  let visible = true;

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) clock.getDelta();
  }).observe(host);

  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = clock.getElapsedTime();
    const motion = reduceMotion ? 0 : 1;

    // Entrada: la pala gira hasta su posición y la pelota llega volando
    const k = INTRO ? easeOut(Math.min(t / INTRO, 1)) : 1;
    const kb = INTRO ? easeOut(Math.min(Math.max((t - 0.35) / (INTRO - 0.35), 0), 1)) : 1;

    if (!dragging) { userY += velY; velY *= 0.94; }
    pmx += (mx - pmx) * 0.05;
    pmy += (my - pmy) * 0.05;

    spin.rotation.set(
      REST.x + pmy * 0.15 + Math.sin(t * 0.8) * 0.04 * motion,
      REST.y - (1 - k) * Math.PI * 2.5 + userY + pmx * 0.3 + Math.sin(t * 0.55) * 0.2 * motion,
      REST.z
    );
    stage.position.y = (1 - k) * -18 + Math.sin(t * 1.1) * 1.2 * motion;
    stage.scale.setScalar(0.7 + 0.3 * k);

    ball.position.lerpVectors(BALL_FROM, BALL_REST, kb);
    ball.position.y += Math.sin(kb * Math.PI) * 22; // arco de la parábola
    ball.position.x += Math.sin(t * 1.3 + 1) * 1.4 * motion;
    ball.position.y += Math.cos(t * 1.05) * 1.8 * motion;
    ball.rotation.x += 0.012 * motion + (1 - kb) * 0.2;
    ball.rotation.y += 0.008 * motion;

    const lift = stage.position.y;
    shadow.scale.setScalar(1 - lift * 0.015);
    shadow.material.opacity = 0.9 - lift * 0.03;

    renderer.render(scene, camera);
  };
  tick();
})();
