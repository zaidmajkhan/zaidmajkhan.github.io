import Head from "./Head.jsx";
import siteConfig from "../config/siteConfig.js";

function GreenlitArt() {
  return (
    <figure className="art art-web">
      <div className="browser">
        <div className="bar">
          <i />
          <i />
          <i />
          <span>Greenlit dashboard</span>
        </div>
        <img src="/assets/work/greenlit.webp" alt="Greenlit dashboard listing contacts who replied or are waiting for a follow-up" loading="lazy" width="1280" height="800" />
      </div>
      <figcaption>Shown with made-up sample contacts.</figcaption>
    </figure>
  );
}

function PharmaArt() {
  return (
    <figure className="art art-phones">
      <div>
        {[
          ["pharma-search", "PharmaSense drug search results"],
          ["pharma-home", "PharmaSense home screen with a scan button and medication list"],
          ["pharma-drug", "PharmaSense drug page for lisinopril"],
        ].map(([file, alt]) => (
          <span className="phone" key={file}>
            <img src={`/assets/work/${file}.webp`} alt={alt} loading="lazy" width="640" height="1090" />
          </span>
        ))}
      </div>
    </figure>
  );
}

const STAGES = [
  ["Data load", true],
  ["Sample inventory", true],
  ["Claude agent", false],
  ["Forecast", false],
  ["Reorder", false],
];

function SupplyArt() {
  return (
    <figure className="art art-code">
      <div className="browser code">
        <div className="bar">
          <i />
          <i />
          <i />
          <span>schema.sql</span>
        </div>
        <pre>{`CREATE TABLE sales (
  date   TEXT    NOT NULL,
  store  INTEGER NOT NULL,
  item   INTEGER NOT NULL,
  sales  INTEGER NOT NULL,
  PRIMARY KEY (date, store, item)
);`}</pre>
        <p className="big-number">
          <b>913,000</b> rows of retail sales data
        </p>
        <ol>
          {STAGES.map(([name, built]) => (
            <li key={name} className={built ? "built" : ""}>
              {name}
              <small>{built ? "Built" : "Planned"}</small>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}

const PROJECTS = [
  {
    title: "Greenlit",
    status: "Shipped",
    body: "Job search dashboard I built and use myself. It tracks outreach replies and applications from Gmail, finds new internships, and drafts follow-ups. Nothing sends without my approval.",
    tags: ["Python", "Gmail API", "Google Sheets API", "MCP"],
    href: "https://github.com/zaidmajkhan/greenlit",
    Art: GreenlitArt,
  },
  {
    title: "PharmaSense",
    status: "Complete",
    body: "Drug reference and OTC guidance app with label scan, local drug cache, Claude-powered Ask AI, flashcards, and sodium and blood pressure flags. Claude calls run through a server proxy. A reference tool, not medical advice.",
    tags: ["Mobile", "Claude API"],
    href: "https://github.com/zaidmajkhan/PharmaSense",
    Art: PharmaArt,
  },
  {
    title: "Supply Chain Ops Copilot",
    status: "In progress",
    body: "A Python agent for supply chain questions over 913,000 rows of retail sales data, with Claude tool use, read-only SQL, demand forecasting, reorder optimization, and Excel export.",
    tags: ["Python", "Claude API", "SQLite", "FastAPI", "PuLP"],
    href: "https://github.com/zaidmajkhan/supply-chain-copilot",
    Art: SupplyArt,
  },
];

export default function Work() {
  return (
    <section id="building" className="block work">
      <div className="wrap">
        <Head n="02" label="Projects" title="Selected work">
          Three builds, each with its repo.
        </Head>
        <div className="stack">
          {PROJECTS.map(({ Art, ...project }) => (
            <article key={project.title} className="project" data-reveal>
              <div className="project-copy">
                <span className="pill">{project.status}</span>
                <h3>{project.title}</h3>
                <p>{project.body}</p>
                <ul>
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <a className="btn line track-cta" href={project.href} target="_blank" rel="noreferrer" data-track={`Repo ${project.title}`}>
                  View repo
                </a>
              </div>
              <Art />
            </article>
          ))}
        </div>
        <p className="more">
          <a className="btn line track-cta" href={siteConfig.githubUrl} target="_blank" rel="noreferrer" data-track="GitHub Building">
            More on GitHub
          </a>
        </p>
      </div>
    </section>
  );
}
