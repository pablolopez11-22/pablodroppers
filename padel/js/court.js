/* =========================================================
   Pista de pádel en 3D (Three.js) — sección "Así entrenamos"
   - Pista a escala (10 × 20 m) con cristales, malla, red y líneas
   - Ejercicios animados: la bola sigue su trayectoria real (botes,
     rebote en el cristal, paso por encima de la red) y los jugadores
     se colocan en cada golpe
   - Arrastra (o usa las flechas) para girar la pista
   ========================================================= */
(() => {
  const host = document.getElementById("court-3d");
  if (!host || !window.THREE) return;
  const THREE = window.THREE;
  const DELAY = 1800;
  const boot = () => {

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    return; // sin WebGL: se quedan los textos de los ejercicios
  }
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.prepend(renderer.domElement);
  host.classList.add("is-ready");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);

  /* ---------- Luces de pabellón ---------- */
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x0a0f1e, 0.7));
  const sun = new THREE.DirectionalLight(0xffffff, 1.25);
  sun.position.set(7, 16, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 });
  sun.shadow.bias = -0.0008;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xbfd2ff, 0.45);
  rim.position.set(-9, 7, -8);
  scene.add(rim);

  const court = new THREE.Group();
  scene.add(court);

  /* ---------- Texturas dibujadas en canvas ---------- */
  const canvasTex = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  };
  // césped azul con grano
  const turf = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = "#1745b0";
    g.fillRect(0, 0, w, h);
    const img = g.getImageData(0, 0, w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 26;
      img.data[i] += n * 0.5; img.data[i + 1] += n * 0.7; img.data[i + 2] += n;
    }
    g.putImageData(img, 0, 0);
  });
  // malla metálica
  const fenceImg = (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = "rgba(210,218,228,.75)";
    g.lineWidth = 2;
    g.strokeRect(1, 1, w - 2, h - 2);
  };
  const fenceTex = (wM, hM) => {
    const t = canvasTex(32, 32, fenceImg);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(wM * 5, hM * 5);
    return t;
  };
  // red
  const netTex = canvasTex(64, 16, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = "rgba(235,238,242,.8)";
    g.lineWidth = 1.5;
    for (let x = 0; x <= w; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  });
  netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping;
  netTex.repeat.set(18, 2);

  /* ---------- Suelo y líneas ---------- */
  const flat = (w, d, mat, y = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    m.receiveShadow = true;
    court.add(m);
    return m;
  };
  flat(12.4, 22.4, new THREE.MeshStandardMaterial({ color: 0x03060d, roughness: 1 }), -0.01);
  flat(10, 20, new THREE.MeshStandardMaterial({ map: turf, roughness: 0.95 }));
  const lineMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, emissive: 0x333333 });
  [-6.95, 6.95].forEach((z) => { flat(10, 0.05, lineMat, 0.004).position.z = z; });
  flat(0.05, 13.9, lineMat, 0.004);

  /* ---------- Red ---------- */
  const metal = new THREE.MeshStandardMaterial({ color: 0x1b1f26, metalness: 0.7, roughness: 0.35 });
  const net = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 0.86),
    new THREE.MeshStandardMaterial({ map: netTex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, color: 0x9aa3ad })
  );
  net.position.y = 0.45;
  court.add(net);
  const band = new THREE.Mesh(new THREE.BoxGeometry(10, 0.05, 0.03), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  band.position.y = 0.88;
  band.castShadow = true;
  court.add(band);
  [-5.05, 5.05].forEach((x) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 12), metal);
    p.position.set(x, 0.475, 0);
    court.add(p);
  });

  /* ---------- Cristales, malla y postes ---------- */
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8ecff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0,
    side: THREE.DoubleSide, depthWrite: false,
  });
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xe3e8ee, transparent: true, opacity: 0.55 });
  const panel = (w, h, x, y, z, rotY, mat, edges) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    court.add(m);
    if (edges) {
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      l.position.copy(m.position);
      l.rotation.copy(m.rotation);
      court.add(l);
    }
    return m;
  };
  const fenceMat = (w, h) => new THREE.MeshBasicMaterial({
    map: fenceTex(w, h), transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false,
  });
  const post = (x, z, h) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.08), metal);
    p.position.set(x, h / 2, z);
    court.add(p);
  };

  [-1, 1].forEach((s) => {
    // fondo: 5 cristales de 2 m y malla encima
    for (let i = 0; i < 5; i++) panel(2, 3, -4 + i * 2, 1.5, s * 10, 0, glassMat, true);
    panel(10, 1, 0, 3.5, s * 10, 0, fenceMat(10, 1), false);
    for (let i = 0; i <= 5; i++) post(-5 + i * 2, s * 10, 4);
    // laterales: cristal de 3 m y de 2 m en cada esquina, malla en el centro
    [-1, 1].forEach((xs) => {
      const x = xs * 5;
      panel(2, 3, x, 1.5, s * 9, Math.PI / 2, glassMat, true);
      panel(2, 2, x, 1, s * 7, Math.PI / 2, glassMat, true);
      panel(2, 1, x, 3.5, s * 9, Math.PI / 2, fenceMat(2, 1), false);
      panel(2, 2, x, 3, s * 7, Math.PI / 2, fenceMat(2, 2), false);
      post(x, s * 8, 4);
      post(x, s * 6, 4);
    });
  });
  [-1, 1].forEach((xs) => {
    panel(12, 3, xs * 5, 1.5, 0, Math.PI / 2, fenceMat(12, 3), false);
    [-4, -2, 0, 2, 4].forEach((z) => post(xs * 5, z, 3));
  });

  /* ---------- Jugadores ---------- */
  const makePlayer = (color, metalness) => {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.3 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.75, 6, 16), mat);
    body.position.y = 0.6;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), mat);
    head.position.y = 1.36;
    const paddle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 24), new THREE.MeshStandardMaterial({ color: 0x15171b, metalness: 0.4, roughness: 0.5 }));
    paddle.rotation.z = Math.PI / 2;
    paddle.position.set(0.42, 1.0, 0.12);
    [body, head, paddle].forEach((m) => { m.castShadow = true; g.add(m); });
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.36, 0.44, 40),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.012;
    g.add(ring);
    g.scale.setScalar(1.25); // algo más grandes que la escala real, para que se distingan
    court.add(g);
    return g;
  };
  const student = makePlayer(0xe6eaef, 0.75); // tú: plata
  const coach = makePlayer(0xeebf11, 0.55);   // Matías: dorado

  /* ---------- Bola, estela y botes ---------- */
  const BALL_R = 0.16; // un poco más grande que la real para que se vea
  const ballMat = new THREE.MeshStandardMaterial({ color: 0xded605, emissive: 0x4a4700, roughness: 0.55 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 24, 16), ballMat);
  ball.castShadow = true;
  court.add(ball);

  const TRAIL = 22;
  const trail = new THREE.InstancedMesh(
    new THREE.SphereGeometry(BALL_R * 0.7, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xf4f57a, transparent: true, opacity: 0.45, depthWrite: false }),
    TRAIL
  );
  court.add(trail);
  const trailPts = [];
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3();

  const rings = [];
  for (let i = 0; i < 4; i++) {
    const r = new THREE.Mesh(
      new THREE.RingGeometry(0.12, 0.17, 32),
      new THREE.MeshBasicMaterial({ color: 0xf4f57a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
    );
    r.rotation.x = -Math.PI / 2;
    r.position.y = 0.015;
    r.userData.age = 9;
    court.add(r);
    rings.push(r);
  }
  let ringIdx = 0;
  const bounceAt = (x, z) => {
    const r = rings[ringIdx++ % rings.length];
    r.position.x = x; r.position.z = z;
    r.userData.age = 0;
  };

  /* ---------- Ejercicios ----------
     Coordenadas en metros: x = ancho (−5…5), z = largo (−10…10, red en z = 0),
     y = altura. Tu lado es z > 0; Matías está en z < 0.
     Cada tramo: a → b, h = altura extra del arco, d = duración (s),
     S / C = hacia dónde se mueven el alumno y Matías durante el tramo. */
  const DRILLS = {
    pared: [
      { a: [-1.2, 0.9, -7.6], b: [1.8, 0.05, 6.8], h: 2.2, d: 1.1, S: [2.2, 8.6], C: [-1.0, -7.9] },
      { a: [1.8, 0.05, 6.8], b: [2.0, 1.5, 9.94], h: 0.5, d: 0.55, S: [2.1, 8.8] },
      { a: [2.0, 1.5, 9.94], b: [2.1, 0.85, 8.3], h: 0.2, d: 0.45, S: [2.1, 8.75] },
      { a: [2.1, 0.85, 8.3], b: [-1.6, 0.05, -5.5], h: 1.8, d: 1.2, S: [1.4, 7.8] },
      { a: [-1.6, 0.05, -5.5], b: [-1.2, 0.9, -7.6], h: 0.5, d: 0.55, C: [-1.0, -7.9] },
    ],
    bandeja: [
      { a: [-1.5, 1.0, -8.6], b: [1.4, 2.1, 4.4], h: 5.5, d: 1.6, S: [1.6, 4.9], C: [-1.3, -8.9] },
      { a: [1.4, 2.1, 4.4], b: [-2.6, 0.05, -6.8], h: 0.5, d: 0.9, S: [1.2, 3.1] },
      { a: [-2.6, 0.05, -6.8], b: [-1.5, 1.0, -8.6], h: 0.6, d: 0.6, C: [-1.3, -8.9] },
    ],
    volea: [
      { a: [1.0, 1.0, -2.5], b: [-1.1, 1.05, 2.3], h: 0.35, d: 0.55, S: [-1.2, 2.6], C: [1.0, -2.8] },
      { a: [-1.1, 1.05, 2.3], b: [0.6, 0.95, -2.6], h: 0.35, d: 0.55, C: [0.7, -2.9] },
      { a: [0.6, 0.95, -2.6], b: [-0.3, 1.0, 2.4], h: 0.3, d: 0.5, S: [-0.4, 2.7] },
      { a: [-0.3, 1.0, 2.4], b: [1.0, 1.0, -2.5], h: 0.35, d: 0.55, C: [1.0, -2.8], S: [-1.2, 2.6] },
    ],
    globo: [
      { a: [0.5, 0.8, 7.6], b: [1.6, 0.05, -7.6], h: 6.5, d: 1.9, S: [0.4, 8.0], C: [1.4, -8.7] },
      { a: [1.6, 0.05, -7.6], b: [1.9, 1.4, -9.94], h: 0.5, d: 0.5 },
      { a: [1.9, 1.4, -9.94], b: [1.6, 0.9, -8.3], h: 0.2, d: 0.45, C: [1.5, -8.75] },
      { a: [1.6, 0.9, -8.3], b: [0.3, 0.05, 6.2], h: 2.2, d: 1.3, C: [-0.5, -3.0] },
      { a: [0.3, 0.05, 6.2], b: [0.5, 0.8, 7.6], h: 0.6, d: 0.5, S: [0.4, 8.0] },
    ],
  };
  const START = {
    pared: { S: [2.0, 8.4], C: [-1.0, -7.9] },
    bandeja: { S: [1.2, 3.1], C: [-1.3, -8.9] },
    volea: { S: [-1.2, 2.6], C: [1.0, -2.8] },
    globo: { S: [0.4, 8.0], C: [-0.5, -3.0] },
  };
  const order = Object.keys(DRILLS);

  const ballAt = (seg, u, out) => {
    const { a, b, h } = seg;
    return out.set(
      a[0] + (b[0] - a[0]) * u,
      a[1] + (b[1] - a[1]) * u + 4 * h * u * (1 - u),
      a[2] + (b[2] - a[2]) * u
    );
  };

  // trayectoria completa en línea discontinua, como en una pizarra táctica
  const pathMat = new THREE.LineDashedMaterial({ color: 0xded605, dashSize: 0.25, gapSize: 0.18, transparent: true, opacity: 0.4 });
  let pathLine = null;
  const buildPath = (name) => {
    if (pathLine) { court.remove(pathLine); pathLine.geometry.dispose(); }
    const pts = [], v = new THREE.Vector3();
    DRILLS[name].forEach((seg) => {
      for (let i = 0; i <= 24; i++) pts.push(ballAt(seg, i / 24, v).clone());
    });
    pathLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), pathMat);
    pathLine.computeLineDistances();
    court.add(pathLine);
  };

  /* ---------- Estado del ejercicio ---------- */
  let drill = "pared", segIdx = 0, segT = 0, loops = 0, userPicked = false;
  const sTarget = new THREE.Vector2(), cTarget = new THREE.Vector2();
  const setTargets = () => {
    const seg = DRILLS[drill][segIdx];
    if (seg.S) sTarget.set(seg.S[0], seg.S[1]);
    if (seg.C) cTarget.set(seg.C[0], seg.C[1]);
  };
  const buttons = Array.from(document.querySelectorAll("[data-drill]"));
  const titleEl = document.getElementById("drill-title");
  const textEl = document.getElementById("drill-text");
  const selectDrill = (name, byUser) => {
    if (!DRILLS[name]) return;
    drill = name; segIdx = 0; segT = 0; loops = 0;
    if (byUser) userPicked = true;
    const st = START[name];
    sTarget.set(st.S[0], st.S[1]);
    cTarget.set(st.C[0], st.C[1]);
    setTargets();
    trailPts.length = 0;
    buildPath(name);
    buttons.forEach((b) => {
      const on = b.dataset.drill === name;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
      if (on && titleEl && textEl) { titleEl.textContent = b.dataset.title || b.textContent; textEl.textContent = b.dataset.text || ""; }
    });
  };
  buttons.forEach((b) => b.addEventListener("click", () => selectDrill(b.dataset.drill, true)));
  selectDrill("pared", false);
  student.position.set(sTarget.x, 0, sTarget.y);
  coach.position.set(cTarget.x, 0, cTarget.y);

  /* ---------- Cámara: encuadre e interacción ---------- */
  const target = new THREE.Vector3(0, 0.6, 0);
  let fitDist = 30;
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    fitDist = Math.max(12.2 / tan, 11.8 / (tan * camera.aspect));
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host);
  resize();

  let userAz = 0, velAz = 0, dragging = false, lastX = 0;
  host.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    dragging = true; lastX = e.clientX; velAz = 0;
    host.setPointerCapture(e.pointerId);
  });
  host.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    velAz = THREE.MathUtils.clamp(dx * -0.008, -0.12, 0.12);
    userAz += velAz;
  });
  const endDrag = () => { dragging = false; };
  host.addEventListener("pointerup", endDrag);
  host.addEventListener("pointercancel", endDrag);
  host.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { velAz = 0.08; e.preventDefault(); }
    if (e.key === "ArrowRight") { velAz = -0.08; e.preventDefault(); }
  });

  const INTRO = reduceMotion ? 0 : 2.6;
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const placeCamera = (t) => {
    const k = INTRO ? ease(Math.min(t / INTRO, 1)) : 1;
    const az = 0.55 + userAz + (reduceMotion ? 0 : Math.sin(t * 0.18) * 0.16) - (1 - k) * 1.2;
    const el = THREE.MathUtils.lerp(1.42, 0.6, k);
    const dist = fitDist * THREE.MathUtils.lerp(1.35, 1, k);
    camera.position.set(
      target.x + dist * Math.sin(az) * Math.cos(el),
      target.y + dist * Math.sin(el),
      target.z + dist * Math.cos(az) * Math.cos(el)
    );
    camera.lookAt(target);
  };

  /* ---------- Animación ---------- */
  const v = new THREE.Vector3();
  const face = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const stepDrill = (dt) => {
    const segs = DRILLS[drill];
    let seg = segs[segIdx];
    segT += dt;
    while (segT >= seg.d) {
      segT -= seg.d;
      if (seg.b[1] < 0.1) bounceAt(seg.b[0], seg.b[2]);
      segIdx = (segIdx + 1) % segs.length;
      if (segIdx === 0) {
        loops++;
        // si nadie ha elegido, cambia de ejercicio cada 2 repeticiones
        if (!userPicked && loops >= 2) {
          selectDrill(order[(order.indexOf(drill) + 1) % order.length], false);
          return;
        }
      }
      seg = segs[segIdx];
      setTargets();
    }
    ballAt(seg, segT / seg.d, v);
    ball.position.copy(v).setY(Math.max(v.y, BALL_R));
    ball.rotation.x += dt * 14;

    // jugadores: corren hacia su sitio y miran la bola
    const k = Math.min(1, dt * 3.2);
    student.position.x += (sTarget.x - student.position.x) * k;
    student.position.z += (sTarget.y - student.position.z) * k;
    coach.position.x += (cTarget.x - coach.position.x) * k;
    coach.position.z += (cTarget.y - coach.position.z) * k;
    face(student, ball.position.x, ball.position.z);
    face(coach, ball.position.x, ball.position.z);

    // estela
    trailPts.unshift(ball.position.clone());
    if (trailPts.length > TRAIL) trailPts.pop();
    for (let i = 0; i < TRAIL; i++) {
      const p = trailPts[i] || ball.position;
      const s = trailPts[i] ? 1 - i / TRAIL : 0;
      tmpS.setScalar(s);
      tmpM.compose(p, tmpQ, tmpS);
      trail.setMatrixAt(i, tmpM);
    }
    trail.instanceMatrix.needsUpdate = true;

    rings.forEach((r) => {
      r.userData.age += dt;
      const a = r.userData.age;
      r.scale.setScalar(1 + a * 6);
      r.material.opacity = Math.max(0, 0.9 - a * 1.4);
    });
  };

  if (reduceMotion) {
    // sin animación: bola quieta a mitad del primer golpe
    ballAt(DRILLS[drill][0], 0.5, v);
    ball.position.copy(v);
  }

  /* ---------- Bucle: solo mientras la pista se ve ---------- */
  const clock = new THREE.Clock();
  let visible = false, started = false, t = 0;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (entry.intersectionRatio >= 0.3) started = true;
    clock.getDelta();
  }, { threshold: [0, 0.3] }).observe(host);

  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible || !started) return;
    const dt = Math.min(clock.getDelta(), 1 / 15);
    t += dt;
    if (!dragging) { userAz += velAz; velAz *= 0.93; }
    placeCamera(t);
    if (!reduceMotion) stepDrill(dt);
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
