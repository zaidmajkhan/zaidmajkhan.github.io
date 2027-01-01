import { useRef, useState } from "react";

const SKILLS = [
  "Python", "SQL", "SQLite", "Java", "JavaScript", "Claude API", "FastAPI", "PuLP",
  "LLM evaluation", "Prompt engineering", "Git", "GitHub Actions", "CI/CD", "Docker", "Microsoft Excel",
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
        <h2 data-reveal>Dive into the toolkit</h2>
        <div className="pool" data-reveal onPointerMove={ripple} onPointerDown={(event) => ripple(event, true)}>
          <div className="water" aria-hidden="true" />
          {ripples.map((r) => (
            <span key={r.id} className="ripple" style={{ left: r.x, top: r.y }} aria-hidden="true" />
          ))}
          <ul>
            {SKILLS.map((skill, i) => (
              <li key={skill} style={{ "--d": `${(i % 7) * -0.9}s`, "--t": `${5 + (i % 4)}s` }}>
                {skill}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
