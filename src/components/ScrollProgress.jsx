import { useEffect, useState } from "react";

/** Thin top-of-viewport scroll progress bar. */
export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const lenis = window.__lenis;
      const scroll = typeof lenis?.scroll === "number" ? lenis.scroll : window.scrollY || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, scroll / max)));
    };
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const id = window.setInterval(() => {
      const lenis = window.__lenis;
      if (!lenis || lenis.__progressBound) return;
      lenis.__progressBound = true;
      lenis.on("scroll", schedule);
    }, 200);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      try {
        window.__lenis?.off?.("scroll", schedule);
      } catch {
        /* ignore */
      }
    };
  }, []);

  return (
    <div className="scroll-progress" aria-hidden="true" role="presentation">
      <span style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}
