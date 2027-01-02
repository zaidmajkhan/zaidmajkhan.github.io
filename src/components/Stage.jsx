import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, calm, onProgress } from "../lib.js";
import Air from "./Air.jsx";
import Cradle from "./Cradle.jsx";
import Film from "./Film.jsx";
import { PhoneFan } from "./Figures.jsx";
import { Swap } from "./Text.jsx";

function Plate({ name, tall = false, at = "50%" }) {
  return (
    <picture>
      {tall ? <source media="(max-aspect-ratio: 1/1)" srcSet={`/scenes/${name}-tall.webp`} /> : null}
      <img src={`/scenes/${name}.webp`} alt="" loading="lazy" decoding="async" style={{ objectPosition: `${at} 50%` }} />
    </picture>
  );
}

/** The CVS shot: the missing piece of track drops in as its section scrolls by. */
function Track() {
  const progress = useRef(0);
  useEffect(() => onProgress(document.getElementById("work-cvs"), { start: "top 45%", end: "bottom bottom" }, (p) => (progress.current = p)), []);
  return <Film name="gap" count={64} progress={progress} still={0.95} focus={0.56} />;
}

/* Each shot: its name, the world it is set on, then its layers */
const SHOTS = [
  ["greenlit", "Io", <Plate key="g" name="greenlit" tall at="62%" />],
  ["pharmasense", "Europa", <Plate key="p" name="plate" tall at="62%" />, <PhoneFan key="f" />],
  ["track", "Mars", <Track key="t" />],
  ["forest", "Earth", <Plate key="w" name="forest" at="66%" />],
  ["cradle", "Titan", <Cradle key="c" />],
  ["limb", "Orbit", <Plate key="l" name="limb" at="60%" />],
  ["shore", "Mercury", <Plate key="s" name="shore" at="32%" />],
  ["night", "Neptune", <Plate key="n" name="violet" at="30%" />],
  ["bowl", "Nessus", <Plate key="b" name="bowl" tall at="36%" />],
];

const ease = (x) => x * x * (3 - 2 * x);

/**
 * One fixed backdrop for the whole page. Each section names its shot with data-shot, and the shot dissolves in
 * over the last one as that section rises, so there are no edges between sections.
 */
export default function Stage() {
  const root = useRef(null);
  const [place, setPlace] = useState("Earth");

  useEffect(() => {
    const shots = [...root.current.querySelectorAll(".shot")];
    const sections = shots.map((shot) => document.querySelector(`[data-shot="${shot.dataset.name}"]`));
    const opening = document.querySelector(".hero-shot");
    const still = calm();

    const update = () => {
      const h = window.innerHeight;
      const tops = sections.map((section) => section.getBoundingClientRect().top);
      const shown = tops.map((top) => Math.min(1, Math.max(0, (h * 0.98 - top) / (h * 0.62))));
      const now = shown.findLastIndex((value) => value > 0.55);
      setPlace(now < 0 ? "Earth" : SHOTS[now][1]);
      opening.style.visibility = shown[0] >= 1 ? "hidden" : "";
      shots.forEach((shot, i) => {
        const covered = shown[i + 1] >= 1;
        const near = tops[i] < h * 2.1 && !covered;
        const state = shown[i] > 0 && !covered ? "on" : near ? "near" : "off";
        if (shot.dataset.state !== state) shot.dataset.state = state;
        if (state !== "on") return;
        shot.style.opacity = ease(shown[i]).toFixed(3);
        if (still) return;
        const run = Math.max(h, (tops[i + 1] ?? tops[i] + sections[i].offsetHeight) - tops[i]);
        const along = Math.min(1, Math.max(0, (h * 0.98 - tops[i]) / (run + h * 0.6)));
        shot.style.setProperty("--push", (1.1 - along * 0.1).toFixed(4));
        shot.style.setProperty("--in", ease(shown[i]).toFixed(3));
      });
    };

    const trigger = ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: update });
    window.addEventListener("resize", update);
    update();
    return () => {
      trigger.kill();
      window.removeEventListener("resize", update);
    };
  }, []);

  /* The mouse nudges near layers more than far ones */
  useEffect(() => {
    if (calm() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return undefined;
    const style = document.documentElement.style;
    const aim = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let raf = 0;
    const ease = () => {
      at.x += (aim.x - at.x) * 0.07;
      at.y += (aim.y - at.y) * 0.07;
      style.setProperty("--mx", at.x.toFixed(4));
      style.setProperty("--my", at.y.toFixed(4));
      raf = Math.hypot(aim.x - at.x, aim.y - at.y) > 0.002 ? requestAnimationFrame(ease) : 0;
    };
    const onMove = (event) => {
      aim.x = (event.clientX / window.innerWidth) * 2 - 1;
      aim.y = (event.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(ease);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <>
    <div className="stage" ref={root} aria-hidden="true">
      {SHOTS.map(([name, , ...layers]) => (
        <div className={`shot shot-${name}`} key={name} data-name={name} data-state="off">
          <div className="shot-push">{layers}</div>
        </div>
      ))}
      <Air world={place} />
    </div>
      <button type="button" className="where" onClick={() => window.dispatchEvent(new Event("open-map"))} aria-label={`Open the star map. You are at ${place}.`}>
        <Swap>{place}</Swap>
      </button>
    </>
  );
}
