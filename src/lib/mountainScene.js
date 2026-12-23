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

function fbm(x, y) {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 5; i += 1) {
    value += amp * noise(x * freq, y * freq);
    freq *= 2.05;
    amp *= 0.5;
  }
  return value;
}

function ridged(x, z) {
  return 1 - Math.abs(fbm(x, z) * 2 - 1);
}

function heightAt(x, z) {
  const peak = Math.exp(-((x - 0.02) ** 2) / 0.08 - ((z + 0.02) ** 2) / 0.11);
  const ridgeL = Math.exp(-((x + 0.42) ** 2) / 0.04 - ((z + 0.04) ** 2) / 0.5) * 0.42;
  const ridgeR = Math.exp(-((x - 0.46) ** 2) / 0.045 - ((z - 0.02) ** 2) / 0.46) * 0.38;
  const spur = Math.exp(-((x - 0.06) ** 2) / 0.07 - ((z - 0.38) ** 2) / 0.08) * 0.34;
  const mask = clamp(1.15 - Math.hypot(x * 0.72, (z + 0.05) * 0.62), 0, 1);
  const ridges = ridged(x * 1.8 + 2.4, z * 1.8) * 0.34 + ridged(x * 4.2, z * 3.8 + 1.2) * 0.12;
  const body = (peak * 1.35 + ridgeL + ridgeR + spur + ridges) * (0.35 + mask * 0.8);
  const fadeX = clamp((1.55 - Math.abs(x)) / 0.28, 0, 1);
  const fadeBack = clamp((1.55 - z) / 0.32, 0, 1);
  return Math.max(0.0, body * fadeX * fadeBack * 0.78);
}

function terrainColor(height, slope) {
  const forest = new THREE.Color("#1d4d2c");
  const moss = new THREE.Color("#3d7340");
  const rock = new THREE.Color("#8b8a78");
  const peak = new THREE.Color("#d5d1c2");
  const color = forest.clone();
  color.lerp(moss, clamp(height * 0.7, 0, 1));
  if (slope > 0.38 || height > 0.72) color.lerp(rock, clamp((slope - 0.28) * 1.6 + (height - 0.55), 0, 1));
  if (height > 1.02) color.lerp(peak, clamp((height - 1.02) / 0.28, 0, 0.55));
  return color;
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
  return path.wait.clone().add(new THREE.Vector3(-0.015 * slot, 0.055 + slot * 0.045, 0.03));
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

function buildTerrain() {
  const geometry = new THREE.PlaneGeometry(3.1, 3.1, 140, 140);
  geometry.rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position;
  const colors = [];
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    positions.setY(i, heightAt(x, z));
  }
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  for (let i = 0; i < positions.count; i += 1) {
    const slope = 1 - normals.getY(i);
    const color = terrainColor(positions.getY(i), slope);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.02,
  });
  return new THREE.Mesh(geometry, material);
}

function buildPath() {
  const controls = [
    [-0.78, 0.4],
    [-0.5, 0.14],
    [-0.24, -0.04],
    [0.0, -0.16],
    [0.28, -0.02],
    [0.54, 0.18],
    [0.8, 0.36],
  ].map(([x, z]) => new THREE.Vector3(x, heightAt(x, z) + 0.035, z));
  const guide = new THREE.CatmullRomCurve3(controls, false, "catmullrom", 0.4);
  const lifted = [];
  for (let i = 0; i <= 56; i += 1) {
    const point = guide.getPoint(i / 56);
    lifted.push(new THREE.Vector3(point.x, heightAt(point.x, point.z) + 0.04, point.z));
  }
  const curve = new THREE.CatmullRomCurve3(lifted, false, "catmullrom", 0.15);
  const stations = [0.18, 0.5, 0.82].map((u) => curve.getPointAt(u));
  const total = curve.getLength();
  let middle = total * 0.5;
  let best = Infinity;
  for (let i = 0; i <= 80; i += 1) {
    const point = curve.getPointAt(i / 80);
    const dist = point.distanceTo(stations[1]);
    if (dist < best) {
      best = dist;
      middle = (i / 80) * total;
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
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x00140c, 4.4, 7.2);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 24);
  camera.position.set(0.04, 0.72, 4.7);
  camera.lookAt(0.0, 0.78, 0.0);

  scene.add(new THREE.HemisphereLight(0xe7f6d8, 0x06140c, 0.42));
  const sun = new THREE.DirectionalLight(0xfff1d0, 2.15);
  sun.position.set(-2.2, 2.8, 1.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 10;
  sun.shadow.camera.left = -2.4;
  sun.shadow.camera.right = 2.4;
  sun.shadow.camera.top = 2.4;
  sun.shadow.camera.bottom = -2.4;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xb7efc0, 0.55);
  rim.position.set(2.1, 1.1, -1.6);
  scene.add(rim);

  const range = new THREE.Group();
  range.scale.set(1.32, 1.18, 1.32);
  range.position.set(0.2, -0.46, 0.12);
  scene.add(range);

  const terrain = buildTerrain();
  terrain.castShadow = true;
  terrain.receiveShadow = true;
  range.add(terrain);

  const rear = buildTerrain();
  rear.scale.set(0.82, 0.72, 0.82);
  rear.position.set(-0.55, -0.04, -0.85);
  rear.material = rear.material.clone();
  rear.material.color = new THREE.Color("#6d8a72");
  range.add(rear);

  const path = buildPath();
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(path.curve, 140, 0.01, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xc8e86a, transparent: true, opacity: 0.92 }),
  );
  const glow = new THREE.Mesh(
    new THREE.TubeGeometry(path.curve, 90, 0.022, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xc8e86a, transparent: true, opacity: 0.18, depthWrite: false }),
  );
  range.add(glow, tube);

  const stationMeshes = path.stations.map((point) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.028, 0.004, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xf7e9dc }),
    );
    ring.position.copy(point);
    ring.lookAt(camera.position);
    range.add(ring);
    return ring;
  });

  const dotMeshes = Array.from({ length: 8 }, () => {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xf7e9dc }),
    );
    dot.visible = false;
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
      labelNodes[index].style.transform = `translate(${x}px, ${y + 16}px) translate(-50%, 0)`;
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
      mesh.position.y += 0.018;
    });
  };

  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
    rear.geometry.dispose();
    rear.material.dispose();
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
