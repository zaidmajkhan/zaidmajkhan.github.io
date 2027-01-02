import { Lines } from "./Text.jsx";

const GROUPS = [
  ["Languages and data", ["Python", "SQL", "SQLite", "Java", "JavaScript", "Microsoft Excel"]],
  ["AI and optimization", ["Claude API", "LLM evaluation", "Prompt engineering", "PuLP"]],
  ["Build and ship", ["FastAPI", "Git", "GitHub Actions", "CI/CD", "Docker"]],
];

export default function Skills() {
  return (
    <section id="skills" className="skills" data-shot="limb">
      <div className="wrap">
        <div className="glass" data-land="">
        <Lines lines={["Skills"]} />
        <dl>
          {GROUPS.map(([name, items]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                {items.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        </div>
      </div>
    </section>
  );
}
