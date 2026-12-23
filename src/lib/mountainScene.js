import * as THREE from "three";

const CYCLE = 15.4;
const SPAWNS = [0.15, 1.2, 2.25, 3.3, 4.35];
const GATE_CLOSE = 1.35;
const GATE_OPEN = 7.55;
const RELEASE_EVERY = 0.68;
const TRAVEL = 5.4;
const STATIC_TIME = 6.35;

const SIZE = 3.15;
const HALF = SIZE / 2;
const GRID = 220;
const VERTS = GRID + 1;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function ease(t) {
  return t * t * (3 - 2 * t);
}

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function noise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x, y, octaves = 5) {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    value += amp * noise(x * freq, y * freq);
    norm += amp;
    freq *= 2.03;
    amp *= 0.5;
  }
  return value / norm;
}

function ridged(x, z, octaves = 6) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let weight = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    let n = 1 - Math.abs(noise(x * freq, z * freq) * 2 - 1);
    n *= n;
    n *= weight;
    weight = clamp(n * 2.1, 0, 1);
    sum += n * amp;
    norm += amp;
    freq *= 2.08;
    amp *= 0.5;
  }
  return sum / norm;
}

function arete(dx, dz, angle, length, width, amount, ridges) {
  const dirx = Math.cos(angle);
  const dirz = Math.sin(angle);
  const along = dx * dirx + dz * dirz;
  if (along < -0.04 || along > length) return 0;
  const across = -dx * dirz + dz * dirx;
  const t = along / length;
  const spine = Math.exp(-(across * across) / (width * width * (0.42 + t * 1.15)));
  const broken = 0.72 + ridges * 0.46;
  return spine * amount * Math.pow(1 - t, 0.72) * broken;
}

function rawHeight(x, z) {
  const warpX = x + (fbm(x * 0.9 + 2.4, z * 0.9) - 0.5) * 0.22;
  const warpZ = z + (fbm(x * 0.9 - 3.8, z * 0.9 + 1.6) - 0.5) * 0.18;
  const dx = warpX - 0.02;
  const dz = warpZ + 0.04;
  const radial = Math.hypot(dx * 0.78, dz * 0.96);
  const t = clamp(1 - radial / 1.58, 0, 1);
  const mass = Math.pow(t, 1.05);
  const ridges = ridged(warpX * 1.35 + 4.1, warpZ * 1.28, 5);
  const crags = ridged(warpX * 3.6 + 1.2, warpZ * 3.4, 3);
  const gullies = fbm(warpX * 2.6, warpZ * 2.5 + 5.5, 4);
  const angle = Math.atan2(dz, dx);
  const chute = Math.pow(Math.abs(Math.sin(angle * 6.0 + fbm(radial * 2.4, angle + 2.0, 3) * 1.4)), 1.35);

  let height = mass * 1.12;
  height += mass * (ridges - 0.42) * 0.22;
  height += mass * mass * (crags - 0.4) * 0.08;
  height -= mass * Math.pow(gullies, 1.5) * 0.08;
  height -= mass * chute * clamp((radial - 0.12) / 0.55, 0, 1) * 0.11;
  height += arete(dx, dz, 2.55, 1.28, 0.24, 0.26, ridges);
  height += arete(dx, dz, 0.22, 1.18, 0.22, 0.22, ridges);
  height += arete(dx, dz, -1.15, 0.86, 0.26, 0.12, ridges);
  if (height > 1.02) height = 1.02 + (height - 1.02) * 0.28;

  const sx = warpX + 0.74;
  const sz = warpZ + 0.5;
  const st = clamp(1 - Math.hypot(sx * 0.95, sz * 1.05) / 0.9, 0, 1);
  const secondary = Math.pow(st, 1.35);
  const secondRidges = ridged(sx * 1.8 + 2.2, sz * 1.7, 4);
  height = Math.max(height, secondary * (0.62 + (secondRidges - 0.4) * 0.22));

  const edgeX = clamp((1.5 - Math.abs(x)) / 0.2, 0, 1);
  const edgeBack = clamp((1.48 - z) / 0.26, 0, 1);
  const edgeFront = clamp((z + 1.52) / 0.18, 0, 1);
  return Math.max(0, height * edgeX * edgeBack * edgeFront);
}

function erode(heights) {
  const next = new Float32Array(heights.length);
  const neighbors = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  for (let pass = 0; pass < 10; pass += 1) {
    next.set(heights);
    for (let z = 1; z < VERTS - 1; z += 1) {
      for (let x = 1; x < VERTS - 1; x += 1) {
        const index = z * VERTS + x;
        let lowest = index;
        let drop = 0;
        for (let n = 0; n < neighbors.length; n += 1) {
          const nx = x + neighbors[n][0];
          const nz = z + neighbors[n][1];
          const other = nz * VERTS + nx;
          const diagonal = neighbors[n][0] !== 0 && neighbors[n][1] !== 0;
          const delta = (heights[index] - heights[other]) / (diagonal ? 1.414 : 1);
          if (delta > drop) {
            drop = delta;
            lowest = other;
          }
        }
        const talus = 0.018;
        if (drop > talus && lowest !== index) {
          const move = (drop - talus) * 0.22;
          next[index] -= move;
          next[lowest] += move;
        }
      }
    }
    heights.set(next);
  }
}

function buildField() {
  const heights = new Float32Array(VERTS * VERTS);
  let peak = 0.0001;
  for (let z = 0; z < VERTS; z += 1) {
    for (let x = 0; x < VERTS; x += 1) {
      const wx = -HALF + (x / GRID) * SIZE;
      const wz = -HALF + (z / GRID) * SIZE;
      const height = rawHeight(wx, wz);
      heights[z * VERTS + x] = height;
      if (height > peak) peak = height;
    }
  }
  const scale = 1.42 / peak;
  for (let i = 0; i < heights.length; i += 1) heights[i] *= scale;
  erode(heights);
  peak = 0.0001;
  for (let i = 0; i < heights.length; i += 1) if (heights[i] > peak) peak = heights[i];
  const settle = 1.38 / peak;
  for (let i = 0; i < heights.length; i += 1) heights[i] *= settle;
  return heights;
}

const field = buildField();

function sampleHeight(x, z) {
  const u = clamp(((x + HALF) / SIZE) * GRID, 0, GRID - 0.001);
  const v = clamp(((z + HALF) / SIZE) * GRID, 0, GRID - 0.001);
  const x0 = Math.floor(u);
  const z0 = Math.floor(v);
  const tx = u - x0;
  const tz = v - z0;
  const h00 = field[z0 * VERTS + x0];
  const h10 = field[z0 * VERTS + x0 + 1];
  const h01 = field[(z0 + 1) * VERTS + x0];
  const h11 = field[(z0 + 1) * VERTS + x0 + 1];
  return h00 + (h10 - h00) * tx + (h01 - h00) * tz + (h00 - h10 - h01 + h11) * tx * tz;
}

function slopeAt(x, z) {
  const step = SIZE / GRID;
  const dx = (sampleHeight(x + step, z) - sampleHeight(x - step, z)) / (step * 2);
  const dz = (sampleHeight(x, z + step) - sampleHeight(x, z - step)) / (step * 2);
  return Math.hypot(dx, dz);
}

function mixColor(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function terrainPaint(height, slope, x, z) {
  const forest = [46, 84, 48];
  const moss = [72, 112, 62];
  const grass = [88, 118, 64];
  const talus = [148, 136, 112];
  const rock = [128, 120, 104];
  const cliff = [108, 102, 92];
  const sunRock = [196, 186, 164];
  const summit = [222, 214, 196];
  const grain = fbm(x * 18.5, z * 18.5, 4);
  const strata = Math.sin(height * 36 + fbm(x * 4.4, z * 4.4, 3) * 5) * 0.5 + 0.5;

  let color = mixColor(forest, moss, clamp(height * 0.85, 0, 1));
  color = mixColor(color, grass, clamp((0.55 - slope) * 1.1, 0, 0.55) * clamp(0.7 - height, 0, 1));
  const rockLine = 0.58 + grain * 0.07;
  if (height > rockLine || slope > 0.85) {
    const rockAmount = clamp((height - rockLine) / 0.26 + (slope - 0.85) * 0.55, 0, 1);
    color = mixColor(color, mixColor(rock, talus, grain), rockAmount);
    color = mixColor(color, cliff, strata * rockAmount * 0.28);
  }
  if (slope > 1.2) color = mixColor(color, cliff, clamp((slope - 1.2) * 0.7, 0, 0.55));
  if (height > 1.02) {
    color = mixColor(color, mixColor(sunRock, summit, strata * 0.4), clamp((height - 1.02) / 0.32, 0, 0.7));
  }
  const shade = 0.94 + grain * 0.1;
  const cavity = valleyShade(x, z);
  return color.map((channel) => clamp(Math.round(channel * shade * cavity), 0, 255));
}

function valleyShade(x, z) {
  const height = sampleHeight(x, z);
  let rise = 0;
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    rise += Math.max(0, sampleHeight(x + Math.cos(angle) * 0.09, z + Math.sin(angle) * 0.09) - height);
  }
  return 1 - clamp(rise / 0.85, 0, 0.38);
}

function makeTextures() {
  const tex = 512;
  const albedo = document.createElement("canvas");
  albedo.width = tex;
  albedo.height = tex;
  const albedoCtx = albedo.getContext("2d");
  const albedoData = albedoCtx.createImageData(tex, tex);

  for (let py = 0; py < tex; py += 1) {
    for (let px = 0; px < tex; px += 1) {
      const x = -HALF + (px / (tex - 1)) * SIZE;
      const z = -HALF + (py / (tex - 1)) * SIZE;
      const height = sampleHeight(x, z);
      const slope = slopeAt(x, z);
      const [r, g, b] = terrainPaint(height, slope, x, z);
      const index = (py * tex + px) * 4;
      albedoData.data[index] = r;
      albedoData.data[index + 1] = g;
      albedoData.data[index + 2] = b;
      albedoData.data[index + 3] = 255;
    }
  }
  albedoCtx.putImageData(albedoData, 0, 0);

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return { map };
}

function createSim() {
  return { time: 0, spawned: 0, releasedAt: -1, dots: [] };
}

function resetSim(sim) {
  sim.spawned = 0;
  sim.releasedAt = -1;
  sim.dots = [];
}

function queuePoint(path, slot) {
  const back = Math.max(0, path.middle - 0.055 * (slot + 1));
  const point = path.curve.getPointAt(clamp(back / path.total, 0, 1));
  point.y += 0.02;
  return point;
}

function stepSim(sim, path, dt) {
  sim.time += dt;
  if (sim.time >= CYCLE) {
    sim.time -= CYCLE;
    resetSim(sim);
  }
  const cycle = sim.time;
  while (sim.spawned < SPAWNS.length && cycle >= SPAWNS[sim.spawned]) {
    sim.dots.push({ dist: 0, queued: false, slot: 0, from: null, blend: 1 });
    sim.spawned += 1;
  }
  const holding = cycle >= GATE_CLOSE && cycle < GATE_OPEN;
  const speed = path.total / TRAVEL;
  if (cycle >= GATE_OPEN && sim.releasedAt < 0) sim.releasedAt = cycle;
  if (sim.releasedAt >= 0 && cycle - sim.releasedAt >= RELEASE_EVERY) {
    const front = sim.dots.find((dot) => dot.queued && dot.slot === 0);
    if (front) {
      front.queued = false;
      front.dist = path.middle;
      front.from = queuePoint(path, 0);
      front.blend = 0;
      sim.dots.forEach((dot) => {
        if (dot.queued) dot.slot -= 1;
      });
    }
    sim.releasedAt = cycle;
  }
  sim.dots.forEach((dot) => {
    if (dot.queued) {
      dot.blend = Math.min(1, dot.blend + dt * 2.4);
      return;
    }
    const next = dot.dist + speed * dt;
    const blocked =
      dot.dist < path.middle &&
      next >= path.middle &&
      (holding || sim.dots.some((other) => other.queued));
    if (blocked) {
      dot.queued = true;
      dot.slot = sim.dots.filter((other) => other.queued).length;
      dot.from = path.curve.getPointAt(clamp(dot.dist / path.total, 0, 1));
      dot.blend = 0;
      dot.dist = path.middle;
      return;
    }
    dot.dist = next;
    if (dot.blend < 1) dot.blend = Math.min(1, dot.blend + dt * 2.2);
  });
  sim.dots = sim.dots.filter((dot) => dot.queued || dot.dist < path.total + 0.04);
}

function simulateTo(time, path) {
  const sim = createSim();
  const steps = Math.max(1, Math.round(time / 0.016));
  const dt = time / steps;
  for (let i = 0; i < steps; i += 1) stepSim(sim, path, dt);
  return sim;
}

function dotPosition(path, dot) {
  if (dot.queued) {
    const slot = queuePoint(path, dot.slot);
    if (!dot.from || dot.blend >= 1) return slot;
    return dot.from.clone().lerp(slot, ease(dot.blend));
  }
  const along = path.curve.getPointAt(clamp(dot.dist / path.total, 0, 1));
  if (!dot.from || dot.blend >= 1) return along;
  return dot.from.clone().lerp(along, ease(dot.blend));
}

function buildTerrain(textures) {
  const geometry = new THREE.PlaneGeometry(SIZE, SIZE, GRID, GRID);
  geometry.rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i += 1) {
    positions.setY(i, sampleHeight(positions.getX(i), positions.getZ(i)));
  }
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({
    map: textures.map,
    roughness: 0.86,
    metalness: 0.0,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildPath() {
  const controls = [
    [-0.72, 0.28],
    [-0.46, 0.12],
    [-0.2, 0.0],
    [0.0, -0.02],
    [0.24, 0.02],
    [0.5, 0.14],
    [0.74, 0.28],
  ].map(([x, z]) => new THREE.Vector3(x, sampleHeight(x, z) + 0.028, z));
  const guide = new THREE.CatmullRomCurve3(controls, false, "catmullrom", 0.35);
  const lifted = [];
  for (let i = 0; i <= 72; i += 1) {
    const point = guide.getPoint(i / 72);
    lifted.push(new THREE.Vector3(point.x, sampleHeight(point.x, point.z) + 0.03, point.z));
  }
  const curve = new THREE.CatmullRomCurve3(lifted, false, "catmullrom", 0.12);
  let peakU = 0.5;
  let peakH = -Infinity;
  for (let i = 20; i <= 60; i += 1) {
    const u = i / 80;
    const point = curve.getPointAt(u);
    if (point.y > peakH) {
      peakH = point.y;
      peakU = u;
    }
  }
  const stations = [0.18, peakU, 0.82].map((u) => curve.getPointAt(u));
  const total = curve.getLength();
  let middle = total * 0.5;
  let best = Infinity;
  for (let i = 0; i <= 90; i += 1) {
    const point = curve.getPointAt(i / 90);
    const dist = point.distanceTo(stations[1]);
    if (dist < best) {
      best = dist;
      middle = (i / 90) * total;
    }
  }
  return {
    curve,
    total,
    middle,
    stations,
    wait: stations[1],
  };
}

export function initMountainScene(host) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compact = window.matchMedia("(max-width: 860px)");
  const canvas = document.createElement("canvas");
  const labels = document.createElement("div");
  labels.className = "mountain-labels";
  const labelNodes = ["Arrive", "Wait", "Clear"].map((text) => {
    const node = document.createElement("span");
    node.className = "mountain-label";
    node.textContent = text;
    labels.appendChild(node);
    return node;
  });
  host.append(canvas, labels);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch {
    host.replaceChildren();
    return () => {};
  }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x00140a, 6.4, 9.2);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 24);
  camera.position.set(0.7, 0.66, 4.55);
  camera.lookAt(-0.04, 0.42, -0.02);

  scene.add(new THREE.HemisphereLight(0xe7f2df, 0x1a2818, 0.52));
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.45);
  sun.position.set(-2.8, 3.0, 1.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  sun.shadow.camera.near = 0.4;
  sun.shadow.camera.far = 12;
  sun.shadow.camera.left = -2.6;
  sun.shadow.camera.right = 2.6;
  sun.shadow.camera.top = 2.6;
  sun.shadow.camera.bottom = -2.6;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xb7dcc0, 0.32);
  fill.position.set(1.2, 0.9, 2.3);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xcfe8c8, 0.5);
  rim.position.set(2.2, 1.5, -1.6);
  scene.add(rim);

  const range = new THREE.Group();
  range.scale.set(1.26, 1.18, 1.26);
  range.position.set(0.08, -0.46, 0.02);
  scene.add(range);

  const textures = makeTextures();
  const terrain = buildTerrain(textures);
  range.add(terrain);

  const path = buildPath();
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(path.curve, 160, 0.0075, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0xd7c7a4,
      roughness: 0.7,
      metalness: 0.04,
      emissive: 0x3d4a22,
      emissiveIntensity: 0.18,
    }),
  );
  const glow = new THREE.Mesh(
    new THREE.TubeGeometry(path.curve, 100, 0.016, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xc8e86a, transparent: true, opacity: 0.16, depthWrite: false }),
  );
  tube.castShadow = true;
  range.add(glow, tube);

  const stationMeshes = path.stations.map((point) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.02, 0.0032, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xf3e6d4 }),
    );
    ring.position.copy(point);
    ring.lookAt(camera.position);
    range.add(ring);
    return ring;
  });

  const dotMeshes = Array.from({ length: 8 }, () => {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0xf7efe4,
        roughness: 0.35,
        metalness: 0.05,
        emissive: 0xf4ead8,
        emissiveIntensity: 0.28,
      }),
    );
    dot.visible = false;
    dot.castShadow = true;
    range.add(dot);
    return dot;
  });

  const sim = createSim();
  let raf = 0;
  let last = 0;
  let visible = true;
  let reduced = motion.matches;

  const placeLabels = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    path.stations.forEach((point, index) => {
      const projected = range.localToWorld(point.clone()).project(camera);
      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;
      labelNodes[index].style.transform = `translate(${x}px, ${y + 14}px) translate(-50%, 0)`;
    });
  };

  const paintDots = (state) => {
    dotMeshes.forEach((mesh, index) => {
      const dot = state.dots[index];
      if (!dot) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      mesh.position.copy(dotPosition(path, dot));
      mesh.position.y += 0.014;
    });
  };

  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    stationMeshes.forEach((ring) => ring.lookAt(camera.position));
    placeLabels();
  };

  const render = (state) => {
    if (compact.matches || host.clientWidth < 2) return;
    paintDots(state);
    renderer.render(scene, camera);
    placeLabels();
  };

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  const tick = (now) => {
    raf = 0;
    if (reduced || !visible || document.hidden || compact.matches) return;
    const dt = last ? Math.min(0.033, (now - last) / 1000) : 0.016;
    last = now;
    stepSim(sim, path, dt);
    render(sim);
    raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (reduced || !visible || document.hidden || compact.matches || raf) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };

  const sync = () => {
    reduced = motion.matches;
    resize();
    if (reduced) {
      stop();
      render(simulateTo(STATIC_TIME, path));
      return;
    }
    if (visible && !document.hidden && !compact.matches) start();
    else {
      stop();
      render(sim);
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) start();
      else stop();
    },
    { threshold: 0.08 },
  );
  observer.observe(host);

  const resizeObserver = new ResizeObserver(() => {
    resize();
    render(reduced ? simulateTo(STATIC_TIME, path) : sim);
  });
  resizeObserver.observe(host);
  motion.addEventListener("change", sync);
  compact.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);

  resize();
  render(reduced ? simulateTo(STATIC_TIME, path) : sim);
  start();

  return () => {
    stop();
    observer.disconnect();
    resizeObserver.disconnect();
    motion.removeEventListener("change", sync);
    compact.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
    terrain.geometry.dispose();
    terrain.material.dispose();
    textures.map.dispose();
    tube.geometry.dispose();
    tube.material.dispose();
    glow.geometry.dispose();
    glow.material.dispose();
    stationMeshes.forEach((ring) => {
      ring.geometry.dispose();
      ring.material.dispose();
    });
    dotMeshes.forEach((dot) => {
      dot.geometry.dispose();
      dot.material.dispose();
    });
    renderer.dispose();
    host.replaceChildren();
  };
}
