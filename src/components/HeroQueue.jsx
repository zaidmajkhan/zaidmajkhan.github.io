import { useEffect, useRef } from "react";

const LIME = "200, 232, 106";
const CREAM = "247, 233, 220";
const CYCLE = 15.4;
const SPAWNS = [0.15, 1.2, 2.25, 3.3, 4.35];
const GATE_CLOSE = 1.35;
const GATE_OPEN = 7.55;
const RELEASE_EVERY = 0.68;
const TRAVEL = 5.4;
const STATIC_TIME = 6.35;
const QUEUE_GAP = 15;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function ease(t) {
  return t * t * (3 - 2 * t);
}

function buildPath(width, height) {
  const points = [
    [0.03 * width, 0.82 * height],
    [0.2 * width, 0.64 * height],
    [0.35 * width, 0.38 * height],
    [0.5 * width, 0.26 * height],
    [0.65 * width, 0.36 * height],
    [0.8 * width, 0.6 * height],
    [0.97 * width, 0.78 * height],
  ];
  const lengths = [0];
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    lengths.push(lengths[i - 1] + Math.hypot(dx, dy));
  }
  return { points, lengths, total: lengths[lengths.length - 1], middle: lengths[3] };
}

function pointAt(path, distance) {
  const target = clamp(distance, 0, path.total);
  let index = 1;
  while (index < path.lengths.length && path.lengths[index] < target) index += 1;
  const start = path.points[index - 1];
  const end = path.points[index] || start;
  const span = path.lengths[index] - path.lengths[index - 1] || 1;
  const t = (target - path.lengths[index - 1]) / span;
  return {
    x: start[0] + (end[0] - start[0]) * t,
    y: start[1] + (end[1] - start[1]) * t,
  };
}

function queuePoint(path, slot) {
  const station = path.points[3];
  return {
    x: station[0] - slot * 6,
    y: station[1] - 18 - slot * QUEUE_GAP,
  };
}

function createSim() {
  return {
    time: 0,
    spawned: 0,
    releasedAt: -1,
    dots: [],
  };
}

function resetSim(sim) {
  sim.spawned = 0;
  sim.releasedAt = -1;
  sim.dots = [];
}

function stepSim(sim, path, dt) {
  sim.time += dt;
  if (sim.time >= CYCLE) {
    sim.time -= CYCLE;
    resetSim(sim);
  }

  const cycle = sim.time;
  while (sim.spawned < SPAWNS.length && cycle >= SPAWNS[sim.spawned]) {
    sim.dots.push({
      dist: 0,
      queued: false,
      slot: 0,
      from: null,
      blend: 1,
    });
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
      !dot.queued &&
      dot.dist < path.middle &&
      next >= path.middle &&
      (holding || sim.dots.some((other) => other.queued));
    if (blocked) {
      const slot = sim.dots.filter((other) => other.queued).length;
      dot.queued = true;
      dot.slot = slot;
      dot.from = pointAt(path, dot.dist);
      dot.blend = 0;
      dot.dist = path.middle;
      return;
    }
    dot.dist = next;
    if (dot.blend < 1) dot.blend = Math.min(1, dot.blend + dt * 2.2);
  });

  sim.dots = sim.dots.filter((dot) => dot.queued || dot.dist < path.total + 8);
}

function dotPosition(path, dot) {
  if (dot.queued) {
    const slot = queuePoint(path, dot.slot);
    if (!dot.from || dot.blend >= 1) return slot;
    const t = ease(dot.blend);
    return {
      x: dot.from.x + (slot.x - dot.from.x) * t,
      y: dot.from.y + (slot.y - dot.from.y) * t,
    };
  }
  const along = pointAt(path, dot.dist);
  if (!dot.from || dot.blend >= 1) return along;
  const t = ease(dot.blend);
  return {
    x: dot.from.x + (along.x - dot.from.x) * t,
    y: dot.from.y + (along.y - dot.from.y) * t,
  };
}

function drawScene(ctx, width, height, sim) {
  const path = buildPath(width, height);
  ctx.clearRect(0, 0, width, height);

  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  path.points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = `rgba(${CREAM}, 0.34)`;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  path.points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = `rgba(${LIME}, 0.42)`;
  ctx.lineWidth = 1;
  ctx.setLineDash([1.5, 7]);
  ctx.stroke();
  ctx.setLineDash([]);

  const queued = sim.dots.filter((dot) => dot.queued).length;
  if (queued) {
    const top = queuePoint(path, queued - 1);
    const station = path.points[3];
    ctx.beginPath();
    ctx.moveTo(station[0], station[1]);
    ctx.lineTo(top.x, top.y);
    ctx.strokeStyle = `rgba(${CREAM}, 0.28)`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  const stationLabels = ["Arrive", "Wait", "Clear"];
  [1, 3, 5].forEach((index, stationIndex) => {
    const [x, y] = path.points[index];
    const radius = stationIndex === 1 ? 11 : 9;
    ctx.beginPath();
    ctx.strokeStyle = `rgba(${CREAM}, 0.55)`;
    ctx.lineWidth = 1;
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.strokeStyle = `rgba(${LIME}, 0.7)`;
    ctx.arc(x, y, radius - 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = `rgba(${LIME}, 0.8)`;
    ctx.arc(x, y, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "600 11px Figtree, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = `rgba(${CREAM}, 0.72)`;
    ctx.fillText(stationLabels[stationIndex], x, y + radius + 16);
  });

  sim.dots.forEach((dot) => {
    const point = dotPosition(path, dot);
    const fadeIn = clamp(dot.dist / 28, 0, 1);
    const fadeOut = clamp((path.total - dot.dist) / 28, 0, 1);
    const alpha = dot.queued ? 0.9 : Math.min(fadeIn, fadeOut);
    ctx.beginPath();
    ctx.fillStyle = `rgba(${LIME}, ${0.88 * alpha})`;
    ctx.arc(point.x, point.y, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.strokeStyle = `rgba(${CREAM}, ${0.35 * alpha})`;
    ctx.lineWidth = 1;
    ctx.arc(point.x, point.y, 5.2, 0, Math.PI * 2);
    ctx.stroke();
  });
}

function simulateTo(time, path) {
  const sim = createSim();
  const steps = Math.max(1, Math.round(time / 0.016));
  const dt = time / steps;
  for (let i = 0; i < steps; i += 1) stepSim(sim, path, dt);
  return sim;
}

export default function HeroQueue() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 860px)");
    const sim = createSim();
    let path = buildPath(1, 1);
    let pathTotal = 1;
    let raf = 0;
    let last = 0;
    let visible = true;
    let reduced = motion.matches;

    const sized = () => canvas.clientWidth > 1 && canvas.clientHeight > 1 && !compact.matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      path = buildPath(Math.max(width, 1), Math.max(height, 1));
      if (pathTotal > 1 && path.total !== pathTotal) {
        const scale = path.total / pathTotal;
        sim.dots.forEach((dot) => {
          dot.dist *= scale;
        });
      }
      pathTotal = path.total;
    };

    const paint = () => {
      if (!sized()) return;
      drawScene(ctx, canvas.clientWidth, canvas.clientHeight, reduced ? simulateTo(STATIC_TIME, path) : sim);
    };

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };

    const tick = (now) => {
      raf = 0;
      if (reduced || !visible || document.hidden || !sized()) return;
      const dt = last ? Math.min(0.033, (now - last) / 1000) : 0.016;
      last = now;
      stepSim(sim, path, dt);
      paint();
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (reduced || !visible || document.hidden || !sized() || raf) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };

    const sync = () => {
      reduced = motion.matches;
      resize();
      if (reduced) {
        stop();
        paint();
        return;
      }
      if (visible && !document.hidden && sized()) start();
      else {
        stop();
        paint();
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
    observer.observe(canvas);

    const onResize = () => {
      resize();
      paint();
    };

    resize();
    paint();
    start();

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(canvas);
    motion.addEventListener("change", sync);
    compact.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      motion.removeEventListener("change", sync);
      compact.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
