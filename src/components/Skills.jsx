import Sheet from "./Sheet.jsx";

const GROUPS = [
  ["Languages and data", ["Python", "SQL", "SQLite", "Java", "JavaScript", "Microsoft Excel"]],
  ["AI and optimization", ["Claude API", "LLM evaluation", "Prompt engineering", "PuLP"]],
  ["Build and ship", ["FastAPI", "Git", "GitHub Actions", "CI/CD", "Docker"]],
];

export default function Skills() {
  return (
    <section id="skills" className="wrap lead" data-shot="moon">
      <Sheet kind="Skills" title="What I use">
        <ul className="rows">
          {GROUPS.map(([name, items]) => (
            <li key={name}>
              <p className="date">{name}</p>
              <p className="tools-list">{items.join(", ")}</p>
            </li>
          ))}
        </ul>
      </Sheet>
    </section>
  );
}
