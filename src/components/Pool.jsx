import Head from "./Head.jsx";
import { useRef, useState } from "react";

const LANES = [
  ["Languages and data", ["Python", "SQL", "SQLite", "Java", "JavaScript", "Microsoft Excel"]],
  ["AI and optimization", ["Claude API", "LLM evaluation", "Prompt engineering", "PuLP"]],
  ["Build and ship", ["FastAPI", "Git", "GitHub Actions", "CI/CD", "Docker"]],
];

/** Skills floating in a pool. Moving or tapping on the water makes ripples. */
export default function Pool() {
  const [ripples, setRipples] = useState([]);
  const last = useRef(0);
  const count = useRef(0);

  function ripple(event, force) {
    const now = performance.now();
    if (!force && now - last.current < 260) return;
    last.current = now;
    const box = event.currentTarget.getBoundingClientRect();
    const id = (count.current += 1);
    setRipples((list) => [...list.slice(-7), { id, x: event.clientX - box.left, y: event.clientY - box.top }]);
  }

  return (
    <section id="skills" className="block">
      <div className="wrap">
        <Head n="04" label="Skills" title="The toolkit, by lane." />
        <div className="pool" data-reveal onPointerMove={ripple} onPointerDown={(event) => ripple(event, true)}>
          <div className="caustics" aria-hidden="true" />
          {ripples.map((r) => (
            <span key={r.id} className="ripple" style={{ left: r.x, top: r.y }} aria-hidden="true" />
          ))}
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
