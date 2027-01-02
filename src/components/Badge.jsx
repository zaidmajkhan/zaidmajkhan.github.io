import { useEffect, useRef } from "react";
import { calm } from "../lib.js";

/** A photo ID on a lanyard. It hangs from the top of the section, and swings when pulled or when it first appears. */
export default function Badge() {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (calm()) return undefined;
    let angle = 0;
    let speed = 0;
    let held = false;
    let raf = 0;
    let last = 0;
    let begun = false;

    const tick = (now) => {
      const time = Math.min(0.04, (now - last) / 1000 || 0);
      last = now;
      if (!held) {
        speed += (-16 * angle - 1.3 * speed) * time;
        angle += speed * time;
      }
      element.style.rotate = `${angle.toFixed(3)}deg`;
      raf = held || Math.abs(angle) > 0.04 || Math.abs(speed) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const pull = (event) => {
      const box = element.parentElement.getBoundingClientRect();
      const x = event.clientX - (box.left + box.width / 2);
      const y = Math.max(160, event.clientY - box.top);
      angle = Math.max(-32, Math.min(32, (-Math.atan2(x, y) * 180) / Math.PI));
      speed = 0;
    };
    const onDown = (event) => {
      held = true;
      element.setPointerCapture(event.pointerId);
      pull(event);
      wake();
    };
    const onMove = (event) => held && pull(event);
    const onUp = () => {
      held = false;
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || begun) return;
        begun = true;
        angle = 11;
        wake();
      },
      { threshold: 0.4 },
    );
    io.observe(element);
    element.addEventListener("pointerdown", onDown);
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerup", onUp);
    element.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      element.removeEventListener("pointerdown", onDown);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerup", onUp);
      element.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div className="badge-hook">
      <div className="badge" ref={ref}>
        <i className="strap" aria-hidden="true" />
        <i className="clip" aria-hidden="true" />
        <div className="badge-card">
          <img src="/assets/portrait.jpg" alt="Zaid Khan" width="460" height="460" loading="lazy" draggable="false" />
          <p>
            <b>Zaid Khan</b>
            Industrial and Systems Engineering
            <br />
            Texas A&amp;M University
          </p>
          <p className="badge-foot">
            <span>3.8 GPA, Engineering Honors</span>
            <span>Dec 2028</span>
          </p>
        </div>
      </div>
    </div>
  );
}
