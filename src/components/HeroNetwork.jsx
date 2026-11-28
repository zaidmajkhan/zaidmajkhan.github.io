import { useEffect, useRef } from "react";

/**
 * Low-cost Systems / Signal / Care motif: soft node network on the hero right.
 * Pauses under prefers-reduced-motion (static frame only).
 */
export default function HeroNetwork({ className = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = true;
    const nodes = [
      { x: 0.18, y: 0.28, r: 2.2, phase: 0.2 },
      { x: 0.42, y: 0.18, r: 1.8, phase: 1.1 },
      { x: 0.68, y: 0.32, r: 2.4, phase: 2.0 },
      { x: 0.32, y: 0.52, r: 1.6, phase: 0.7 },
      { x: 0.55, y: 0.58, r: 2.0, phase: 1.6 },
      { x: 0.78, y: 0.55, r: 1.7, phase: 2.4 },
      { x: 0.22, y: 0.78, r: 1.9, phase: 0.4 },
      { x: 0.48, y: 0.82, r: 2.1, phase: 1.3 },
      { x: 0.72, y: 0.78, r: 1.5, phase: 2.8 },
    ];
    const edges = [
      [0, 1],
      [1, 2],
      [0, 3],
      [1, 4],
      [2, 5],
      [3, 4],
      [4, 5],
      [3, 6],
      [4, 7],
      [5, 8],
      [6, 7],
      [7, 8],
      [1, 3],
      [2, 4],
    ];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const { clientWidth: w, clientHeight: h } = canvas;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t = 0) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);

      // Soft grid
      ctx.strokeStyle = "rgba(200, 232, 106, 0.07)";
      ctx.lineWidth = 1;
      const step = 36;
      for (let x = 0; x <= w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const pts = nodes.map((n) => {
        const drift = reduced ? 0 : Math.sin(t * 0.00035 + n.phase) * 4;
        return {
          x: n.x * w + drift,
          y: n.y * h + Math.cos(t * 0.0003 + n.phase) * (reduced ? 0 : 3),
          r: n.r,
        };
      });

      ctx.strokeStyle = "rgba(200, 232, 106, 0.18)";
      ctx.lineWidth = 1;
      edges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(pts[a].x, pts[a].y);
        ctx.lineTo(pts[b].x, pts[b].y);
        ctx.stroke();
      });

      pts.forEach((p) => {
        ctx.beginPath();
        ctx.fillStyle = "rgba(200, 232, 106, 0.55)";
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.strokeStyle = "rgba(247, 233, 220, 0.2)";
        ctx.arc(p.x, p.y, p.r + 5, 0, Math.PI * 2);
        ctx.stroke();
      });
    };

    resize();
    draw(0);
    const onResize = () => {
      resize();
      draw(performance.now());
    };
    window.addEventListener("resize", onResize);

    if (!reduced) {
      const tick = (now) => {
        if (!running) return;
        draw(now);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`hero-network ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
