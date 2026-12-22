import { useEffect, useRef } from "react";
import SaturnLogo from "./SaturnLogo.jsx";

/**
 * Scroll-linked watermark. No perpetual rAF — updates on scroll/resize only.
 * Stays on for the whole page and moves with scroll progress.
 */
export default function PlanetBackdrop({ visible = true }) {
  const ref = useRef(null);
  const washRef = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !visible) return undefined;

    let raf = 0;
    let lenisOff = null;
    let lenisTimer = 0;

    const sync = () => {
      raf = 0;
      const lenis = window.__lenis;
      const scroll = typeof lenis?.scroll === "number" ? lenis.scroll : window.scrollY || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scroll / max));

      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const topClear = Math.max(108, vh * 0.14);
      const bottomPad = Math.max(36, vh * 0.06);
      const gap = 18;

      el.style.width = "";
      el.style.height = "";
      const naturalW = el.offsetWidth || 1;
      const naturalH = el.offsetHeight || 1;

      const divider = [...document.querySelectorAll("#hero .border-t")].find(
        (node) => node.getClientRects().length > 0,
      );
      const dividerTop = divider?.getBoundingClientRect().top;
      const dividerOnScreen =
        typeof dividerTop === "number" && dividerTop > topClear + gap + 72 && dividerTop < vh;

      let sizeH = naturalH;
      if (dividerOnScreen) {
        const maxH = dividerTop - gap - topClear;
        if (maxH < naturalH) {
          const ratio = Math.max(0.2, maxH / naturalH);
          sizeH = naturalH * ratio;
          el.style.width = `${naturalW * ratio}px`;
          el.style.height = `${sizeH}px`;
        }
      }

      const travel = Math.max(0, vh - topClear - bottomPad - sizeH);
      let y = topClear + progress * travel;
      if (dividerOnScreen) {
        y = Math.min(y, dividerTop - gap - sizeH);
      }
      y = Math.max(0, y);
      const scrollX = Math.sin(progress * Math.PI * 2) * Math.min(44, vw * 0.034);

      el.style.setProperty("--planet-x", `${scrollX}px`);
      el.style.setProperty("--planet-y", `${y}px`);
      el.style.setProperty("--planet-scale", "1");
      el.dataset.progress = progress.toFixed(3);

      const band = document.getElementById("experience");
      const rect = band?.getBoundingClientRect();
      const overForest = !!rect && rect.top < vh * 0.72 && rect.bottom > vh * 0.28;
      el.classList.toggle("is-on-forest", overForest);
      const wash = washRef.current;
      if (wash && rect) {
        const top = Math.max(0, rect.top);
        const bottom = Math.min(vh, rect.bottom);
        wash.style.top = `${top}px`;
        wash.style.height = `${Math.max(0, bottom - top)}px`;
        wash.style.opacity = bottom > top ? "1" : "0";
      }
    };

    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(sync);
    };

    const attachLenis = () => {
      if (lenisOff) return true;
      const lenis = window.__lenis;
      if (!lenis) return false;
      lenis.on("scroll", schedule);
      lenisOff = () => {
        try {
          lenis.off("scroll", schedule);
        } catch {
          /* ignore */
        }
      };
      return true;
    };

    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    if (!attachLenis()) {
      lenisTimer = window.setInterval(() => {
        if (attachLenis()) window.clearInterval(lenisTimer);
      }, 250);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(lenisTimer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      lenisOff?.();
    };
  }, [visible]);

  return (
    <>
      <div ref={washRef} className="forest-wash" aria-hidden="true" />
      <div
        ref={ref}
        className={`planet-backdrop${visible ? " is-on" : ""}`}
        aria-hidden="true"
        role="presentation"
      >
        <SaturnLogo className="planet-logo" />
      </div>
    </>
  );
}
