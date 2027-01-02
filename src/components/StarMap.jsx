import { useEffect, useRef, useState } from "react";
import { calm, resting } from "../lib.js";
import { createPlanets } from "../planets.js";
import { WORLDS } from "../worlds.js";

/* Scenery on the map that is not a section: the corner planet and Earth */
const EXTRAS = [
  { wide: [-3.4, 4, 12.2], phone: [-8, 2, 24], ball: { skin: "mercury", glow: [0.9, 0.62, 0.4], sun: [0.75, 0.1, 0.65], dark: 1, speed: 0.01 } },
  { wide: [50, 0, 60], phone: [50, 0, 118], apex: [66.4, 69], ball: { skin: "earth", kind: "earth", from: 0.35, pitch: -0.95, speed: 0.012 } },
];

const portrait = (w, h) => w < h;
/* One unit is a hundredth of the width, held back on short wide screens */
const unit = (w, h) => (portrait(w, h) ? Math.min(w / 100, h / 190) : Math.min(w / 100, h / 54));
const drift = (r) => 3 + Math.min(r, 12) * 1.1;

/** The fine lines drawn over space: a grid, the Traveler's circles, the sunburst, and the frame. */
function Lines() {
  const rays = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <>
      <svg className="map-grid" viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true">
        {[16, 48, 80, 112, 144].map((x) => (
          <path key={x} d={`M${x} 0V90`} />
        ))}
        {[18, 33.75, 54, 72].map((y) => (
          <path key={y} d={`M0 ${y}H160`} />
        ))}
        <path className="scratch" d="M26 12L36 17M30 11L41 15M17 42L26 35M18 44L28 36.500M112 78L121 73M128 9L134 13" />
      </svg>
      <svg className="map-halo" viewBox="-200 -200 400 400" aria-hidden="true">
        <circle r="66" />
        <circle r="70" strokeDasharray="1 5" />
        <circle r="112" strokeDasharray="0.6 3.2" strokeWidth="5" />
        <circle r="116" />
        <circle r="172" />
        <circle r="187" pathLength="360" strokeDasharray="40 20 8 22" />
        <path d="M-116 0H116M0-172V172M-82-82L82 82M-82 82L82-82M-116 0L0-116L116 0L0 116Z" />
        {[0, 90, 180, 270].map((turn) => (
          <path key={turn} className="tick" d="M0-180L4-187L0-194L-4-187Z" transform={`rotate(${turn})`} />
        ))}
      </svg>
      <svg className="map-sunburst" viewBox="-130 -130 260 260" aria-hidden="true">
        <circle r="44" />
        <circle r="62" />
        <circle r="66" strokeDasharray="1.400 3" strokeWidth="5" />
        <circle r="84" />
        {rays.map((turn, i) => (
          <path key={turn} d={i % 2 ? "M-5-84L0-104L5-84" : "M-9-84L0-124L9-84M0-62V-84"} transform={`rotate(${turn})`} />
        ))}
        {[0, 45, 90, 135].map((turn) => (
          <path key={turn} d="M0-44L14 0L0 44L-14 0Z" transform={`rotate(${turn})`} />
        ))}
      </svg>
      <i className="map-beam" aria-hidden="true" />
      <i className="map-vignette" aria-hidden="true" />
      <i className="map-grain" aria-hidden="true" />
      <i className="map-frame" aria-hidden="true" />
    </>
  );
}

/** The card that opens beside the cursor. */
function Tip({ world }) {
  return (
    <div className="tip" aria-hidden="true" data-on={Boolean(world)}>
      {world ? (
        <>
          <header>
            <b>{world.name}</b>
            <span>{world.world}</span>
          </header>
          <p>{world.tip[0]}</p>
          {world.tip.length > 1 ? (
            <ul>
              {world.tip.slice(1).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : null}
          <footer>Select</footer>
        </>
      ) : null}
    </div>
  );
}

/**
 * The map itself, used for the opening and for the star map window. onPick gets the section id.
 * here: the section the reader is in.
 */
export default function StarMap({ onPick, here = "", label }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const hot = useRef(-1);
  const [tip, setTip] = useState(-1);
  const [flat, setFlat] = useState(false);
  hot.current = tip;

  useEffect(() => {
    const element = root.current;
    const planets = createPlanets(canvas.current);
    setFlat(!planets);
    if (!planets) return undefined;
    const still = calm();
    const warm = WORLDS.map(() => 0);
    const at = { x: 0, y: 0 };
    let raf = 0;
    let last = performance.now();
    let time = 20;
    let seen = true;
    let size = [0, 0];

    const draw = () => {
      const [w, h] = size;
      const u = unit(w, h);
      const key = portrait(w, h) ? "phone" : "wide";
      const place = ({ [key]: [x, y, r], ball, apex }, i) => {
        const shift = ball.kind === "earth" ? 5 : drift(r);
        const top = apex ? (h * apex[key === "wide" ? 0 : 1]) / 100 + r * u : (h * y) / 100;
        return { x: (w * x) / 100 - at.x * shift, y: top - at.y * shift * 0.7, r: r * u, ball, hot: warm[i] ?? 0 };
      };
      planets.draw([...EXTRAS.map((extra) => place(extra, -1)), ...WORLDS.map((world, i) => (world.ball ? place(world, i) : null)).filter(Boolean)], time);
    };
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!resting()) time += dt;
      const style = getComputedStyle(document.documentElement);
      at.x = Number(style.getPropertyValue("--mx")) || 0;
      at.y = Number(style.getPropertyValue("--my")) || 0;
      warm.forEach((value, i) => (warm[i] += ((hot.current === i ? 1 : 0) - value) * Math.min(1, dt * 9)));
      draw();
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      if (still) draw();
      else if (seen && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const box = new ResizeObserver(() => {
      size = [element.clientWidth, element.clientHeight];
      if (!size[0]) return;
      planets.resize();
      draw();
    });
    /* The opening sits still behind the page, so its own visibility says when to rest */
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      run();
    });
    const onRest = () => {
      seen = getComputedStyle(element).visibility !== "hidden" && element.clientWidth > 0;
      run();
    };
    box.observe(element);
    watch.observe(element);
    document.addEventListener("visibilitychange", run);
    window.addEventListener("map-rest", onRest);
    planets.load([...EXTRAS, ...WORLDS].map(({ ball }) => ball?.skin).filter(Boolean)).then(() => {
      element.dataset.ready = "true";
      run();
    });
    return () => {
      cancelAnimationFrame(raf);
      box.disconnect();
      watch.disconnect();
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("map-rest", onRest);
      planets.end();
    };
  }, []);

  /* The card follows the cursor and turns away from the edges */
  function follow(event) {
    if (event.pointerType === "touch") return;
    const box = root.current.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    root.current.style.setProperty("--tx", `${Math.round(x + (x > box.width - 380 ? -352 : 26))}px`);
    root.current.style.setProperty("--ty", `${Math.round(Math.min(y + 18, box.height - 250))}px`);
  }

  function focus(event, i) {
    if (!event.currentTarget.matches(":focus-visible") || root.current.clientWidth < 700) return;
    const box = root.current.getBoundingClientRect();
    const at = event.currentTarget.getBoundingClientRect();
    const x = at.right - box.left;
    root.current.style.setProperty("--tx", `${Math.round(x > box.width - 380 ? at.left - box.left - 340 : x + 12)}px`);
    root.current.style.setProperty("--ty", `${Math.round(Math.min(at.top - box.top, box.height - 250))}px`);
    setTip(i);
  }

  return (
    <div className="map" ref={root} data-flat={flat} onPointerMove={follow}>
      <div className="map-space" aria-hidden="true" />
      <canvas className="map-planets" ref={canvas} aria-hidden="true" />
      <Lines />
      <nav aria-label={label}>
        <ul>
          {WORLDS.map(({ id, name, world, wide, phone, disc, spire, lead }, i) => (
            <li
              key={id}
              data-here={here === id}
              data-lead={Boolean(lead)}
              data-kind={disc ? "disc" : spire ? "spire" : "ball"}
              data-id={id}
              style={{
                "--wx": `${wide[0]}%`,
                "--wy": `${wide[1]}%`,
                "--wr": wide[2],
                "--px": `${phone[0]}%`,
                "--py": `${phone[1]}%`,
                "--pr": phone[2],
                "--i": i,
                "--far": drift(wide[2]),
              }}
            >
              <a
                href={`#${id}`}
                onClick={(event) => {
                  event.preventDefault();
                  setTip(-1);
                  onPick(id);
                }}
                onPointerEnter={(event) => event.pointerType !== "touch" && setTip(i)}
                onPointerLeave={() => setTip(-1)}
                onFocus={(event) => focus(event, i)}
                onBlur={() => setTip(-1)}
              >
                <i className="orb">{disc || spire ? <img src={`/map/${disc ?? "spire"}.webp`} alt="" /> : null}</i>
                <span className="label">
                  <b>{name}</b>
                  <small>{world}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <Tip world={WORLDS[tip]} />
    </div>
  );
}
