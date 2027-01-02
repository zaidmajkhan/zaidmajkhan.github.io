/**
 * Marbles that fall on the name and pile up. The film is flat video, so they
 * collide with a distance map of the letters and track rendered from the same scene:
 * red = distance to the nearest surface (128 is the surface itself).
 */
const GRAVITY = 2600;
const LIMIT = 70;

export async function createMarbles(canvas, { width, height, map, sprites, radius }) {
  const load = async (src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  };
  const [field, ...balls] = await Promise.all([load(map), ...sprites.map(load)]);
  const reader = document.createElement("canvas");
  reader.width = field.width;
  reader.height = field.height;
  const readerContext = reader.getContext("2d", { willReadFrequently: true });
  readerContext.drawImage(field, 0, 0);
  const pixels = readerContext.getImageData(0, 0, field.width, field.height).data;
  const scale = field.width / width;
  const context = canvas.getContext("2d");
  const list = [];

  const cell = (x, y) => pixels[(Math.min(field.height - 1, Math.max(0, y)) * field.width + Math.min(field.width - 1, Math.max(0, x))) * 4];
  const distance = (x, y) => {
    const u = x * scale - 0.5;
    const v = y * scale - 0.5;
    const i = Math.floor(u);
    const j = Math.floor(v);
    const a = u - i;
    const b = v - j;
    const top = cell(i, j) * (1 - a) + cell(i + 1, j) * a;
    const low = cell(i, j + 1) * (1 - a) + cell(i + 1, j + 1) * a;
    return top * (1 - b) + low * b - 128;
  };

  function step(dt) {
    for (const one of list) {
      one.vy += GRAVITY * dt;
      one.x += one.vx * dt;
      one.y += one.vy * dt;
      const gap = distance(one.x, one.y) - one.r;
      if (gap < 0) {
        const e = 3;
        let nx = distance(one.x + e, one.y) - distance(one.x - e, one.y);
        let ny = distance(one.x, one.y + e) - distance(one.x, one.y - e);
        const size = Math.hypot(nx, ny) || 1;
        nx /= size;
        ny /= size;
        one.x -= nx * gap;
        one.y -= ny * gap;
        const into = one.vx * nx + one.vy * ny;
        if (into < 0) {
          const bounce = into < -140 ? 1.46 : 1;
          one.vx -= nx * into * bounce;
          one.vy -= ny * into * bounce;
          const along = -one.vx * ny + one.vy * nx;
          one.vx += ny * along * 0.012;
          one.vy -= nx * along * 0.012;
        }
      }
    }
    for (let i = 0; i < list.length; i += 1)
      for (let j = i + 1; j < list.length; j += 1) {
        const a = list[i];
        const b = list[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const reach = a.r + b.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= reach * reach || d2 === 0) continue;
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const ny = dy / d;
        const push = (reach - d) / 2;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
        const hit = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (hit < 0) {
          const kick = (hit * (hit < -120 ? 1.5 : 1)) / 2;
          a.vx += nx * kick;
          a.vy += ny * kick;
          b.vx -= nx * kick;
          b.vy -= ny * kick;
        }
      }
  }

  function draw() {
    const k = canvas.width / width;
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (const one of list) {
      const size = one.r * 2 * 1.06 * k;
      context.drawImage(balls[one.kind], one.x * k - size / 2, one.y * k - size / 2, size, size);
    }
  }

  let raf = 0;
  let last = 0;
  const tick = (now) => {
    const time = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    for (let i = 0; i < 4; i += 1) step(time / 4);
    for (let i = list.length - 1; i >= 0; i -= 1) if (list[i].y > height + 80 || list[i].x < -80 || list[i].x > width + 80) list.splice(i, 1);
    draw();
    raf = requestAnimationFrame(tick);
  };

  return {
    drop(x, y = -40, vx = (Math.random() - 0.5) * 160) {
      if (list.length >= LIMIT) list.shift();
      const r = radius * (0.82 + Math.random() * 0.42);
      list.push({ x, y, vx, vy: 0, r, kind: Math.random() < 0.6 ? 0 : 1 + Math.floor(Math.random() * (balls.length - 1)) });
    },
    play() {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(tick);
    },
    pause() {
      cancelAnimationFrame(raf);
    },
    resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      draw();
    },
    count: () => list.length,
  };
}
