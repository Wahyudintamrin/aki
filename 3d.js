/**
 * Aki dalam Aksi 3D - Interactive Three.js Scene
 * Baterai Kendaraan Ringan
 * Depends on: lib/three.min.js, lib/OrbitControls.js, lib/RoundedBoxGeometry.js
 */

(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const canvas = $('d3Canvas');
  const fallback = $('d3Fallback');

  // --------------------------------------------------
  // WEBGL INIT
  // --------------------------------------------------
  if (typeof THREE === 'undefined') {
    fallback.hidden = false;
    const loadEl = $('d3Loading');
    if (loadEl) loadEl.remove();
    return;
  }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (err) {
    fallback.hidden = false;
    console.error('WebGL init failed:', err);
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0C1626);
  scene.fog = new THREE.Fog(0x0C1626, 24, 52);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  camera.position.set(10, 7.5, 12);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.set(0.7, 0.3, 0);
  controls.minDistance = 6;
  controls.maxDistance = 32;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.75;

  // Pantulan studio sederhana agar timbal, tembaga, dan plastik tampak sesuai bahannya
  (function addEnvironment() {
    const env = new THREE.Scene();
    env.background = new THREE.Color(0x14171B);
    [[0, 8, 0, 10, 0xC9CED6], [-9, 3, 2, 6, 0x6E8298], [9, 2, -3, 6, 0x9A8A74], [0, 2, 10, 5, 0x555C66]]
      .forEach(([x, y, z, size, color]) => {
        const panel = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
        panel.position.set(x, y, z);
        panel.lookAt(0, 0, 0);
        env.add(panel);
      });
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(env, 0.04).texture;
    pmrem.dispose();
  })();

  // --------------------------------------------------
  // LIGHTING & FLOOR
  // --------------------------------------------------
  scene.add(new THREE.HemisphereLight(0xD8EBFF, 0x162238, 0.55));

  const keyLight = new THREE.DirectionalLight(0xFFFFFF, 0.95);
  keyLight.position.set(9, 15, 10);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -14;
  keyLight.shadow.camera.right = 14;
  keyLight.shadow.camera.top = 14;
  keyLight.shadow.camera.bottom = -14;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimCool = new THREE.PointLight(0x38BDF8, 0.75, 35);
  rimCool.position.set(-9, 6, -7);
  scene.add(rimCool);

  const rimWarm = new THREE.PointLight(0xF59E0B, 0.55, 30);
  rimWarm.position.set(9, 4, 7);
  scene.add(rimWarm);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshLambertMaterial({ color: 0x132136 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.05;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(46, 46, 0x2B4668, 0x1A2C44);
  grid.position.y = -2.04;
  grid.material.transparent = true;
  grid.material.opacity = 0.45;
  scene.add(grid);

  // --------------------------------------------------
  // HELPERS
  // --------------------------------------------------
  function rounded(w, h, d, r = 0.12) {
    return new THREE.RoundedBoxGeometry(w, h, d, 3, r);
  }
  function stdMat(color, extra = {}) {
    return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.5, metalness: 0.2 }, extra));
  }
  function makeTextSprite(text, accent = '#FACC15') {
    // Satu karakter (+ / -): kanvas persegi agar tidak gepeng
    if (text.length === 1) {
      const sq = document.createElement('canvas');
      sq.width = 96; sq.height = 96;
      const g = sq.getContext('2d');
      g.fillStyle = 'rgba(12, 22, 38, 0.92)'; g.beginPath(); g.arc(48, 48, 44, 0, Math.PI * 2); g.fill();
      g.strokeStyle = accent; g.lineWidth = 5; g.stroke();
      g.fillStyle = '#F8FAFC'; g.fillRect(24, 44, 48, 8);
      if (text === '+') g.fillRect(44, 24, 8, 48);
      const map = new THREE.CanvasTexture(sq);
      map.encoding = THREE.sRGBEncoding;
      return new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false }));
    }
    const c = document.createElement('canvas');
    c.width = 320; c.height = 84;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(12, 22, 38, 0.92)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    const r = 18;
    ctx.beginPath();
    ctx.moveTo(r, 6); ctx.lineTo(320 - r, 6); ctx.quadraticCurveTo(314, 6, 314, r);
    ctx.lineTo(314, 84 - r); ctx.quadraticCurveTo(314, 78, 320 - r, 78);
    ctx.lineTo(r, 78); ctx.quadraticCurveTo(6, 78, 6, 84 - r);
    ctx.lineTo(6, r); ctx.quadraticCurveTo(6, 6, r, 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 160, 44);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sprite.scale.set(2.1, 0.55, 1);
    return sprite;
  }

  const pickables = [];
  const partMats = {
    case: [], terminal: [], vent: [], cells: [], plates: [], separator: [], electrolyte: [], starter: [], alternator: []
  };
  function register(mat, part) {
    if (partMats[part] && !partMats[part].includes(mat)) partMats[part].push(mat);
    return mat;
  }
  function tag(obj, part) {
    obj.userData.part = part;
    pickables.push(obj);
    return obj;
  }

  // --------------------------------------------------
  // BATTERY MODEL
  // --------------------------------------------------
  const battery = new THREE.Group();
  scene.add(battery);

  // Case
  const caseMat = register(new THREE.MeshPhysicalMaterial({
    color: 0x2A2F37, roughness: 0.5, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.45,
    transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide
  }), 'case');
  const caseBody = tag(new THREE.Mesh(rounded(6.6, 2.9, 3.0, 0.16), caseMat), 'case');
  caseBody.castShadow = true;
  caseBody.receiveShadow = true;
  battery.add(caseBody);

  const rimMat = register(stdMat(0x1B1E23, { roughness: 0.6, metalness: 0 }), 'case');
  const baseRim = tag(new THREE.Mesh(rounded(6.8, 0.2, 3.2, 0.06), rimMat), 'case');
  baseRim.position.y = -1.48;
  baseRim.castShadow = true;
  battery.add(baseRim);

  const innerFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(6.15, 0.08, 2.55), rimMat), 'case');
  innerFloor.position.y = -1.32;
  battery.add(innerFloor);

  // Subtle case embossed stripes (front)
  const stripeMat = register(stdMat(0x3A404A, { roughness: 0.55, metalness: 0 }), 'case');
  for (let i = 0; i < 3; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.07, 0.02), stripeMat);
    stripe.position.set(0, 0.85 - i * 0.22, 1.51);
    battery.add(stripe);
  }

  // Label aki: diambil dari foto asli (3d-tekstur.js, base64 agar jalan lewat file://)
  (function addBatteryLabel() {
    const src = (window.BATERAI_TEKSTUR || {}).label;
    const addPlane = (tex, width, height) => {
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0 }));
      plane.position.set(0, -0.36, 1.515);
      battery.add(plane);
    };
    // Kotak kosong bertuliskan nama berkas selama foto belum tersedia
    const addPlaceholder = () => {
      const c = document.createElement('canvas');
      c.width = 640; c.height = 220;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#2B3037'; ctx.fillRect(0, 0, 640, 220);
      ctx.strokeStyle = '#9CA3AF'; ctx.lineWidth = 4; ctx.setLineDash([16, 12]); ctx.strokeRect(10, 10, 620, 200);
      ctx.fillStyle = '#E5E7EB'; ctx.textAlign = 'center';
      ctx.font = '700 36px sans-serif'; ctx.fillText('Foto label aki belum ada', 320, 98);
      ctx.font = '28px sans-serif'; ctx.fillText('assets/foto/3d-label-aki.jpg', 320, 150);
      addPlane(new THREE.CanvasTexture(c), 3.1, 1.06);
    };
    if (!src) { addPlaceholder(); return; }
    new THREE.TextureLoader().load(src, (tex) => {
      const ratio = tex.image.width / tex.image.height;
      let width = 3.6;
      let height = width / ratio;
      if (height > 1.5) { height = 1.5; width = height * ratio; }
      // Ukuran foto tidak selalu pangkat dua
      tex.minFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      addPlane(tex, width, height);
    }, undefined, addPlaceholder);
  })();

  // Handle strap (metal/ribbed plastic loop over lid)
  const handleMat = register(stdMat(0x1B1E23, { roughness: 0.5, metalness: 0 }), 'case');
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.6, 1.62, -0.85), new THREE.Vector3(-1.6, 2.55, -0.85),
    new THREE.Vector3(0, 2.85, -0.85), new THREE.Vector3(1.6, 2.55, -0.85),
    new THREE.Vector3(1.6, 1.62, -0.85)
  ]);
  const handleMesh = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 32, 0.065, 10, false), handleMat);

  // Bubbles during charging (educational visual)
  const bubbleGeo = new THREE.SphereGeometry(0.045, 8, 8);
  const bubbleMat = new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.65 });
  const bubbles = [];
  for (let i = 0; i < 26; i++) {
    const b = new THREE.Mesh(bubbleGeo, bubbleMat);
    b.visible = false;
    scene.add(b);
    bubbles.push({ mesh: b, x: (Math.sin(i * 12.3) * 2.7), z: (Math.cos(i * 7.7) * 1.0), phase: (i / 26) });
  }

  // Lid & vents (lift-able group)
  const lidGroup = new THREE.Group();
  battery.add(lidGroup);
  const lidMat = register(new THREE.MeshPhysicalMaterial({
    color: 0x30353E, roughness: 0.48, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.4,
    transparent: true, opacity: 0.55, depthWrite: false
  }), 'vent');
  const lid = tag(new THREE.Mesh(rounded(6.72, 0.28, 3.12, 0.08), lidMat), 'vent');
  lid.position.y = 1.55;
  lid.castShadow = true;
  lidGroup.add(lid);
  lidGroup.add(handleMesh);

  const ventMat = register(stdMat(0x5A6069, { roughness: 0.55, metalness: 0 }), 'vent');
  const cellW = 6.1 / 6;
  const cellCenters = [];
  for (let i = 0; i < 6; i++) cellCenters.push(-3.05 + (i + 0.5) * cellW);

  cellCenters.forEach((x) => {
    const cap = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.16, 18), ventMat), 'vent');
    cap.position.set(x, 1.76, 0);
    cap.castShadow = true;
    lidGroup.add(cap);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 8, 18), register(stdMat(0x94A3B8, { metalness: 0.6, roughness: 0.3 }), 'vent'));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 1.84, 0);
    lidGroup.add(ring);
  });

  // Terminals
  const posTermMat = register(stdMat(0x9A9DA2, { metalness: 0.8, roughness: 0.48 }), 'terminal');
  const negTermMat = register(stdMat(0x85898F, { metalness: 0.8, roughness: 0.5 }), 'terminal');
  const boltMat = register(stdMat(0xCBD5E1, { metalness: 0.8, roughness: 0.25 }), 'terminal');

  const posTerm = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.44, 22), posTermMat), 'terminal');
  posTerm.position.set(-2.35, 1.98, 0.85);
  posTerm.castShadow = true;
  battery.add(posTerm);

  const negTerm = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.44, 22), negTermMat), 'terminal');
  negTerm.position.set(2.35, 1.98, 0.85);
  negTerm.castShadow = true;
  battery.add(negTerm);

  // Cincin plastik penanda polaritas dan cincin klem tembaga pada tiap terminal
  const copperMat = register(stdMat(0xC0784A, { metalness: 0.92, roughness: 0.32 }), 'terminal');
  [[-2.35, 0xC81E1E], [2.35, 0x17191D]].forEach(([x, color]) => {
    const collar = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.12, 28), register(stdMat(color, { roughness: 0.45, metalness: 0 }), 'terminal')), 'terminal');
    collar.position.set(x, 1.75, 0.85);
    battery.add(collar);
    const clamp = tag(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.055, 10, 28), copperMat), 'terminal');
    clamp.rotation.x = Math.PI / 2;
    clamp.position.set(x, 2.1, 0.85);
    battery.add(clamp);
  });

  [-2.35, 2.35].forEach((x) => {
    const bolt = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 16), boltMat), 'terminal');
    bolt.position.set(x, 2.24, 0.85);
    battery.add(bolt);
  });

  const plusLabel = makeTextSprite('+', '#F87171');
  plusLabel.scale.set(0.6, 0.6, 1);
  plusLabel.position.set(-2.35, 2.75, 0.85);
  battery.add(plusLabel);
  const minusLabel = makeTextSprite('-', '#CBD5E1');
  minusLabel.scale.set(0.6, 0.6, 1);
  minusLabel.position.set(2.35, 2.75, 0.85);
  battery.add(minusLabel);

  // Corrosion crust (hidden unless toggled)
  const corrosionGroup = new THREE.Group();
  const corrMat = register(stdMat(0xBEF264, { roughness: 0.95, metalness: 0 }), 'terminal');
  [-2.35, 2.35].forEach((x) => {
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      const blob = tag(new THREE.Mesh(new THREE.DodecahedronGeometry(0.11 + (k % 3) * 0.035, 0), corrMat), 'terminal');
      blob.position.set(x + Math.cos(a) * 0.26, 1.86 + (k % 2) * 0.16, 0.85 + Math.sin(a) * 0.26);
      corrosionGroup.add(blob);
    }
  });
  corrosionGroup.visible = false;
  battery.add(corrosionGroup);

  // Cell dividers
  const dividerMat = register(stdMat(0x3A404A, { transparent: true, opacity: 0.55, roughness: 0.6, metalness: 0 }), 'cells');
  for (let i = 1; i < 6; i++) {
    const x = -3.05 + i * cellW;
    const wall = tag(new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.45, 2.55), dividerMat), 'cells');
    wall.position.set(x, -0.05, 0);
    battery.add(wall);
  }

  // Plates, separators, busbars
  const posPlateMat = register(stdMat(0x7A4A33, { roughness: 0.85, metalness: 0.1 }), 'plates');
  const negPlateMat = register(stdMat(0x8D9299, { roughness: 0.6, metalness: 0.6 }), 'plates');
  const sepMat = register(new THREE.MeshStandardMaterial({
    color: 0xE2E8F0, roughness: 0.85, metalness: 0, transparent: true, opacity: 0.52
  }), 'separator');
  const busMat = register(stdMat(0x888D94, { metalness: 0.75, roughness: 0.45 }), 'plates');

  cellCenters.forEach((cx) => {
    [-0.32, -0.11, 0.11, 0.32].forEach((dx, idx) => {
      const mat = idx % 2 === 0 ? posPlateMat : negPlateMat;
      const plate = tag(new THREE.Mesh(new THREE.BoxGeometry(0.075, 1.95, 2.05), mat), 'plates');
      plate.position.set(cx + dx, -0.24, 0);
      plate.castShadow = true;
      battery.add(plate);
    });
    [-0.215, 0, 0.215].forEach((dx) => {
      const sep = tag(new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.99, 2.09), sepMat), 'separator');
      sep.position.set(cx + dx, -0.24, 0);
      battery.add(sep);
    });
  });

  // Series busbars between adjacent cells
  for (let i = 0; i < 5; i++) {
    const x = (cellCenters[i] + cellCenters[i + 1]) / 2;
    const z = i % 2 === 0 ? 0.82 : -0.82;
    const bus = tag(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.07, 0.24), busMat), 'plates');
    bus.position.set(x, 0.78, z);
    battery.add(bus);
  }

  // Electrolyte (level adjustable)
  const fluidMat = register(new THREE.MeshPhysicalMaterial({
    color: 0x38BDF8, roughness: 0.12, metalness: 0.05,
    transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide
  }), 'electrolyte');
  const electrolyte = tag(new THREE.Mesh(new THREE.BoxGeometry(6.02, 2.35, 2.48), fluidMat), 'electrolyte');
  electrolyte.position.y = -1.28 + 2.35 / 2;
  battery.add(electrolyte);

  const fluidTopLine = new THREE.Mesh(
    new THREE.PlaneGeometry(6.0, 2.46),
    new THREE.MeshBasicMaterial({ color: 0x7DD3FC, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  fluidTopLine.rotation.x = -Math.PI / 2;
  battery.add(fluidTopLine);

  // --------------------------------------------------
  // EXTERNAL COMPONENTS (STARTER & ALTERNATOR)
  // --------------------------------------------------
  // Motor starter dan alternator memakai potongan foto asli (3d-tekstur.js).
  // Sprite selalu menghadap kamera; titik terminal dinyatakan relatif terhadap foto (u, v dari kiri atas).
  function photoComponent(part, { pos, width, aspect, file }) {
    const mat = register(new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.35, toneMapped: false, fog: false }), part);
    const sprite = tag(new THREE.Sprite(mat), part);
    sprite.position.set(...pos);
    const comp = { sprite, base: new THREE.Vector3(...pos), width, height: width / aspect };
    sprite.scale.set(comp.width, comp.height, 1);
    scene.add(sprite);

    const setMap = (tex) => {
      tex.encoding = THREE.sRGBEncoding;
      tex.minFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      mat.map = tex;
      mat.needsUpdate = true;
    };
    const placeholder = () => {
      const c = document.createElement('canvas');
      c.width = 640; c.height = Math.round(640 / aspect);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#2B3037'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#E5E7EB'; ctx.textAlign = 'center'; ctx.font = '700 34px sans-serif';
      ctx.fillText('Foto belum ada', 320, c.height / 2 - 14);
      ctx.font = '26px sans-serif'; ctx.fillText(file, 320, c.height / 2 + 30);
      setMap(new THREE.CanvasTexture(c));
    };
    const src = (window.BATERAI_TEKSTUR || {})[part];
    if (!src) placeholder();
    else new THREE.TextureLoader().load(src, (tex) => {
      comp.height = comp.width * tex.image.height / tex.image.width;
      sprite.scale.set(comp.width, comp.height, 1);
      setMap(tex);
      wiresDirty = true;
    }, undefined, placeholder);

    // Bayangan lembut di lantai
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(width * 0.42, 32),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.y = 0.45;
    shadow.position.set(pos[0], -2.02, pos[2]);
    scene.add(shadow);
    return comp;
  }

  // Panah putar di atas puli / pinion sebagai tanda komponen sedang berputar
  function spinArrow(accent) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.strokeStyle = accent; g.fillStyle = accent; g.lineWidth = 9;
    [0, Math.PI].forEach((start) => {
      g.beginPath(); g.arc(64, 64, 50, start + 0.3, start + 2.4); g.stroke();
      const a = start + 2.4;
      const x = 64 + 50 * Math.cos(a), y = 64 + 50 * Math.sin(a);
      const tx = -Math.sin(a), ty = Math.cos(a);
      g.beginPath();
      g.moveTo(x + tx * 20, y + ty * 20);
      g.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13);
      g.lineTo(x - Math.cos(a) * 13, y - Math.sin(a) * 13);
      g.fill();
    });
    const map = new THREE.CanvasTexture(c);
    map.encoding = THREE.sRGBEncoding;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, toneMapped: false, fog: false }));
    sprite.visible = false;
    sprite.renderOrder = 3;
    scene.add(sprite);
    return sprite;
  }

  let wiresDirty = true;
  const starter = photoComponent('starter', { pos: [5.7, -0.55, 1.6], width: 2.9, aspect: 800 / 496, file: 'm3-starter.jpg' });
  const alternator = photoComponent('alternator', { pos: [5.4, 1.1, -1.9], width: 2.5, aspect: 800 / 745, file: 'm3-alternator.jpg' });
  const starterSpin = spinArrow('#FBBF24');
  const altSpin = spinArrow('#34D399');

  const starterLabel = makeTextSprite('MOTOR STARTER', '#F59E0B');
  starterLabel.position.set(5.7, -1.72, 2.1);
  scene.add(starterLabel);
  const altLabel = makeTextSprite('ALTERNATOR', '#34D399');
  altLabel.position.set(5.4, 2.7, -1.9);
  scene.add(altLabel);

  // Titik (u, v) pada foto menjadi posisi dunia, mengikuti arah kamera
  const camRight = new THREE.Vector3();
  const camUp = new THREE.Vector3();
  const camBack = new THREE.Vector3();
  function photoPoint(comp, u, v, target, lift = 0.1) {
    return target.copy(comp.sprite.position)
      .addScaledVector(camRight, (u - 0.5) * comp.width)
      .addScaledVector(camUp, (0.5 - v) * comp.height)
      .addScaledVector(camBack, lift);
  }

  // --------------------------------------------------
  // WIRES & ANIMATED CURRENT PARTICLES
  // --------------------------------------------------
  const P_POS = new THREE.Vector3(-2.35, 2.18, 0.85);
  const P_NEG = new THREE.Vector3(2.35, 2.18, 0.85);

  function makeWire(points, color = 0x475569) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 64, 0.045, 8, false),
      new THREE.MeshStandardMaterial({ color, metalness: 0, roughness: 0.45 })
    );
    tube.frustumCulled = false;
    scene.add(tube);
    // Ujung kabel: sepatu kabel tembaga
    const lugs = [0, 1].map(() => {
      const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.26, 14), stdMat(0xC0784A, { metalness: 0.92, roughness: 0.32 }));
      scene.add(lug);
      return lug;
    });
    curve.userData = { tube, lugs };
    placeLugs(curve);
    return curve;
  }
  function placeLugs(curve) {
    curve.userData.lugs.forEach((lug, t) => {
      lug.position.copy(curve.getPoint(t));
      lug.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(t).normalize());
    });
  }

  // Discharge loop: + -> terminal B starter; bodi starter -> (-)
  const curveDischarge1 = makeWire([
    [-2.35, 2.2, 0.85], [-2.8, 3.1, 1.5], [-0.5, 3.4, 2.4], [3.6, 2.4, 2.4], [6.6, 0.8, 1.6], [6.7, 0.1, 1.6]
  ], 0x991B1B);
  const curveDischarge2 = makeWire([
    [5.1, -1.4, 1.6], [4.9, -1.85, 1.9], [2.6, -1.85, 2.1], [3.0, 0.2, 1.6], [2.35, 2.2, 0.85]
  ], 0x334155);

  // Charge loop: terminal B+ alternator -> (+); (-) -> bodi alternator
  const curveCharge1 = makeWire([
    [4.9, 2.25, -1.9], [4.8, 3.05, -1.9], [3.6, 3.6, -2.1], [0.5, 3.9, -1.3], [-2.2, 3.2, -0.2], [-2.35, 2.2, 0.85]
  ], 0x0F766E);
  const curveCharge2 = makeWire([
    [2.35, 2.2, 0.85], [3.2, 1.4, -0.6], [3.8, -0.2, -1.4], [4.5, 0.3, -1.9]
  ], 0x334155);

  // Sambungkan ujung kabel ke titik terminal pada foto
  const leadIn = new THREE.Vector3();
  function attachWire(curve, atStart, comp, u, v, rise) {
    const pts = curve.points;
    const end = atStart ? 0 : pts.length - 1;
    const next = atStart ? 1 : pts.length - 2;
    photoPoint(comp, u, v, pts[end]);
    pts[next].copy(leadIn.copy(pts[end]).addScaledVector(camUp, rise));
    curve.updateArcLengths();
    curve.userData.tube.geometry.dispose();
    curve.userData.tube.geometry = new THREE.TubeGeometry(curve, 64, 0.045, 8, false);
    placeLugs(curve);
  }
  const lastQuat = new THREE.Quaternion();
  const lastCam = new THREE.Vector3();
  function syncPhotoParts() {
    camera.updateMatrixWorld();
    camera.matrixWorld.extractBasis(camRight, camUp, camBack);
    if (!wiresDirty && lastQuat.angleTo(camera.quaternion) < 0.002 && lastCam.distanceTo(camera.position) < 0.02) return;
    wiresDirty = false;
    lastQuat.copy(camera.quaternion);
    lastCam.copy(camera.position);
    attachWire(curveDischarge1, false, starter, 0.885, 0.095, 0.6);
    attachWire(curveDischarge2, true, starter, 0.29, 0.93, -0.35);
    attachWire(curveCharge1, true, alternator, 0.222, 0.04, 0.6);
    attachWire(curveCharge2, false, alternator, 0.11, 0.785, -0.35);
  }

  const particleGeo = new THREE.SphereGeometry(0.085, 10, 10);
  const amberMat = new THREE.MeshBasicMaterial({ color: 0xFBBF24 });
  const greenMat = new THREE.MeshBasicMaterial({ color: 0x34D399 });
  const particles = [];
  function addParticles(curve, count, group) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(particleGeo, amberMat);
      mesh.visible = false;
      scene.add(mesh);
      particles.push({ mesh, curve, offset: i / count, group });
    }
  }
  addParticles(curveDischarge1, 9, 'discharge');
  addParticles(curveDischarge2, 9, 'discharge');
  addParticles(curveCharge1, 9, 'charge');
  addParticles(curveCharge2, 9, 'charge');

  // --------------------------------------------------
  // PART INFO DATA
  // --------------------------------------------------
  const partInfo = {
    terminal: {
      title: 'Terminal Positif (+) & Negatif (-)',
      text: 'Titik sambungan listrik baterai ke rangkaian kendaraan. Terminal (+) berwarna merah, terminal (-) abu-abu/hitam yang dihubungkan ke massa (body).',
      points: ['Lepas terminal negatif (-) terlebih dahulu saat melepas aki.', 'Pasang terminal positif (+) terlebih dahulu saat memasang aki.', 'Bersihkan korosi agar kontak tidak berhambatan.'],
      note: '<strong>K3:</strong> Hindari percikan api di dekat terminal karena gas hidrogen mudah terbakar.'
    },
    vent: {
      title: 'Tutup & Ventilasi Sel',
      text: 'Menutup ruang sel sekaligus menyalurkan gas hasil reaksi keluar. Pada aki basah, tutup dapat dibuka untuk memeriksa/menambah air aki.',
      points: ['6 tutup ventilasi sesuai 6 sel.', 'Mengeluarkan gas hidrogen saat pengisian.', 'Aki MF umumnya tidak diisi ulang cairan.'],
      note: '<strong>Tips:</strong> Coba tombol "Tutup atas" untuk melihat susunan pelat di dalam.'
    },
    cells: {
      title: '6 Sel Baterai (6 × 2V = 12V)',
      text: 'Baterai 12V tersusun dari 6 sel yang dihubungkan seri. Setiap sel menghasilkan sekitar 2V, sehingga total tegangan nominal 12V.',
      points: ['Setiap sel memiliki pelat (+), pelat (-), separator, dan elektrolit.', 'Busbar logam menghubungkan sel satu ke sel berikutnya secara seri.', 'Satu sel rusak dapat menurunkan kinerja seluruh aki.'],
      note: '<strong>Fakta:</strong> Inilah alasan aki kendaraan ringan disebut aki 12 Volt.'
    },
    plates: {
      title: 'Pelat Positif (PbO₂) & Negatif (Pb)',
      text: 'Tempat terjadinya reaksi kimia. Pelat positif berwarna cokelat (PbO₂), pelat negatif berwarna abu-abu (timbal spons/Pb).',
      points: ['Saat discharge: kedua pelat bereaksi membentuk PbSO₄.', 'Saat charge: reaksi balik mengembalikan PbO₂ dan Pb.', 'Luas pelat menentukan kemampuan arus (mis. CCA).'],
      note: '<strong>Amati:</strong> Turunkan "Level elektrolit" untuk melihat pelat yang terekspos saat cairan terlalu rendah.'
    },
    separator: {
      title: 'Separator (Pemisah Pelat)',
      text: 'Lembaran berpori tipis di antara pelat positif dan negatif. Mencegah korsleting internal, namun tetap meloloskan ion elektrolit.',
      points: ['Memisahkan pelat (+) dan (-) secara fisik.', 'Berpori agar reaksi kimia tetap berlangsung.', 'Bahan umum: plastik mikropori/fiberglass.'],
      note: '<strong>Jika rusak:</strong> dapat terjadi short internal sehingga aki cepat drop.'
    },
    electrolyte: {
      title: 'Elektrolit (Asam Sulfat H₂SO₄ + Air)',
      text: 'Cairan penghantar ion yang menjadi media reaksi kimia baterai. Sifatnya korosif dan perlu diperiksa levelnya pada aki basah.',
      points: ['Level normal harus menutupi seluruh pelat.', 'Gunakan air suling/air aki untuk penambahan.', 'Jangan menggunakan air keran karena mengandung mineral.'],
      note: '<strong>Perhatian:</strong> Elektrolit dapat membakar kulit/mata. Selalu gunakan APD.'
    },
    case: {
      title: 'Kasing Baterai',
      text: 'Wadah berbahan plastik tahan asam (polipropilen) yang melindungi pelat dan elektrolit serta menahan kebocoran.',
      points: ['Tidak menghantarkan listrik.', 'Tahan terhadap korosi asam sulfat.', 'Memiliki sekat pembentuk 6 ruang sel.'],
      note: '<strong>Catatan servis:</strong> Periksa retakan/kebocoran dan jaga kebersihan permukaan kasing.'
    },
    starter: {
      title: 'Motor Starter',
      text: 'Memutar mesin (cranking) dengan arus besar dari aki saat kunci kontak berada di posisi START.',
      points: ['Arus starter umumnya sekitar 100–300 A (sesaat).', 'Tegangan aki turun sementara saat cranking.', 'Aki lemah membuat starter berputar lambat/berbunyi "klik".'],
      note: '<strong>Coba:</strong> Tekan mode START dan amati partikel arus kuning serta getaran starter dan panah putar pada pinion.'
    },
    alternator: {
      title: 'Alternator',
      text: 'Menghasilkan listrik saat mesin hidup untuk menyuplai beban kendaraan dan mengisi kembali aki (charging).',
      points: ['Diputar oleh sabuk dari poros mesin.', 'Tegangan pengisian umum 13,8–14,4 V.', 'Regulator menjaga agar tegangan tidak berlebih.'],
      note: '<strong>Coba:</strong> Tekan mode RUN dan amati partikel arus hijau mengalir kembali ke aki.'
    }
  };

  let selectedPart = null;
  function setHighlight(part) {
    selectedPart = part;
    Object.entries(partMats).forEach(([key, mats]) => {
      mats.forEach((m) => {
        if (m.isSpriteMaterial) { m.color.setHex(key === part ? 0x93B4FF : 0xFFFFFF); return; }
        if (!m.emissive) return;
        m.emissive.setHex(key === part ? 0x2563EB : 0x000000);
        m.emissiveIntensity = key === part ? 0.42 : 0;
      });
    });
    $$('.d3-part-btn').forEach((b) => b.classList.toggle('active', b.dataset.part === part));
    updateInfo(part);
  }
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function updateInfo(part) {
    const title = $('d3InfoTitle');
    const text = $('d3InfoText');
    const points = $('d3InfoPoints');
    const note = $('d3InfoNote');
    if (!part || !partInfo[part]) {
      title.textContent = 'Klik komponen pada model';
      text.textContent = 'Pilih bagian baterai atau komponen sistem kelistrikan untuk melihat nama, fungsi, dan catatan servisnya.';
      points.innerHTML = '';
      note.hidden = true;
      return;
    }
    const d = partInfo[part];
    title.textContent = d.title;
    text.innerHTML = d.text;
    points.innerHTML = d.points.map((p) => `<li>${p}</li>`).join('');
    note.innerHTML = d.note;
    note.hidden = false;
  }

  // --------------------------------------------------
  // STATE & UI
  // --------------------------------------------------
  const state = {
    mode: 'OFF',
    soc: 80,
    cut: 65,
    lidOpen: false,
    fluid: 100,
    corrosion: false,
    autoRotate: true
  };

  function restVoltage(soc) {
    if (soc >= 100) return 12.7;
    if (soc >= 75) return 12.4 + (soc - 75) * (0.3 / 25);
    if (soc >= 50) return 12.2 + (soc - 50) * (0.2 / 25);
    if (soc >= 25) return 12.0 + (soc - 25) * (0.2 / 25);
    return 11.7 + (soc - 10) * (0.3 / 15);
  }
  function currentVoltage() {
    const rest = restVoltage(state.soc);
    if (state.mode === 'START') {
      const sag = state.soc > 70 ? 1.8 : state.soc > 40 ? 2.8 : state.soc > 20 ? 4.0 : 5.2;
      return Math.max(7.5, rest - sag);
    }
    if (state.mode === 'RUN') return state.soc >= 98 ? 14.1 : 14.3;
    return rest;
  }

  const modeDesc = {
    OFF: 'Kunci kontak OFF. Aki menyimpan energi kimia tanpa arus besar. Tegangan istirahat menunjukkan tingkat muatan.',
    START: 'Kunci START: aki mengeluarkan arus besar ke motor starter (DISCHARGE). Tegangan turun sesaat; SOC berkurang.',
    RUN: 'Mesin hidup: alternator mengisi kembali aki (CHARGE). Tegangan naik ke kisaran 13,8–14,4 V; SOC bertambah.'
  };

  function updateUI() {
    const v = currentVoltage();
    const voltEl = $('d3Volt');
    voltEl.textContent = v.toFixed(1);
    let color = '#4ADE80';
    if (v < 12.0) color = '#F87171';
    else if (v < 12.4) color = '#FBBF24';
    voltEl.style.color = color;

    let note = 'Tegangan istirahat';
    if (state.mode === 'START') note = 'Turun saat cranking (starter)';
    if (state.mode === 'RUN') note = 'Tegangan pengisian alternator';
    $('d3VoltNote').textContent = note;

    const socPct = Math.round(state.soc);
    $('d3SocText').textContent = socPct + '%';
    $('d3SocSliderVal').textContent = socPct + '%';
    if (document.activeElement !== $('d3SocSlider')) $('d3SocSlider').value = String(socPct);
    const fill = $('d3SocFill');
    fill.style.width = socPct + '%';
    fill.style.background = socPct > 60
      ? 'linear-gradient(90deg,#22C55E,#4ADE80)'
      : socPct > 30 ? 'linear-gradient(90deg,#F59E0B,#FBBF24)' : 'linear-gradient(90deg,#DC2626,#F87171)';

    const pill = $('d3ModePill');
    pill.dataset.tone = state.mode === 'START' ? 'start' : state.mode === 'RUN' ? 'run' : 'idle';
    pill.lastChild.textContent = state.mode === 'OFF' ? 'SIAP (OFF)' : state.mode === 'START' ? 'DISCHARGE (START)' : 'CHARGING (RUN)';
    $('d3ModeDesc').textContent = modeDesc[state.mode];

    $$('.d3-mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === state.mode));

    // Cutaway opacity
    const opacity = 1 - state.cut / 100;
    caseMat.opacity = Math.max(0.06, opacity);
    caseMat.transparent = opacity < 0.98;
    caseMat.depthWrite = opacity > 0.98;
    lidMat.opacity = Math.max(0.12, Math.min(0.95, opacity + 0.18));
    lidMat.transparent = lidMat.opacity < 0.98;
    lidMat.depthWrite = lidMat.opacity > 0.98;
    $('d3CutVal').textContent = state.cut + '%';

    // Fluid
    const h = 2.35 * (state.fluid / 100);
    electrolyte.scale.y = state.fluid / 100;
    electrolyte.position.y = -1.28 + h / 2;
    fluidTopLine.position.y = -1.28 + h + 0.01;
    $('d3FluidVal').textContent = state.fluid + '%';
    const fh = $('d3FluidHint');
    if (state.fluid < 70) {
      fh.textContent = 'PERINGATAN: pelat mulai terekspos! Tambahkan air aki (air suling).';
      fh.classList.add('warn');
    } else {
      fh.textContent = 'Level normal — pelat terendam elektrolit.';
      fh.classList.remove('warn');
    }

    // Toggles
    const lidBtn = $('d3LidToggle');
    lidBtn.setAttribute('aria-pressed', String(state.lidOpen));
    lidBtn.textContent = state.lidOpen ? 'Terbuka' : 'Tertutup';
    const corrBtn = $('d3CorrToggle');
    corrBtn.setAttribute('aria-pressed', String(state.corrosion));
    corrBtn.textContent = state.corrosion ? 'Ada korosi' : 'Tidak ada';
    corrosionGroup.visible = state.corrosion;
  }

  // --------------------------------------------------
  // CAMERA PRESETS
  // --------------------------------------------------
  const presets = {
    iso: { pos: [10, 7.5, 12], target: [0.7, 0.3, 0] },
    front: { pos: [0.5, 2.4, 14], target: [0.4, 0.2, 0] },
    top: { pos: [0.4, 15, 2.6], target: [0, 0, 0] },
    cut: { pos: [2.6, 3.6, 9.5], target: [-0.3, -0.15, 0], cut: 92 }
  };
  let camTween = null;
  function setView(name) {
    const p = presets[name];
    if (!p) return;
    $$('.d3-cam-btn[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
    camTween = {
      fromPos: camera.position.clone(),
      toPos: new THREE.Vector3(...p.pos),
      fromTarget: controls.target.clone(),
      toTarget: new THREE.Vector3(...p.target),
      start: performance.now(),
      duration: 650
    };
    if (typeof p.cut === 'number') {
      state.cut = p.cut;
      $('d3CutSlider').value = String(p.cut);
      updateUI();
    }
  }

  // --------------------------------------------------
  // NARRATION (Narasi Suara + Subtitle 3D)
  // --------------------------------------------------
  const narasi = window.BateraiNarasi || null;
  let d3SubTimer = null;

  const stepNarration3D = {
    1: 'Langkah satu, periksa tegangan istirahat. Pada posisi O F F dengan muatan penuh, tegangan aki berada di sekitar dua belas koma empat sampai dua belas koma tujuh Volt.',
    2: 'Langkah dua, simulasi S T A R T. Aki melepas arus besar menuju motor starter. Perhatikan partikel arus kuning, getaran starter, dan penurunan tegangan sesaat.',
    3: 'Langkah tiga, simulasi R U N atau mesin hidup. Alternator mengisi kembali baterai. Perhatikan partikel arus hijau, gelembung reaksi di elektrolit, dan tegangan pengisian sekitar empat belas Volt.',
    4: 'Langkah empat, identifikasi komponen internal. Tutup atas dibuka dan potongan kasing diperbesar. Silakan klik komponen pada model atau daftar untuk mendengar fungsinya.',
    5: 'Langkah lima, simulasi kondisi tidak normal. Level elektrolit dibuat rendah sehingga sebagian pelat terekspos, dan terminal mengalami korosi. Kedua kondisi ini mengganggu kinerja aki.'
  };

  function narrate3D(text, force) {
    if (!narasi) return false;
    return narasi.speak(text, { force: !!force });
  }

  function speakMode3D(mode, force) {
    narrate3D(modeDesc[mode] || '', force);
  }

  function speakPart3D(part) {
    if (!part || !partInfo[part]) return;
    const d = partInfo[part];
    narrate3D(`${d.title}. ${d.text} ${d.points && d.points[0] ? d.points[0] : ''}`);
  }

  function hideD3Subtitle() {
    if (d3SubTimer) { clearTimeout(d3SubTimer); d3SubTimer = null; }
    const sub = $('d3Subtitle');
    if (sub) {
      sub.hidden = true;
      sub.classList.remove('is-speaking');
    }
  }

  function initNarration3D() {
    if (!narasi) return;
    const btnToggle = $('d3NarToggle');
    const label = $('d3NarLabel');
    const btnRepeat = $('d3NarRepeat');
    const rateSel = $('d3NarRate');
    const sub = $('d3Subtitle');
    const subText = $('d3SubtitleText');
    const btnClose = $('d3NarCloseSub');
    const voiceStatus = $('d3VoiceStatus');
    const supported = narasi.supported;

    if (!supported) {
      if (btnToggle) { btnToggle.disabled = true; btnToggle.title = 'Browser ini tidak mendukung Web Speech API untuk narasi suara.'; }
      if (label) label.textContent = 'Tanpa TTS';
    }
    if (btnRepeat) btnRepeat.disabled = !supported;
    if (rateSel) {
      rateSel.disabled = !supported;
      rateSel.value = String(narasi.getRate());
    }

    if (sub && subText) {
      narasi.onSubtitle((text, phase) => {
        if (d3SubTimer) { clearTimeout(d3SubTimer); d3SubTimer = null; }
        if (!text) { hideD3Subtitle(); return; }
        subText.textContent = text;
        sub.hidden = false;
        if (phase === 'end') {
          sub.classList.remove('is-speaking');
          const snapshot = text;
          const keepMs = Math.min(6500, Math.max(2600, text.length * 32));
          d3SubTimer = setTimeout(() => {
            if (subText.textContent === snapshot) hideD3Subtitle();
          }, keepMs);
        }
      });

      narasi.onChange((info) => {
        const voiceTip = !info.supported
          ? 'Browser ini tidak mendukung Web Speech API untuk narasi suara.'
          : info.idVoiceAvailable
            ? `Voice Bahasa Indonesia (id-ID) tersedia: ${info.idVoice}.`
            : 'Voice Bahasa Indonesia (id-ID) belum terpasang di perangkat ini; browser memakai voice default. Subtitle narasi tetap ditampilkan.';
        if (btnToggle) {
          btnToggle.setAttribute('aria-pressed', String(info.enabled));
          btnToggle.title = `${info.enabled ? 'Matikan' : 'Aktifkan'} narasi suara (tombol N). ${voiceTip}`;
        }
        if (voiceStatus) {
          if (!info.supported) {
            voiceStatus.hidden = true;
          } else {
            voiceStatus.hidden = false;
            const ok = !!info.idVoiceAvailable;
            voiceStatus.textContent = ok ? 'Voice id-ID ✓' : 'Voice id-ID: default';
            voiceStatus.title = voiceTip;
            voiceStatus.setAttribute('aria-label', voiceTip);
            voiceStatus.classList.toggle('is-fallback', !ok);
          }
        }
        if (label && info.supported) label.textContent = info.enabled ? 'Narasi: ON' : 'Narasi: OFF';
        if (rateSel && info.supported) rateSel.value = String(info.rate);
        if (sub) sub.classList.toggle('is-speaking', !!info.speaking);
      });
    }

    if (btnToggle) {
      btnToggle.addEventListener('click', () => {
        if (!narasi.supported) return;
        const on = narasi.toggle();
        if (on) speakMode3D(state.mode, true);
      });
    }
    if (btnRepeat) {
      btnRepeat.addEventListener('click', () => {
        if (!narasi.supported) return;
        if (narasi.getLastText()) narasi.repeat();
        else speakMode3D(state.mode, true);
      });
    }
    if (rateSel) {
      rateSel.addEventListener('change', () => narasi.setRate(rateSel.value));
    }
    if (btnClose) {
      btnClose.addEventListener('click', () => {
        if (narasi) narasi.stop();
        hideD3Subtitle();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (!narasi.supported || e.ctrlKey || e.altKey || e.metaKey) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        const on = narasi.toggle();
        if (on) speakMode3D(state.mode, true);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (narasi.getLastText()) narasi.repeat();
        else speakMode3D(state.mode, true);
      }
    });
  }

  // --------------------------------------------------
  // EVENTS
  // --------------------------------------------------
  function resetAll() {
    state.mode = 'OFF';
    state.soc = 80;
    state.cut = 65;
    state.lidOpen = false;
    state.fluid = 100;
    state.corrosion = false;
    state.autoRotate = true;
    controls.autoRotate = true;
    $('d3AutoRotate').setAttribute('aria-pressed', 'true');
    $('d3AutoRotate').textContent = 'Putar otomatis: ON';
    $('d3CutSlider').value = '65';
    $('d3SocSlider').value = '80';
    $('d3FluidSlider').value = '100';
    resetSteps();
    setHighlight(null);
    setView('iso');
    updateUI();
  }

  $$('.d3-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      // Auto-highlight related component for learning
      if (state.mode === 'START') { setHighlight('starter'); markStep(2); }
      if (state.mode === 'RUN') { setHighlight('alternator'); markStep(3); }
      if (state.mode === 'OFF') setHighlight(null);
      updateUI();
      speakMode3D(state.mode);
    });
  });
  $('d3ResetBtn').addEventListener('click', () => {
    resetAll();
    narrate3D('Simulasi dikembalikan ke kondisi awal: posisi O F F, muatan delapan puluh persen, level elektrolit penuh, dan tanpa korosi.');
  });

  // --------------------------------------------------
  // GUIDED STEPS CHECKLIST
  // --------------------------------------------------
  const doneSteps = new Set();
  function markStep(n) {
    doneSteps.add(n);
    const el = document.querySelector(`.d3-step[data-step="${n}"]`);
    if (el) {
      el.classList.add('done');
      const num = el.querySelector('.d3-step-n');
      if (num) num.textContent = '✓';
    }
  }
  function resetSteps() {
    doneSteps.clear();
    document.querySelectorAll('.d3-step').forEach((el) => {
      el.classList.remove('done');
      const num = el.querySelector('.d3-step-n');
      if (num) num.textContent = el.dataset.step;
    });
  }
  document.querySelectorAll('.d3-step').forEach((btn) => {
    btn.addEventListener('click', () => {
      const n = Number(btn.dataset.step);
      const note = $('d3StepsNote');
      if (n === 1) {
        state.mode = 'OFF'; state.cut = 65; state.lidOpen = false;
        $('d3CutSlider').value = '65'; setHighlight(null);
        if (note) note.textContent = 'Langkah 1: amati tegangan istirahat (~12,4–12,7 V untuk aki terisi).';
        markStep(1);
      } else if (n === 2) {
        state.mode = 'START'; setHighlight('starter');
        if (note) note.textContent = 'Langkah 2: aki melepas arus besar ke starter (discharge). Tegangan turun sesaat.';
        markStep(2);
      } else if (n === 3) {
        state.mode = 'RUN'; setHighlight('alternator');
        if (note) note.textContent = 'Langkah 3: alternator mengisi kembali aki (charging) ~13,8–14,4 V.';
        markStep(3);
      } else if (n === 4) {
        state.cut = 90; state.lidOpen = true;
        $('d3CutSlider').value = '90'; setHighlight('plates');
        if (note) note.textContent = 'Langkah 4: klik komponen di daftar untuk mengenal nama dan fungsinya.';
        markStep(4);
      } else if (n === 5) {
        state.fluid = 45; state.corrosion = true; state.mode = 'OFF';
        $('d3FluidSlider').value = '45'; setHighlight('electrolyte');
        if (note) note.textContent = 'Langkah 5: perhatikan peringatan level elektrolit & korosi, lalu reset.';
        markStep(5);
      }
      updateUI();
      if (stepNarration3D[n]) narrate3D(stepNarration3D[n]);
    });
  });

  // --------------------------------------------------
  // MINI CHART (VOLTAGE & SOC)
  // --------------------------------------------------
  const chartCanvas = $('d3Chart');
  const chartCtx = chartCanvas ? chartCanvas.getContext('2d') : null;
  const histV = [];
  const histS = [];
  function pushChartSample() {
    histV.push(currentVoltage());
    histS.push(state.soc);
    if (histV.length > 80) histV.shift();
    if (histS.length > 80) histS.shift();
    drawChart();
  }
  function drawChart() {
    if (!chartCtx || !chartCanvas) return;
    const w = chartCanvas.width, h = chartCanvas.height;
    chartCtx.clearRect(0, 0, w, h);
    // grid
    chartCtx.strokeStyle = 'rgba(148,163,184,0.15)';
    chartCtx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = (h / 4) * i;
      chartCtx.beginPath(); chartCtx.moveTo(0, y); chartCtx.lineTo(w, y); chartCtx.stroke();
    }
    function drawLine(arr, mapY, color) {
      if (arr.length < 2) return;
      chartCtx.strokeStyle = color;
      chartCtx.lineWidth = 2.2;
      chartCtx.beginPath();
      arr.forEach((val, i) => {
        const x = (i / (arr.length - 1)) * (w - 8) + 4;
        const y = mapY(val);
        if (i === 0) chartCtx.moveTo(x, y); else chartCtx.lineTo(x, y);
      });
      chartCtx.stroke();
    }
    drawLine(histV, (v) => h - ((v - 8) / (15.5 - 8)) * (h - 8) - 4, '#FBBF24');
    drawLine(histS, (s) => h - (s / 100) * (h - 8) - 4, '#38BDF8');
  }

  // Initial sample seed
  for (let i = 0; i < 30; i++) { histV.push(currentVoltage()); histS.push(state.soc); }
  drawChart();
  $('d3CutSlider').addEventListener('input', (e) => { state.cut = Number(e.target.value); updateUI(); });
  let socDragging = false;
  $('d3SocSlider').addEventListener('pointerdown', () => { socDragging = true; });
  window.addEventListener('pointerup', () => { socDragging = false; });
  $('d3SocSlider').addEventListener('input', (e) => { state.soc = Number(e.target.value); updateUI(); });
  $('d3FluidSlider').addEventListener('input', (e) => { state.fluid = Number(e.target.value); updateUI(); });
  $('d3FluidSlider').addEventListener('change', () => {
    narrate3D(state.fluid < 70
      ? `Level elektrolit ${Math.round(state.fluid)} persen. Peringatan: pelat mulai terekspos cairan! Pada aki basah, tambahkan air aki atau air suling sesuai prosedur.`
      : `Level elektrolit ${Math.round(state.fluid)} persen. Kondisi normal, seluruh pelat terendam elektrolit.`);
  });
  $('d3LidToggle').addEventListener('click', () => {
    state.lidOpen = !state.lidOpen;
    updateUI();
    narrate3D(state.lidOpen
      ? 'Tutup atas dibuka. Terlihat susunan enam sel baterai dan busbar penghubung seri.'
      : 'Tutup atas ditutup kembali.');
  });
  $('d3CorrToggle').addEventListener('click', () => {
    state.corrosion = !state.corrosion;
    updateUI();
    narrate3D(state.corrosion
      ? 'Korosi terminal ditampilkan. Endapan kerak pada kutub meningkatkan hambatan listrik, sehingga arus ke starter tidak maksimal meskipun tegangan aki cukup.'
      : 'Korosi terminal dihilangkan. Permukaan terminal kembali bersih untuk kontak listrik yang baik.');
  });

  $$('.d3-part-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = selectedPart === btn.dataset.part ? null : btn.dataset.part;
      setHighlight(next);
      if (next) speakPart3D(next);
    });
  });
  $$('.d3-cam-btn[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });
  $('d3AutoRotate').addEventListener('click', (e) => {
    state.autoRotate = !state.autoRotate;
    controls.autoRotate = state.autoRotate;
    e.currentTarget.setAttribute('aria-pressed', String(state.autoRotate));
    e.currentTarget.textContent = 'Putar otomatis: ' + (state.autoRotate ? 'ON' : 'OFF');
  });

  // Raycasting
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const tooltip = $('d3Tooltip');
  let pointerDownPos = null;

  function getHit(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    return hits.length ? hits[0].object.userData.part : null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (pointerDownPos) return;
    const part = getHit(e.clientX, e.clientY);
    canvas.classList.toggle('hovering', !!part);
    if (part && partInfo[part]) {
      tooltip.textContent = partInfo[part].title;
      tooltip.hidden = false;
      const rect = canvas.getBoundingClientRect();
      tooltip.style.left = (e.clientX - rect.left) + 'px';
      tooltip.style.top = (e.clientY - rect.top) + 'px';
    } else {
      tooltip.hidden = true;
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    if (pointerDownPos) {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (dist < 6) {
        const part = getHit(e.clientX, e.clientY);
        setHighlight(part || null);
        if (part) speakPart3D(part);
      }
    }
  });
  canvas.addEventListener('pointerleave', () => {
    pointerDownPos = null;
    tooltip.hidden = true;
    canvas.classList.remove('hovering');
  });

  // Resize
  const viewport = $('d3Viewport');
  function resize() {
    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Layar sempit: perlebar sudut pandang agar starter dan alternator tetap terlihat
    camera.fov = camera.aspect < 0.9 ? Math.min(70, 42 * 1.3 / camera.aspect) : 42;
    camera.updateProjectionMatrix();
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(viewport);
  window.addEventListener('resize', resize);

  // --------------------------------------------------
  // ANIMATION LOOP
  // --------------------------------------------------
  const clock = new THREE.Clock();
  let socTimer = 0;
  let chartTimer = 0;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // Periodic mini-chart sampling
    chartTimer += dt;
    if (chartTimer >= 0.2) {
      chartTimer = 0;
      pushChartSample();
    }

    // Camera tween
    if (camTween) {
      const k = Math.min(1, (performance.now() - camTween.start) / camTween.duration);
      const ease = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(camTween.fromPos, camTween.toPos, ease);
      controls.target.lerpVectors(camTween.fromTarget, camTween.toTarget, ease);
      if (k >= 1) camTween = null;
    }

    // Lid animation
    const lidTargetY = state.lidOpen ? 2.0 : 0;
    lidGroup.position.y += (lidTargetY - lidGroup.position.y) * Math.min(1, dt * 6);

    // Starter bergetar saat cranking, alternator saat mesin hidup; panah menandai putaran
    const cranking = state.mode === 'START';
    const running = state.mode === 'RUN';
    starter.sprite.position.copy(starter.base);
    alternator.sprite.position.copy(alternator.base);
    if (cranking) starter.sprite.position.y += Math.sin(t * 60) * 0.025;
    if (running) alternator.sprite.position.y += Math.sin(t * 45) * 0.012;
    camera.matrixWorld.extractBasis(camRight, camUp, camBack);
    [[starterSpin, starter, cranking, 0.148, 0.625, 0.2, -12], [altSpin, alternator, running, 0.79, 0.624, 0.4, -8]]
      .forEach(([arrow, comp, on, u, v, size, rate]) => {
        arrow.visible = on;
        if (!on) return;
        photoPoint(comp, u, v, arrow.position, 0.15);
        arrow.scale.setScalar(comp.width * size);
        arrow.material.rotation += dt * rate;
      });

    // Bubbles when charging
    bubbles.forEach((b, i) => {
      const bubbling = state.mode === 'RUN';
      b.mesh.visible = bubbling;
      if (bubbling) {
        const u = ((t * 0.45 + b.phase) % 1);
        const topY = -1.28 + 2.35 * (state.fluid / 100);
        b.mesh.position.set(b.x + Math.sin(t * 3 + i) * 0.04, -1.2 + u * (topY + 1.2), b.z);
        b.mesh.scale.setScalar(0.6 + u * 0.7);
      }
    });

    // Particles
    const dischargeOn = state.mode === 'START';
    const chargeOn = state.mode === 'RUN';
    const speed = dischargeOn ? 0.42 : chargeOn ? 0.32 : 0;
    particles.forEach((p) => {
      const active = (p.group === 'discharge' && dischargeOn) || (p.group === 'charge' && chargeOn);
      p.mesh.visible = active;
      if (active) {
        p.mesh.material = dischargeOn ? amberMat : greenMat;
        const u = (t * speed + p.offset) % 1;
        p.mesh.position.copy(p.curve.getPointAt(u));
        p.mesh.scale.setScalar(0.85 + Math.sin(t * 8 + p.offset * 12) * 0.2);
      }
    });

    // Gentle SOC drift in active modes (educational live effect)
    if ((dischargeOn || chargeOn) && !socDragging) {
      socTimer += dt;
      if (socTimer >= 0.25) {
        state.soc = THREE.MathUtils.clamp(state.soc + (dischargeOn ? -0.7 : 0.45) * socTimer, 5, 100);
        socTimer = 0;
        updateUI();
      }
    } else {
      socTimer = 0;
    }

    // Subtle pulse on selected part
    if (selectedPart && partMats[selectedPart]) {
      const pulse = 0.32 + Math.sin(t * 3.5) * 0.14;
      partMats[selectedPart].forEach((m) => { if (m.emissiveIntensity !== undefined) m.emissiveIntensity = pulse; });
    }

    controls.update();
    syncPhotoParts();
    renderer.render(scene, camera);
  }

  // Init
  initNarration3D();
  updateUI();
  setHighlight(null);
  markStep(1);
  resize();
  animate();

  // Hide loading overlay smoothly
  setTimeout(() => {
    const ld = $('d3Loading');
    if (ld) {
      ld.classList.add('hidden');
      setTimeout(() => ld.remove(), 400);
    }
  }, 350);
})();
