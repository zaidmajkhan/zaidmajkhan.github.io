import { useEffect, useRef, useState } from "react";
import { calm, goTo, holdScroll, track } from "../lib.js";
import { WORLDS } from "../worlds.js";
import StarMap from "./StarMap.jsx";

/** Star streaks between worlds. Calls half at full speed, then done once it has slowed. */
function warp(canvas, half, done) {
  const context = canvas.getContext("2d");
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = (canvas.width = window.innerWidth * ratio);
  const h = (canvas.height = window.innerHeight * ratio);
  const stars = Array.from({ length: 420 }, () => ({ a: Math.random() * 7, r: 0.04 + Math.random(), s: 0.4 + Math.random() }));
  const began = performance.now();
  let turned = false;
  const frame = (now) => {
    const t = Math.min(1, (now - began) / 1150);
    const push = Math.sin(t * Math.PI) ** 1.5;
    context.fillStyle = `rgba(6, 20, 15, ${0.28 + 0.3 * (1 - push)})`;
    context.fillRect(0, 0, w, h);
    stars.forEach((star) => {
      const from = star.r;
      star.r += (0.004 + push * 0.075) * star.s * (0.25 + star.r);
      const reach = Math.hypot(w, h) * 0.62;
      context.strokeStyle = star.s > 1.1 ? "#e2bd74" : "#f5ecd9";
      context.globalAlpha = Math.min(1, star.r * 1.6);
      context.lineWidth = ratio * (0.5 + star.r * 1.6);
      context.beginPath();
      context.moveTo(w / 2 + Math.cos(star.a) * from * reach, h / 2 + Math.sin(star.a) * from * reach);
      context.lineTo(w / 2 + Math.cos(star.a) * star.r * reach, h / 2 + Math.sin(star.a) * star.r * reach);
      context.stroke();
      if (star.r > 1.05) star.r = 0.03 + Math.random() * 0.2;
    });
    context.globalAlpha = 1;
    if (t > 0.5 && !turned) {
      turned = true;
      half();
    }
    if (t < 1) requestAnimationFrame(frame);
    else done();
  };
  requestAnimationFrame(frame);
}

/** The star map. Pick a world to travel to its section. */
export default function Director({ open, onOpen, onClose }) {
  const dialog = useRef(null);
  const canvas = useRef(null);
  const [trip, setTrip] = useState(false);
  const [here, setHere] = useState("");

  useEffect(() => {
    const element = dialog.current;
    if (open && !element.open) {
      element.showModal();
      holdScroll(true);
      const passed = WORLDS.filter(({ id }) => document.getElementById(id)?.getBoundingClientRect().top < window.innerHeight * 0.6);
      setHere(passed.at(-1)?.id ?? "");
    }
    if (!open && element.open) {
      element.close();
      holdScroll(false);
    }
  }, [open]);

  function travel(world) {
    if (trip) return;
    track(`Map ${world.name}`);
    const land = () => {
      holdScroll(false);
      goTo(world.id, true);
      history.pushState(null, "", `#${world.id}`);
    };
    if (calm()) {
      onClose();
      requestAnimationFrame(land);
      return;
    }
    setTrip(true);
    warp(canvas.current, land, () => {
      setTrip(false);
      onClose();
    });
  }

  /* The opening asks for a trip without showing the map first */
  const go = useRef(travel);
  go.current = travel;
  useEffect(() => {
    const onTravel = ({ detail }) => {
      if (!calm()) {
        setTrip(true);
        onOpen();
      }
      go.current(WORLDS.find(({ id }) => id === detail));
    };
    window.addEventListener("travel", onTravel);
    return () => window.removeEventListener("travel", onTravel);
  }, [onOpen]);

  return (
    <dialog className="director" ref={dialog} aria-label="Star map of this page" data-trip={trip} onCancel={onClose} onClose={onClose}>
      {open && !trip ? <StarMap label="Sections on the star map" here={here} onPick={(id) => travel(WORLDS.find((world) => world.id === id))} /> : null}
      <header className="wrap">
        <h2>Star map</h2>
        <p>Pick a place to go to that section</p>
      </header>
      <button type="button" className="director-close" onClick={onClose}>
        Close map
      </button>
      <canvas className="warp" ref={canvas} aria-hidden="true" />
    </dialog>
  );
}
