import siteConfig from "../config/siteConfig.js";

/* Each project is drawn as a stream. Hollow stops are still planned. */
const PROJECTS = [
  {
    title: "Greenlit",
    status: "Shipped",
    body: "Job search dashboard I built and use myself. It tracks outreach replies and applications from Gmail, finds new internships, and drafts follow-ups. Nothing sends without my approval.",
    tags: ["Python", "Gmail API", "Google Sheets API", "MCP"],
    href: "https://github.com/zaidmajkhan/greenlit",
    stops: ["Find", "Draft", "Approve", "Send", "Track"],
    built: 5,
  },
  {
    title: "PharmaSense",
    status: "Complete",
    body: "Drug reference and OTC guidance app with label scan, local drug cache, Claude-powered Ask AI, flashcards, and sodium and blood pressure flags. Claude calls run through a server proxy. A reference tool, not medical advice.",
    tags: ["Mobile", "Claude API"],
    href: "https://github.com/zaidmajkhan/PharmaSense",
    stops: ["Scan", "Read", "Match", "Flag"],
    built: 4,
  },
  {
    title: "Supply Chain Ops Copilot",
    status: "In progress",
    body: "A Python agent for supply chain questions over 913,000 rows of retail sales data, with Claude tool use, read-only SQL, demand forecasting, reorder optimization, and Excel export.",
    tags: ["Python", "Claude API", "SQLite", "FastAPI", "PuLP"],
    href: "https://github.com/zaidmajkhan/supply-chain-copilot",
    stops: ["Sales", "SQLite", "Agent", "Forecast", "Reorder"],
    built: 2,
  },
];

/* Points on the stream path, by stop count */
const SPOTS = {
  4: [[50, 250], [145, 120], [260, 235], [355, 105]],
  5: [[45, 255], [115, 130], [205, 190], [290, 100], [355, 215]],
};

function smooth(points) {
  return points.reduce((d, [x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = points[i - 1];
    const mid = (px + x) / 2;
    return `${d}C${mid} ${py} ${mid} ${y} ${x} ${y}`;
  }, "");
}

function Stream({ stops, built }) {
  const points = SPOTS[stops.length];
  const path = smooth(points);
  return (
    <svg className="stream" viewBox="0 0 400 340" role="img" aria-label={`Flow: ${stops.join(", ")}`}>
      <path className="stream-glow" d={path} />
      <path className="stream-line" d={path} />
      {[0, 1.3, 2.6].map((delay) => (
        <circle key={delay} className="drop" r="5">
          <animateMotion dur="4s" begin={`${delay}s`} repeatCount="indefinite" path={path} />
        </circle>
      ))}
      {points.map(([x, y], i) => (
        <g key={stops[i]} className={i < built ? "stop" : "stop planned"}>
          <circle cx={x} cy={y} r="13" />
          <text x={x} y={y + (y > 170 ? 38 : -26)}>
            {stops[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function Work() {
  return (
    <section id="building" className="block">
      <div className="wrap">
        <h2 data-reveal>Selected work</h2>
        {PROJECTS.map((project) => (
          <article key={project.title} className="project" data-reveal>
            <div className="project-art">
              <Stream stops={project.stops} built={project.built} />
            </div>
            <div>
              <span className="pill">{project.status}</span>
              <h3>{project.title}</h3>
              <p>{project.body}</p>
              <p className="tags">{project.tags.join("  ·  ")}</p>
              <a className="arrow track-cta" href={project.href} target="_blank" rel="noreferrer" data-track={`Repo ${project.title}`}>
                View repo
              </a>
            </div>
          </article>
        ))}
        <p data-reveal>
          <a className="btn line track-cta" href={siteConfig.githubUrl} target="_blank" rel="noreferrer" data-track="GitHub Building">
            More on GitHub
          </a>
        </p>
      </div>
    </section>
  );
}
