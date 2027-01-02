import { useEffect, useRef } from "react";
import { calm } from "../lib.js";
import { createWater } from "../water.js";
import { Lines } from "./Text.jsx";

const LANES = [
  ["Languages and data", ["Python", "SQL", "SQLite", "Java", "JavaScript", "Microsoft Excel"]],
  ["AI and optimization", ["Claude API", "LLM evaluation", "Prompt engineering", "PuLP"]],
  ["Build and ship", ["FastAPI", "Git", "GitHub Actions", "CI/CD", "Docker"]],
];

/** Skills floating in three lanes. The water answers the cursor, and the labels give way a little. */
export default function Pool() {
  const root = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const section = root.current;
    let water = null;
    try {
      water = createWater(canvas.current);
    } catch {
      water = null;
    }
    section.dataset.water = water ? "live" : "flat";
    if (!water) return undefined;

    const still = calm();
    const floats = [...section.querySelectorAll(".lane li")].map((element, i) => ({ element, i, x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, lastWake: 0 }));
    const pointer = { x: -999, y: -999, px: -999, py: -999, moved: 0 };
    let ropes = [0, 0];
    let across = false;
    let from = 0;
    let raf = 0;
    let splashed = false;
    let begun = 0;

    const measure = () => {
      const box = section.getBoundingClientRect();
      water.resize(Math.round(box.width), Math.round(box.height));
      const lanes = [...section.querySelectorAll(".lane")].map((lane) => lane.getBoundingClientRect());
      across = lanes[1].top > lanes[0].bottom - 4;
      from = Math.round((lanes[0].top - box.top - 34) / 26) * 26;
      ropes = across
        ? [(lanes[0].bottom + lanes[1].top) / 2 - box.top, (lanes[1].bottom + lanes[2].top) / 2 - box.top]
        : [(lanes[0].right + lanes[1].left) / 2 - box.left, (lanes[1].right + lanes[2].left) / 2 - box.left];
      floats.forEach((one) => {
        const rect = one.element.getBoundingClientRect();
        one.hx = rect.left - box.left + rect.width / 2 - one.x;
        one.hy = rect.top - box.top + rect.height / 2 - one.y;
      });
      water.draw(6, ropes, across, from);
    };

    const tick = (now) => {
      const time = now / 1000;
      if (!begun) begun = now;
      if (!splashed && now - begun > 250) {
        /* One splash as the pool comes into view */
        splashed = true;
        water.drop(across ? section.clientWidth / 2 : ropes[0] * 0.62, 190, 46, 0.55);
      }
      if (pointer.moved) {
        const speed = Math.min(1, Math.hypot(pointer.x - pointer.px, pointer.y - pointer.py) / 40);
        water.drop(pointer.x, pointer.y, 20, 0.02 + speed * 0.05);
        pointer.px = pointer.x;
        pointer.py = pointer.y;
        pointer.moved = 0;
      }
      floats.forEach((one) => {
        const dx = one.hx + one.x - pointer.x;
        const dy = one.hy + one.y - pointer.y;
        const reach = Math.hypot(dx, dy * 1.5);
        if (reach < 130) {
          const push = (1 - reach / 130) ** 2 * 0.8;
          one.vx += (dx / (reach || 1)) * push;
          one.vy += (dy / (reach || 1)) * push;
        }
        const swayX = Math.sin(time * 0.55 + one.i * 1.7) * 2;
        const swayY = Math.cos(time * 0.7 + one.i * 2.3) * 2.5;
        one.vx += (swayX - one.x) * 0.012;
        one.vy += (swayY - one.y) * 0.012;
        one.vx *= 0.93;
        one.vy *= 0.93;
        one.x += one.vx;
        one.y += one.vy;
        const speed = Math.hypot(one.vx, one.vy);
        if (speed > 0.9 && now - one.lastWake > 70) {
          one.lastWake = now;
          water.drop(one.hx + one.x, one.hy + one.y, 30, Math.min(0.05, speed * 0.012));
        }
        const tip = Math.sin(time * 0.8 + one.i) * 0.7 + one.vx;
        one.element.style.transform = `translate3d(${one.x.toFixed(2)}px, ${one.y.toFixed(2)}px, 0) rotate(${tip.toFixed(2)}deg)`;
      });
      if (Math.random() < 0.006) water.drop(Math.random() * section.clientWidth, Math.random() * section.clientHeight, 14, 0.05);
      water.draw(time, ropes, across, from);
      raf = requestAnimationFrame(tick);
    };

    const place = (event) => {
      const box = section.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
    };
    const onMove = (event) => {
      place(event);
      pointer.moved = 1;
    };
    const onDown = (event) => {
      place(event);
      water.drop(pointer.x, pointer.y, 40, 0.34);
    };
    const onLeave = () => {
      pointer.x = -999;
      pointer.y = -999;
    };

    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting && !still) raf = requestAnimationFrame(tick);
    });
    const size = new ResizeObserver(measure);
    size.observe(section);
    visible.observe(section);
    if (!still) {
      section.addEventListener("pointermove", onMove);
      section.addEventListener("pointerdown", onDown);
      section.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      visible.disconnect();
      size.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerdown", onDown);
      section.removeEventListener("pointerleave", onLeave);
      water.destroy();
    };
  }, []);

  return (
    <section id="skills" className="pool" ref={root}>
      <canvas ref={canvas} className="water" aria-hidden="true" />
      <div className="wrap pool-inner">
        <Lines lines={["Skills"]} />
        <div className="lanes">
          {LANES.map(([name, skills]) => (
            <div className="lane" key={name}>
              <h3>{name}</h3>
              <ul>
                {skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
