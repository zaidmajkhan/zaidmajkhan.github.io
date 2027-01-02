import { useEffect, useRef } from "react";
import { calm } from "../lib.js";

/**
 * Plays a rendered frame sequence from a progress value (0 to 1) instead of a clock.
 * Phones get smaller frames from the matching -small folder.
 * Frames load coarse to fine, so scrubbing works before every frame has arrived.
 * focus is the horizontal point kept in view when a narrow screen crops the frame.
 */
export default function Film({ name, count, progress, still = 0, focus = 0.5, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext("2d");
    const frames = new Array(count);
    let shown = calm() ? still : progress.current;
    let drawn = -1;
    let raf = 0;
    let started = false;
    let alive = true;

    const nearest = (index) => {
      for (let d = 0; d < count; d += 1) {
        if (frames[index - d]) return index - d;
        if (frames[index + d]) return index + d;
      }
      return -1;
    };

    const draw = (force) => {
      const index = nearest(Math.round(shown * (count - 1)));
      if (index < 0 || (index === drawn && !force)) return;
      const image = frames[index];
      const scale = Math.max(canvas.width / image.width, canvas.height / image.height);
      const w = image.width * scale;
      const h = image.height * scale;
      const x = Math.min(0, Math.max(canvas.width - w, canvas.width / 2 - w * focus));
      context.drawImage(image, x, (canvas.height - h) / 2, w, h);
      drawn = index;
      canvas.dataset.ready = "true";
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      draw(true);
    };

    const tick = () => {
      if (!calm()) {
        const gap = progress.current - shown;
        shown = Math.abs(gap) < 0.0004 ? progress.current : shown + gap * 0.2;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };

    const load = () => {
      started = true;
      const folder = window.matchMedia("(max-width: 900px)").matches ? `${name}-small` : name;
      const order = [];
      const seen = new Set();
      const first = Math.round((calm() ? still : 0) * (count - 1));
      [first].concat(...[16, 8, 4, 2, 1].map((step) => Array.from({ length: Math.ceil(count / step) }, (_, i) => i * step))).forEach((i) => {
        if (!seen.has(i)) order.push(i);
        seen.add(i);
      });
      if (calm()) order.length = 1;
      const next = () => {
        const index = order.shift();
        if (index === undefined || !alive) return;
        const image = new Image();
        image.src = `/film/${folder}/${String(index).padStart(3, "0")}.webp`;
        image
          .decode()
          .then(() => {
            frames[index] = image;
            draw(Math.abs(index - drawn) < 16);
          })
          .catch(() => {})
          .finally(next);
      };
      for (let i = 0; i < 6; i += 1) next();
    };

    const near = new IntersectionObserver(([entry]) => entry.isIntersecting && !started && load(), { rootMargin: "150% 0px" });
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(tick);
    });
    const size = new ResizeObserver(resize);
    near.observe(canvas);
    visible.observe(canvas);
    size.observe(canvas);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      near.disconnect();
      visible.disconnect();
      size.disconnect();
    };
  }, [name, count, progress, still, focus]);

  return <canvas ref={ref} className={`film ${className}`} aria-hidden="true" />;
}
