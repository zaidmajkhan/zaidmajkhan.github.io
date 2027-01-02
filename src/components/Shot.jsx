import { useRef, useState } from "react";
import { calm } from "../lib.js";

/** Rendered still with a loading shimmer. With a mouse it tilts, and light follows the cursor. */
export default function Shot({ name, alt, children, tilt = true }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  function onPointerMove(event) {
    if (!tilt || event.pointerType !== "mouse" || calm()) return;
    const box = ref.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    ref.current.style.setProperty("--rx", `${(0.5 - y) * 3.4}deg`);
    ref.current.style.setProperty("--ry", `${(x - 0.5) * 4.6}deg`);
    ref.current.style.setProperty("--gx", `${x * 100}%`);
    ref.current.style.setProperty("--gy", `${y * 100}%`);
    ref.current.dataset.lit = "true";
  }

  function onPointerLeave() {
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
    ref.current.dataset.lit = "false";
  }

  return (
    <div className="shot" ref={ref} data-ready={ready} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <div className="shot-plane">
        <picture>
          <source media="(max-width: 900px)" srcSet={`/shots/${name}-tall.webp`} />
          <img src={`/shots/${name}.webp`} alt={alt} loading="lazy" decoding="async" onLoad={() => setReady(true)} ref={(img) => img?.complete && img.naturalWidth && setReady(true)} />
        </picture>
        {children}
        <i className="glare" aria-hidden="true" />
      </div>
      <i className="skeleton" aria-hidden="true" />
    </div>
  );
}
