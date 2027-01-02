import { useEffect, useRef } from "react";
import { calm } from "../lib.js";
import { createMarbles } from "../marbles.js";

const SPRITES = ["/shots/marble-steel.webp", "/shots/marble-green.webp", "/shots/marble-brass.webp"];
const SCENES = {
  wide: { width: 1920, height: 1080, radius: 25, map: "/film/hero-wide-map.png" },
  tall: { width: 900, height: 1600, radius: 15, map: "/film/hero-tall-map.png" },
};

/** Quiet extra over the opening film: click or tap the scene to drop a few marbles on the name. */
export default function Marbles({ size, running }) {
  const canvas = useRef(null);
  const engine = useRef(null);
  const wanted = useRef(running);
  const scene = SCENES[size];

  useEffect(() => {
    if (calm()) return undefined;
    let alive = true;
    const element = canvas.current;
    const size_ = new ResizeObserver(() => engine.current?.resize());
    const visible = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && wanted.current) engine.current?.play();
      else engine.current?.pause();
    });
    createMarbles(element, { ...scene, sprites: SPRITES })
      .then((made) => {
        if (!alive) return;
        engine.current = made;
        made.resize();
        size_.observe(element);
        visible.observe(element);
      })
      .catch(() => {});
    return () => {
      alive = false;
      engine.current?.pause();
      engine.current = null;
      size_.disconnect();
      visible.disconnect();
    };
  }, [scene]);

  useEffect(() => {
    wanted.current = running;
    if (running) engine.current?.play();
    else engine.current?.pause();
  }, [running]);

  function onPointerDown(event) {
    const box = canvas.current.getBoundingClientRect();
    const k = scene.width / box.width;
    for (let i = 0; i < 3; i += 1) window.setTimeout(() => engine.current?.drop((event.clientX - box.left) * k + (i - 1) * 14, (event.clientY - box.top) * k), i * 70);
  }

  return <canvas ref={canvas} className="marbles" aria-hidden="true" onPointerDown={onPointerDown} />;
}
