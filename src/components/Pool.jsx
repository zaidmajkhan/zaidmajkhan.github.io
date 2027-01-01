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
    <section id="skills" className="block pool-section">
      <div className="wrap">
        <h2 data-reveal>Dive into the toolkit</h2>
        <p className="hint">Touch the water.</p>
        <div className="deck" data-reveal>
        <div className="pool" onPointerMove={ripple} onPointerDown={(event) => ripple(event, true)}>
          <div className="water" aria-hidden="true" />
          <div className="caustics" aria-hidden="true" />
          <div className="lanes" aria-hidden="true"><i /><i /></div>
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
        <svg className="handrail" viewBox="0 0 120 190" aria-hidden="true">
          <path d="M22 180V48C22 8 70 8 70 40M62 180V62C62 22 110 22 110 54" />
          <path d="M22 88h40M22 122h40M22 156h40" />
        </svg>
        </div>
      </div>
    </section>
  );
}
