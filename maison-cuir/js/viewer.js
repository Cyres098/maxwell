/* =============================================================
   360° hero product viewer — a classy quilted flap bag with a
   gold chain, rendered in Three.js with environment reflections
   so it reads as real, premium leather + polished gold.
   Draggable + auto-rotating, pauses when off-screen, scales down
   on mobile, and honours reduced-motion.

   Swap buildBag() for a GLTFLoader pointed at a scanned model
   when a real 3D scan of the shop's bag is available.
   ============================================================= */
(function () {
  const mount = document.getElementById('viewer-canvas');
  const loadingEl = document.getElementById('viewer-loading');
  const hintEl = document.getElementById('viewer-hint');
  if (!mount || typeof THREE === 'undefined') {
    if (loadingEl) loadingEl.textContent = '';
    return;
  }

  const isMobile = window.matchMedia('(max-width: 760px)').matches;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scene = new THREE.Scene();
  const w = mount.clientWidth, h = mount.clientHeight;
  const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
  camera.position.set(0, 0.35, 8);

  const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if ('outputEncoding' in renderer) renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  mount.appendChild(renderer.domElement);

  // ---- Studio environment (for reflections on leather + gold) ----
  function envTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#2b2b33'); g.addColorStop(0.42, '#d8d3c8');
    g.addColorStop(0.5, '#ffffff'); g.addColorStop(0.58, '#cfc9bd'); g.addColorStop(1.0, '#15120e');
    x.fillStyle = g; x.fillRect(0, 0, 512, 256);
    const warm = x.createRadialGradient(150, 80, 8, 150, 80, 170);
    warm.addColorStop(0, 'rgba(255,228,186,0.85)'); warm.addColorStop(1, 'rgba(255,228,186,0)');
    x.fillStyle = warm; x.fillRect(0, 0, 512, 256);
    const t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    return t;
  }
  let envMap = null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    envMap = pmrem.fromEquirectangular(envTexture()).texture;
    scene.environment = envMap;
  } catch (e) { /* reflections optional */ }

  // ---- Diamond-quilt bump map for the leather ----
  function quiltTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#3d3d3d'; x.lineWidth = 7; x.lineCap = 'round';
    const step = 64;
    for (let i = -256; i <= 256; i += step) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.stroke(); }
    for (let i = -256; i <= 256; i += step) { x.beginPath(); x.moveTo(i, 256); x.lineTo(i + 256, 0); x.stroke(); }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
    return t;
  }
  const quilt = quiltTexture();

  // ---- Lighting: soft key + warm rim, gallery mood ----
  scene.add(new THREE.HemisphereLight(0xf3ece0, 0x0a0908, 0.5));
  const key = new THREE.DirectionalLight(0xffe9cf, 1.6);
  key.position.set(4, 6, 5); key.castShadow = true;
  key.shadow.mapSize.set(isMobile ? 512 : 1024, isMobile ? 512 : 1024); key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xd8b98a, 0.9);
  rim.position.set(-5, 3, -4); scene.add(rim);

  // ---- Materials ----
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x0b0b0d, roughness: 0.42, metalness: 0.12,
    bumpMap: quilt, bumpScale: 0.02, envMapIntensity: 0.9,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1.0, roughness: 0.26, envMapIntensity: 1.15 });

  // ---- Helpers ----
  function roundedBox(width, height, depth, radius, mat) {
    const shape = new THREE.Shape();
    const x = -width / 2, y = -height / 2;
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 4, steps: 1 });
    geo.center();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  // ---- Build the quilted flap bag ----
  const bag = new THREE.Group();

  const body = roundedBox(3.4, 2.15, 1.2, 0.4, leatherMat);
  bag.add(body);

  // Front flap covering the top ~55%
  const flap = roundedBox(3.32, 1.25, 0.14, 0.32, leatherMat);
  flap.position.set(0, 0.45, 0.66);
  flap.rotation.x = -0.05;
  bag.add(flap);

  // Rounded side caps so it doesn't look boxy
  const capGeo = new THREE.CircleGeometry(0.62, 28);
  [-1.72, 1.72].forEach((x, i) => {
    const cap = new THREE.Mesh(capGeo, leatherMat);
    cap.position.set(x, 0, 0); cap.rotation.y = i ? -Math.PI / 2 : Math.PI / 2;
    bag.add(cap);
  });

  // Gold turn-lock clasp on the flap
  const claspPlate = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, 0.12), goldMat);
  claspPlate.position.set(0, -0.02, 0.78); claspPlate.castShadow = true; bag.add(claspPlate);
  const claspBar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.16), goldMat);
  claspBar.position.set(0, -0.02, 0.8); claspBar.rotation.z = Math.PI / 4; bag.add(claspBar);

  // Gold chain strap arcing over the top
  const linkGeo = new THREE.TorusGeometry(0.13, 0.038, 10, 22);
  const N = 22;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const link = new THREE.Mesh(linkGeo, goldMat);
    link.position.set(-1.5 + 3.0 * t, 0.95 + Math.sin(t * Math.PI) * 1.5, 0.15);
    link.rotation.y = (i % 2) ? Math.PI / 2 : 0;
    link.rotation.z = Math.cos(t * Math.PI) * 0.5;
    link.castShadow = true;
    bag.add(link);
  }

  // Small gold feet
  const footGeo = new THREE.SphereGeometry(0.09, 12, 12);
  [[-1.2, -1.12, 0.4], [1.2, -1.12, 0.4], [-1.2, -1.12, -0.4], [1.2, -1.12, -0.4]].forEach((p) => {
    const foot = new THREE.Mesh(footGeo, goldMat); foot.position.set(...p); bag.add(foot);
  });

  bag.rotation.y = -0.5;
  bag.position.y = 0.15;
  scene.add(bag);

  // Soft ground shadow
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.32 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -1.4; ground.receiveShadow = true;
  scene.add(ground);

  // ---- Interaction ----
  let autoRotate = !reduce, dragging = false, lastX = 0, velocity = reduce ? 0 : 0.0035;
  const targetVel = 0.0035;
  const el = renderer.domElement;
  function onDown(clientX) { dragging = true; lastX = clientX; autoRotate = false; if (hintEl) hintEl.style.opacity = '0'; start(); }
  function onMove(clientX) { if (!dragging) return; const dx = clientX - lastX; lastX = clientX; bag.rotation.y += dx * 0.008; velocity = dx * 0.008; }
  function onUp() { dragging = false; setTimeout(() => { autoRotate = !reduce; }, 2200); }
  el.addEventListener('mousedown', (e) => onDown(e.clientX));
  window.addEventListener('mousemove', (e) => onMove(e.clientX));
  window.addEventListener('mouseup', onUp);
  el.addEventListener('touchstart', (e) => onDown(e.touches[0].clientX), { passive: true });
  el.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX), { passive: true });
  el.addEventListener('touchend', onUp);

  // ---- Render loop (only while visible) ----
  let running = false, visible = true;
  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    if (autoRotate) { velocity += (targetVel - velocity) * 0.05; bag.rotation.y += velocity; }
    else if (!dragging) { velocity *= 0.94; bag.rotation.y += velocity; }
    if (!reduce) bag.position.y = 0.15 + Math.sin(Date.now() * 0.0009) * 0.05;
    renderer.render(scene, camera);
    if (reduce && !dragging && Math.abs(velocity) < 0.00015) stop();
  }
  function start() { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(frame); } }
  function stop() { running = false; }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; visible ? start() : stop(); }, { threshold: 0.01 }).observe(mount);
  }
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });

  renderer.render(scene, camera);
  start();
  if (loadingEl) loadingEl.style.display = 'none';

  // ---- Debounced resize ----
  let rt;
  function resize() {
    const nw = mount.clientWidth, nh = mount.clientHeight;
    if (!nw || !nh) return;
    camera.aspect = nw / nh; camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
    if (!running) renderer.render(scene, camera);
  }
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
})();
