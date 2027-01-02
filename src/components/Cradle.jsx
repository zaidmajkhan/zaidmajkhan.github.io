import { useEffect, useRef } from "react";
import { calm } from "../lib.js";

/* Rendered frames: the whole scene at rest, plus a crop for every degree each end ball can swing */
const DEGREES = 34;
const SIZE = [1920, 1080];
const CROPS = { l: [105, 216], r: [633, 206] };
const CENTRE = 0.3; // where the cradle sits across the picture
const STRING = 0.17; // string length as a share of the picture width
const PACE = 4.65; // radians per second, a swing about every 1.35 s

/**
 * A Newton's cradle with one ball per job. One angle drives it: negative lifts the left ball, positive the
 * right. It starts with a push, settles within seconds, and scrolling or dragging adds energy.
 */
export default function Cradle() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext("2d");
    const frames = { l: [], r: [] };
    const rest = new Image();
    const view = { scale: 1, x: 0, y: 0 };
    let angle = 0;
    let speed = 0;
    let held = false;
    let started = false;
    let visible = false;
    let raf = 0;
    let last = 0;
    let alive = true;

    const draw = () => {
      if (!rest.naturalWidth) return;
      context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
      context.globalAlpha = 1;
      context.drawImage(rest, 0, 0, ...SIZE);
      const side = angle < 0 ? "l" : "r";
      const size = Math.min(DEGREES, Math.abs(angle));
      const whole = Math.floor(size);
      /* Blend the two nearest frames so the swing has no steps */
      [[whole, 1], [whole + 1, size - whole]].forEach(([degree, alpha]) => {
        const frame = frames[side][degree];
        if (!frame || alpha < 0.02) return;
        context.globalAlpha = alpha;
        context.drawImage(frame, ...CROPS[side]);
      });
    };

    const tick = (now) => {
      const time = Math.min(0.04, (now - last) / 1000 || 0);
      last = now;
      if (!held) {
        for (let i = 0; i < 4; i += 1) {
          speed += (-PACE * PACE * angle - 1.15 * speed) * (time / 4);
          angle += speed * (time / 4);
        }
        angle = Math.max(-DEGREES, Math.min(DEGREES, angle));
      }
      draw();
      const moving = held || Math.hypot(angle, speed / PACE) > 0.25;
      if (!moving) angle = speed = 0;
      raf = visible && moving ? requestAnimationFrame(tick) : 0;
      if (!raf) draw();
    };
    const wake = () => {
      if (raf || !visible || calm()) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      view.scale = Math.max(canvas.width / SIZE[0], canvas.height / SIZE[1]);
      const w = SIZE[0] * view.scale;
      const middle = window.matchMedia("(max-width: 900px)").matches ? 0.5 : 0.27;
      view.x = Math.min(0, Math.max(canvas.width - w, canvas.width * middle - w * CENTRE));
      view.y = (canvas.height - SIZE[1] * view.scale) / 2;
      draw();
    };

    const load = async () => {
      rest.src = "/film/cradle/rest.webp";
      await rest.decode().catch(() => {});
      if (!alive) return;
      draw();
      canvas.dataset.ready = "true";
      if (calm()) return;
      const names = [];
      for (let d = DEGREES; d > 0; d -= 1) names.push(["l", d], ["r", d]);
      await Promise.all(
        names.map(async ([side, d]) => {
          const image = new Image();
          image.src = `/film/cradle/${side}${String(d).padStart(2, "0")}.webp`;
          await image.decode().catch(() => {});
          if (image.naturalWidth) frames[side][d] = image;
        }),
      );
      if (!alive) return;
      started = true;
      if (visible) push();
    };
    let pushed = false;
    const onAir = () => Number(canvas.closest(".shot")?.style.opacity || 0) > 0.6;
    const push = () => {
      if (pushed || !onAir()) return;
      pushed = true;
      speed = -30 * PACE;
      wake();
    };

    let from = window.scrollY;
    const onScroll = () => {
      const moved = Math.min(60, Math.abs(window.scrollY - from));
      from = window.scrollY;
      if (!started || !visible || held) return;
      push();
      if (Math.hypot(angle, speed / PACE) < 17) speed += (speed < 0 ? -1 : 1) * moved * 0.22;
      wake();
    };

    /* Pull either end ball and let go */
    const place = (event) => {
      const box = canvas.getBoundingClientRect();
      const ratio = canvas.width / box.width;
      const w = SIZE[0] * view.scale;
      const x = (event.clientX - box.left) * ratio - view.x - w * CENTRE;
      const end = w * 0.085;
      const pull = Math.max(0, Math.abs(x) - end) / (w * STRING);
      angle = Math.sign(x) * Math.min(DEGREES, (Math.asin(Math.min(0.95, pull)) * 180) / Math.PI);
      speed = 0;
    };
    const onDown = (event) => {
      if (!started || calm()) return;
      held = true;
      pushed = true;
      canvas.setPointerCapture(event.pointerId);
      place(event);
      wake();
    };
    const onMove = (event) => held && place(event);
    const onUp = () => {
      held = false;
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        load();
      },
      { rootMargin: "120% 0px" },
    );
    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && started) push();
        if (visible) wake();
      },
      { threshold: 0.35 },
    );
    const size = new ResizeObserver(resize);
    near.observe(canvas);
    seen.observe(canvas);
    size.observe(canvas);
    window.addEventListener("scroll", onScroll, { passive: true });
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      near.disconnect();
      seen.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return <canvas ref={ref} className="film cradle" aria-hidden="true" />;
}
