import * as THREE from "three";

const CYCLE = 15.4;
const SPAWNS = [0.15, 1.2, 2.25, 3.3, 4.35];
const GATE_CLOSE = 1.35;
const GATE_OPEN = 7.55;
const RELEASE_EVERY = 0.68;
const TRAVEL = 5.4;
const STATIC_TIME = 6.35;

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
    freq *= 2.02;
    amp *= 0.5;
  }
  return value / norm;
}

function ridged(x, z, octaves = 6) {
  let sum = 0;
  let amp = 0.55;
  let freq = 1;
  let weight = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    let n = 1 - Math.abs(noise(x * freq, z * freq) * 2 - 1);
    n *= n;
    n *= weight;
    weight = clamp(n * 2.4, 0, 1);
    sum += n * amp;
    norm += amp;
    freq *= 2.12;
    amp *= 0.48;
  }
  return sum / norm;
}

function ridgeSpine(dx, dz, angle, length, width, amount) {
  const dirx = Math.cos(angle);
  const dirz = Math.sin(angle);
  const along = dx * dirx + dz * dirz;
  if (along < 0 || along > length) return 0;
  const across = -dx * dirz + dz * dirx;
  const t = along / length;
  const spine = Math.exp(-(across * across) / (width * width * (0.45 + t)));
  return spine * amount * Math.sin(Math.PI * t);
}

function mountainHeight(x, z) {
  const warpX = x + (fbm(x * 0.55 + 1.7, z * 0.55) - 0.5) * 0.55;
  const warpZ = z + (fbm(x * 0.55 - 2.4, z * 0.55 + 0.8) - 0.5) * 0.4;
  const dx = warpX - 1.35;
  const dz = warpZ + 0.05;
  const radial = Math.hypot(dx * 0.58, dz * 0.82);
  const mass = Math.pow(clamp(1 - radial / 2.9, 0, 1), 1.02);
  const ridges = ridged(warpX * 0.72 + 3.2, warpZ * 0.68, 5);
  const cuts = ridged(warpX * 1.45 - 1.4, warpZ * 1.35, 4);
  const angle = Math.atan2(dz, dx);
  const chute = Math.pow(Math.abs(Math.sin(angle * 4.0 + fbm(radial * 1.4, angle, 3))), 1.6);

  let height = mass * (1.02 + ridges * 0.88);
  height += mass * (cuts - 0.4) * 0.28;
  height -= mass * chute * clamp((radial - 0.2) / 1.05, 0, 1) * 0.14;
  height += ridgeSpine(dx, dz, 2.85, 2.5, 0.3, 0.55) * mass;
  height += ridgeSpine(dx, dz, 0.12, 2.35, 0.28, 0.48) * mass;
  height += ridgeSpine(dx, dz, -1.15, 1.8, 0.32, 0.3) * mass;

  const summit = Math.pow(clamp(1 - radial / 0.72, 0, 1), 1.35) * 0.62;
  height += summit;
  const shoulder = Math.pow(clamp(1 - Math.hypot(warpX + 0.15, (warpZ - 0.7) * 1.05) / 1.9, 0, 1), 1.2);
  height = Math.max(height, shoulder * (0.28 + ridged(warpX * 0.9, warpZ * 0.85, 4) * 0.22));

  const base = 0.08 + fbm(x * 0.55 + 8.2, z * 0.5, 3) * 0.12;
  height = Math.max(height, base);
  if (height > 1.95) height = 1.95 + (height - 1.95) * 0.22;
  return Math.max(0, height);
}

function ridgeHeight(x, z, seed, span) {
  const warp = fbm(x * 0.45 + seed, z * 0.4 - seed, 4);
  const ridge = ridged(x * 0.7 + seed, z * 0.35, 5);
  const envelope = Math.pow(clamp(1 - Math.abs(z) / span, 0, 1), 1.1);
  return envelope * (0.18 + ridge * 0.95 + warp * 0.22);
}

function paintMountain(height, slope, x) {
  const deep = new THREE.Color("#0c2818");
  const forest = new THREE.Color("#18482c");
  const slopeGreen = new THREE.Color("#24603a");
  const ridge = new THREE.Color("#3d7348");
  const cream = new THREE.Color("#f7e9dc");
  const color = deep.clone();
  color.lerp(forest, clamp(height * 0.7, 0, 1));
  color.lerp(slopeGreen, clamp((height - 0.25) * 0.8, 0, 0.9));
  if (slope > 0.45 || height > 0.95) {
    color.lerp(ridge, clamp((slope - 0.35) * 0.5 + (height - 0.7) * 0.3, 0, 0.65));
  }
  if (height > 1.55) color.lerp(cream, clamp((height - 1.55) / 0.45, 0, 0.8));
  const behindText = clamp((0.35 - x) / 2.6, 0, 1);
  color.multiplyScalar(1 - behindText * 0.48);
  return color;
}

function buildTerrain({ width, depth, segments, heightAt, colorAt, yScale = 1 }) {
  const geometry = new THREE.PlaneGeometry(width, depth, segments, Math.round(segments * (depth / width)));
  geometry.rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i += 1) {
    positions.setY(i, heightAt(positions.getX(i), positions.getZ(i)) * yScale);
  }
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  const colors = [];
  for (let i = 0; i < positions.count; i += 1) {
    const slope = 1 - normals.getY(i);
    const color = colorAt(positions.getY(i), slope, positions.getX(i), positions.getZ(i));
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildSkyline(count) {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({
    color: 0x2a5340,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  let x = -4.6;
  for (let i = 0; i < count; i += 1) {
    const width = 0.07 + hash(i, 1.4) * 0.16;
    const height = 0.16 + hash(i, 3.8) * 0.55;
    const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.06), material);
    building.position.set(x * 0.55 + 1.8, height * 0.5 + 0.72, -2.55);
    group.add(building);
    x += width + 0.035 + hash(i, 6.1) * 0.07;
  }
  return group;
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
  const back = Math.max(0, path.middle - 0.07 * (slot + 1));
  const point = path.curve.getPointAt(clamp(back / path.total, 0, 1));
  point.y += 0.025;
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

function buildPath() {
  const controls = [
    [0.15, 1.15],
    [0.55, 0.72],
    [0.88, 0.28],
    [1.35, -0.02],
    [1.48, 0.22],
    [1.86, 0.62],
    [2.25, 1.05],
  ].map(([x, z]) => new THREE.Vector3(x, mountainHeight(x, z) + 0.035, z));
  const guide = new THREE.CatmullRomCurve3(controls, false, "catmullrom", 0.3);
  const lifted = [];
  for (let i = 0; i <= 80; i += 1) {
    const point = guide.getPoint(i / 80);
    lifted.push(new THREE.Vector3(point.x, mountainHeight(point.x, point.z) + 0.04, point.z));
  }
  const curve = new THREE.CatmullRomCurve3(lifted, false, "catmullrom", 0.08);
  let peakU = 0.5;
  let peakH = -Infinity;
  for (let i = 16; i <= 64; i += 1) {
    const u = i / 80;
    const point = curve.getPointAt(u);
    if (point.y > peakH) {
      peakH = point.y;
      peakU = u;
    }
  }
  const stations = [0.16, peakU, 0.84].map((u) => curve.getPointAt(u));
  const total = curve.getLength();
  let middle = total * 0.5;
  let best = Infinity;
  for (let i = 0; i <= 100; i += 1) {
    const point = curve.getPointAt(i / 100);
    const dist = point.distanceTo(stations[1]);
    if (dist < best) {
      best = dist;
      middle = (i / 100) * total;
    }
  }
  return { curve, total, middle, stations, wait: stations[1] };
}

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl"),
    );
  } catch {
    return false;
  }
}

export function initMountainScene(host) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compact = window.matchMedia("(max-width: 860px)");
  host.classList.remove("hero-canvas--fallback");

  if (!webglAvailable()) {
    host.classList.add("hero-canvas--fallback");
    host.replaceChildren();
    return () => host.classList.remove("hero-canvas--fallback");
  }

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
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !compact.matches, powerPreference: "high-performance" });
  } catch {
    host.classList.add("hero-canvas--fallback");
    host.replaceChildren();
    return () => host.classList.remove("hero-canvas--fallback");
  }

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = false;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x00180c, 8.6, 16);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
  const cameraBase = compact.matches
    ? new THREE.Vector3(0.2, 0.7, 7.8)
    : new THREE.Vector3(0.05, 0.52, 7.1);
  const lookBase = compact.matches
    ? new THREE.Vector3(0.9, 0.85, -0.3)
    : new THREE.Vector3(1.2, 0.78, -0.3);
  camera.position.copy(cameraBase);
  camera.lookAt(lookBase);

  const sun = new THREE.DirectionalLight(0xfff1d8, 2.6);
  sun.position.set(-3.4, 1.55, 3.2);
  sun.castShadow = false;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0006;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 16;
  sun.shadow.camera.left = -6;
  sun.shadow.camera.right = 6;
  sun.shadow.camera.top = 5;
  sun.shadow.camera.bottom = -4;
  scene.add(sun);
  scene.add(new THREE.AmbientLight(0x143222, 0.85));

  const segments = compact.matches ? 72 : 168;
  const mountain = buildTerrain({
    width: 8.4,
    depth: 6.2,
    segments,
    heightAt: mountainHeight,
    colorAt: (height, slope, x) => paintMountain(height, slope, x),
  });
  mountain.position.set(0.2, -0.72, 0.15);
  scene.add(mountain);

  const farPaint = () => new THREE.Color("#143222");
  const midPaint = () => new THREE.Color("#1a3d28");
  const farRidge = buildTerrain({
    width: 12,
    depth: 2.4,
    segments: compact.matches ? 36 : 72,
    heightAt: (x, z) => ridgeHeight(x, z, 4.2, 1.3),
    colorAt: farPaint,
    yScale: 0.85,
  });
  farRidge.position.set(0.8, 0.22, -4.7);
  scene.add(farRidge);

  const midRidge = buildTerrain({
    width: 11,
    depth: 2.6,
    segments: compact.matches ? 40 : 84,
    heightAt: (x, z) => ridgeHeight(x + 1.4, z, 9.1, 1.4),
    colorAt: midPaint,
    yScale: 1,
  });
  midRidge.position.set(-0.15, -0.02, -3.35);
  scene.add(midRidge);

  const skyline = buildSkyline(compact.matches ? 18 : 34);
  scene.add(skyline);

  const path = buildPath();
  const trail = new THREE.Group();
  trail.position.copy(mountain.position);
  trail.visible = !compact.matches;
  labels.style.display = compact.matches ? "none" : "";
  scene.add(trail);

  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(path.curve, compact.matches ? 70 : 150, 0.012, 6, false),
    new THREE.MeshBasicMaterial({ color: 0xc8e86a }),
  );
  trail.add(tube);

  const stationMeshes = path.stations.map((point) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.028, 0.004, 8, 20),
      new THREE.MeshBasicMaterial({ color: 0xf7e9dc }),
    );
    ring.position.copy(point);
    trail.add(ring);
    return ring;
  });

  const dotMeshes = Array.from({ length: 8 }, () => {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xc8e86a }),
    );
    dot.visible = false;
    trail.add(dot);
    return dot;
  });

  const sim = createSim();
  let raf = 0;
  let last = 0;
  let elapsed = 0;
  let visible = true;
  let reduced = motion.matches;

  const placeLabels = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    path.stations.forEach((point, index) => {
      const projected = trail.localToWorld(point.clone()).project(camera);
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
      mesh.position.y += 0.016;
    });
  };

  const drift = (time) => {
    if (reduced || compact.matches) {
      camera.position.copy(cameraBase);
    } else {
      camera.position.set(
        cameraBase.x + Math.sin(time * 0.07) * 0.16,
        cameraBase.y + Math.sin(time * 0.045) * 0.04,
        cameraBase.z + Math.cos(time * 0.05) * 0.08,
      );
    }
    camera.lookAt(lookBase);
  };

  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    stationMeshes.forEach((ring) => ring.lookAt(camera.position));
    placeLabels();
  };

  const render = (state) => {
    if (host.clientWidth < 2) return;
    if (trail.visible) paintDots(state);
    drift(elapsed);
    stationMeshes.forEach((ring) => ring.lookAt(camera.position));
    renderer.render(scene, camera);
    if (trail.visible) placeLabels();
  };

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  const tick = (now) => {
    raf = 0;
    if (reduced || !visible || document.hidden) return;
    const dt = last ? Math.min(0.033, (now - last) / 1000) : 0.016;
    last = now;
    elapsed += dt;
    stepSim(sim, path, dt);
    render(sim);
    raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (reduced || !visible || document.hidden || raf) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };

  const sync = () => {
    reduced = motion.matches;
    resize();
    if (reduced) {
      stop();
      elapsed = 0;
      render(simulateTo(STATIC_TIME, path));
      return;
    }
    if (visible && !document.hidden) start();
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
    { threshold: 0.05 },
  );
  observer.observe(host);

  const resizeObserver = new ResizeObserver(() => {
    resize();
    render(reduced ? simulateTo(STATIC_TIME, path) : sim);
  });
  resizeObserver.observe(host);
  motion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);

  resize();
  render(reduced ? simulateTo(STATIC_TIME, path) : sim);
  start();

  return () => {
    stop();
    observer.disconnect();
    resizeObserver.disconnect();
    motion.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    renderer.dispose();
    host.replaceChildren();
  };
}
