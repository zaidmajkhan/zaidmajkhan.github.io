import { useEffect, useRef } from "react";
import { calm, resting } from "../lib.js";
import { AIR } from "../worlds.js";

/**
 * Snow, rain, embers, or leaves, depending on the place. One light canvas, and it rests when the tab is hidden.
 * front: a few large soft ones that pass in front of the page.
 */
export default function Air({ world, front = false }) {
  const ref = useRef(null);
  const target = useRef(world);
  target.current = world;

  useEffect(() => {
    if (calm()) return undefined;
    const canvas = ref.current;
    const context = canvas.getContext("2d");
    if (front && !window.matchMedia("(min-width: 901px)").matches) return undefined;
    const small = window.matchMedia("(max-width: 900px)").matches;
    let now = null;
    let bits = [];
    let level = 0;
    let star = null;
    let raf = 0;
    let last = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const fill = (name) => {
      now = name;
      const air = AIR[name];
      bits = Array.from({ length: front ? Math.round(5 + air.count * 0.05) : Math.round(air.count * (small ? 0.45 : 1)) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: front ? 2 + Math.random() * 1.6 : 0.35 + Math.random() * 0.9,
        t: Math.random() * 9,
      }));
      context.fillStyle = air.color;
      context.strokeStyle = air.color;
    };

    const draw = (stamp) => {
      const dt = resting() && now === target.current && level >= 1 ? 0 : Math.min(0.05, (stamp - last) / 1000 || 0);
      last = stamp;
      /* Clear the air, then let the next world's weather in */
      if (now !== target.current) {
        level -= dt * 2.6;
        if (level <= 0 || !now) fill(target.current);
      } else level = Math.min(1, level + dt * 1.2);
      const air = AIR[now];
      context.clearRect(0, 0, w, h);
      bits.forEach((bit) => {
        bit.t += dt;
        const sway = Math.sin(bit.t * 1.3 + bit.z * 9) * 14;
        bit.x += (air.x * bit.z + (air.kind === "streak" ? 0 : sway)) * dt;
        bit.y += air.y * bit.z * dt;
        if (bit.x < -40) bit.x = w + 30;
        else if (bit.x > w + 40) bit.x = -30;
        if (bit.y < -40) bit.y = h + 30;
        else if (bit.y > h + 40) bit.y = -30;
        const r = air.size * bit.z;
        if (air.kind === "streak") {
          const length = 0.024 + 0.02 * bit.z;
          context.globalAlpha = Math.max(0, level) * (front ? 0.13 : 0.34 * bit.z);
          context.lineWidth = r;
          context.beginPath();
          context.moveTo(bit.x, bit.y);
          context.lineTo(bit.x - air.x * length, bit.y - air.y * length);
          context.stroke();
        } else if (air.kind === "leaf") {
          context.globalAlpha = Math.max(0, level) * (front ? 0.5 : 0.85);
          context.beginPath();
          context.ellipse(bit.x, bit.y, r, r * (0.2 + 0.3 * Math.abs(Math.sin(bit.t * 2.1))), bit.t * 1.2, 0, 7);
          context.fill();
        } else {
          const pulse = front ? 0.16 : air.kind === "glow" ? 0.45 + 0.55 * Math.sin(bit.t * 1.7) ** 2 : 0.85;
          context.globalAlpha = Math.max(0, level) * pulse * Math.min(1, bit.z);
          context.beginPath();
          context.arc(bit.x, bit.y, r, 0, 7);
          context.fill();
          if (air.kind !== "glow") return;
          context.globalAlpha *= 0.16;
          context.beginPath();
          context.arc(bit.x, bit.y, r * 4.2, 0, 7);
          context.fill();
        }
      });
      if (air.shooting && !front && !star && Math.random() < dt * 0.34) star = { x: w * (0.2 + Math.random() * 0.7), y: h * Math.random() * 0.3, t: 0 };
      if (star) {
        star.t += dt * 1.5;
        const p = star.t;
        context.globalAlpha = Math.max(0, level * Math.sin(Math.min(1, p) * Math.PI));
        context.lineWidth = 1.6;
        context.beginPath();
        context.moveTo(star.x - p * 420, star.y + p * 190);
        context.lineTo(star.x - p * 420 + 130, star.y + p * 190 - 59);
        context.stroke();
        if (p >= 1) star = null;
      }
      raf = requestAnimationFrame(draw);
    };

    const onHide = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      if (!document.hidden) raf = requestAnimationFrame(draw);
    };
    const size = new ResizeObserver(() => {
      resize();
      if (now) fill(now);
    });
    resize();
    size.observe(canvas);
    document.addEventListener("visibilitychange", onHide);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [front]);

  return <canvas className={front ? "air air-front" : "air"} ref={ref} aria-hidden="true" />;
}
