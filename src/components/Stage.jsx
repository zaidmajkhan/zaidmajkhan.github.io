import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, calm, resting } from "../lib.js";
import { createScenery } from "../scenery.js";
import Air from "./Air.jsx";
import { PhoneFan, Screen } from "./Figures.jsx";
import { Swap } from "./Text.jsx";

/* Each place: the name sections use in data-shot, what the marker says, the part of the picture to keep in view,
   which side its text is on (-1 left, 1 right, 0 all of it),
   and anything that stands in front of it */
const PLACES = [
  { pic: "neomuna", name: "Neomuna", focus: 0.47, text: -1, front: <Screen key="s" /> },
  { pic: "europa", name: "Europa", focus: 0.6, text: -1, front: <PhoneFan key="f" /> },
  { pic: "mercury", name: "Mercury", focus: 0.55, text: -1 },
  { pic: "edz", name: "EDZ", focus: 0.66, text: -1 },
  { pic: "cosmodrome", name: "Cosmodrome", focus: 0.42, text: 1 },
  { pic: "titan", name: "Titan", focus: 0.62, text: -1 },
  { pic: "moon", name: "The Moon", focus: 0.5, text: 0 },
  { pic: "city", name: "The Last City", focus: 0.52, text: 1 },
  { pic: "dreaming", name: "Dreaming City", focus: 0.5, text: 0 },
  { pic: "garden", name: "Infinite Forest", focus: 0.4, text: 1 },
];
const HOME = "Orbit";

const ease = (x) => x * x * (3 - 2 * x);
const clamp = (x) => Math.min(1, Math.max(0, x));

function Plate({ pic, focus }) {
  return (
    <picture>
      <source media="(max-aspect-ratio: 1/1)" srcSet={`/places/${pic}-tall.webp`} />
      <img src={`/places/${pic}.webp`} alt="" loading="lazy" decoding="async" style={{ objectPosition: `${focus * 100}% 50%` }} />
    </picture>
  );
}

/**
 * One fixed backdrop for the whole page. Each section names its place with data-shot, and the place dissolves in
 * over the last one as that section rises, so there are no edges between sections.
 */
export default function Stage() {
  const root = useRef(null);
  const canvas = useRef(null);
  const [name, setName] = useState(HOME);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const shots = [...root.current.querySelectorAll(".shot")];
    const sections = PLACES.map(({ pic }) => document.querySelector(`[data-shot="${pic}"]`));
    const opening = document.querySelector(".hero-shot");
    const still = calm();
    const scenery = still ? null : createScenery(canvas.current, PLACES);
    const view = { top: 0, mixed: 0, push: PLACES.map(() => 0), soft: PLACES.map(() => 0) };
    const panels = sections.map((section) => section.querySelector("[data-land]"));
    setFlat(!scenery);

    const update = () => {
      const h = window.innerHeight;
      const tops = sections.map((section) => section.getBoundingClientRect().top);
      const shown = tops.map((top) => clamp((h * 0.98 - top) / (h * 0.62)));
      const now = shown.findLastIndex((value) => value > 0.55);
      setName(now < 0 ? HOME : PLACES[now].name);
      const hide = shown[0] >= 1 && (!scenery || shown[1] > 0 || tops[0] < -h * 0.1) ? "hidden" : "";
      if (opening.style.visibility !== hide) {
        opening.style.visibility = hide;
        window.dispatchEvent(new Event("map-rest"));
      }
      view.top = Math.max(
        0,
        shown.findLastIndex((value) => value > 0),
      );
      view.mixed = shown[view.top];
      shots.forEach((shot, i) => {
        const covered = shown[i + 1] >= 1;
        const near = tops[i] < h * 2.1 && !covered;
        const state = shown[i] > 0 && !covered ? "on" : near ? "near" : "off";
        if (scenery && near) scenery.load(i);
        if (scenery && Math.abs(i - view.top) > 2) scenery.drop(i);
        if (shot.dataset.state !== state) shot.dataset.state = state;
        if (state !== "on") return;
        const gone = scenery && shown[i + 1] > 0 ? 1 - shown[i + 1] : 1;
        shot.style.opacity = (ease(shown[i]) * ease(gone)).toFixed(3);
        const run = Math.max(h, (tops[i + 1] ?? tops[i] + sections[i].offsetHeight) - tops[i]);
        const along = clamp((h * 0.98 - tops[i]) / (run + h * 0.6));
        /* The camera pulls focus from the scenery to the text, and back */
        const box = panels[i].getBoundingClientRect();
        view.soft[i] = ease(clamp((h * 0.9 - box.top) / (h * 0.5))) * ease(clamp((box.bottom - h * 0.08) / (h * 0.34)));
        shot.style.setProperty("--soft", view.soft[i].toFixed(3));
        view.push[i] = 0.02 + along * 0.13;
        shot.style.setProperty("--push", still ? "1" : (1 + along * 0.08).toFixed(4));
        shot.style.setProperty("--in", ease(shown[i]).toFixed(3));
      });
    };

    const trigger = ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: update });
    window.addEventListener("resize", update);

    /* Look around with the mouse, and sway slowly when nobody moves it */
    const style = document.documentElement.style;
    const aim = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    const onMove = (event) => {
      if (event.pointerType === "touch") return;
      aim.x = (event.clientX / window.innerWidth) * 2 - 1;
      aim.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    let raf = 0;
    let last = 0;
    let time = 0;
    let slow = 0;
    const frame = (now) => {
      const gap = now - last;
      const dt = Math.min(0.05, gap / 1000);
      last = now;
      if (!resting()) time += dt;
      at.x += (aim.x - at.x) * Math.min(1, dt * 4.5);
      at.y += (aim.y - at.y) * Math.min(1, dt * 4.5);
      style.setProperty("--mx", at.x.toFixed(4));
      style.setProperty("--my", at.y.toFixed(4));
      if (scenery && view.mixed > 0) {
        scenery.draw({ ...view, look: { x: at.x + Math.sin(time * 0.31) * 0.34, y: at.y + Math.cos(time * 0.23) * 0.3 }, time, dt });
        slow = gap > 30 && gap < 400 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 24) {
          slow = 0;
          scenery.ease();
        }
      }
      raf = requestAnimationFrame(frame);
    };
    const onHide = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      if (!document.hidden) raf = requestAnimationFrame(frame);
    };
    const size = new ResizeObserver(() => {
      scenery?.resize();
      update();
    });
    if (!still) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("visibilitychange", onHide);
      size.observe(canvas.current);
      raf = requestAnimationFrame(frame);
    }
    update();
    return () => {
      trigger.kill();
      cancelAnimationFrame(raf);
      size.disconnect();
      scenery?.end();
      window.removeEventListener("resize", update);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);

  return (
    <>
      <div className="stage" ref={root} aria-hidden="true">
        <canvas className="scenery" ref={canvas} hidden={flat} />
        {PLACES.map(({ pic, focus, front }) => (
          <div className="shot" key={pic} data-flat={flat} data-state="off">
            {flat ? (
              <div className="shot-push">
                <Plate pic={pic} focus={focus} />
              </div>
            ) : null}
            {front}
          </div>
        ))}
        <Air world={name} />
      </div>
      <Air world={name} front />
      <button type="button" className="where" onClick={() => window.dispatchEvent(new Event("open-map"))} aria-label={`Open the star map. You are at ${name}.`}>
        <Swap>{name}</Swap>
      </button>
    </>
  );
}
