import siteConfig from "../config/siteConfig.js";

const TAG_CLASS = {
  Shipped: "chip chip--shipped",
  Built: "chip chip--shipped",
  Complete: "chip chip--shipped",
  Live: "chip chip--live",
  Active: "chip chip--live",
  Deploying: "chip chip--deploying",
  "In progress": "chip chip--deploying",
  Planned: "chip chip--planned",
};

const PROJECTS = [
  {
    num: "01",
    title: "AI Lead Follow-Up Agent",
    tag: "Shipped",
    tags: ["Python", "Claude", "Gmail"],
    body: "Autonomous outreach: JSON leads → Claude-personalized campaigns → Gmail OAuth. Dry-run mode, sent-tracking dedup, rate limiting, structured errors, GitHub Actions CI/CD.",
    href: "https://github.com/zaidmajkhan/lead-followup-agent",
  },
  {
    num: "02",
    title: "ACE Lab + HFCS Lab",
    tag: "Active",
    tags: ["Human-centered design", "WordPress"],
    body: "HyperCoach hypertension study analysis toward a predictive coaching model; CITI/IRB parent/caregiver interviews. WordPress site admin for acelab.tamu.edu. HFCS Lab haptic teleoperation data collection and analysis for remote medical exam.",
    href: "https://acelab.tamu.edu",
  },
  {
    num: "03",
    title: "CVS Pharmacy Workflow",
    tag: "Live",
    tags: ["Process"],
    body: "High-volume RxConnect ops for 200+ patients daily. Peak-hour sequencing rewrite drove a 47% wait-time cut.",
    href: "#experience",
  },
  {
    num: "04",
    title: "PharmaSense",
    tag: "Complete",
    tags: ["Mobile", "Claude API"],
    body: "Drug reference and OTC guidance app with label scan, local drug cache, Claude-powered Ask AI, flashcards, and sodium and blood pressure flags. Claude calls run through a server proxy. A reference tool, not medical advice.",
    href: "https://github.com/zaidmajkhan/PharmaSense",
  },
  {
    num: "05",
    title: "Supply Chain Ops Copilot",
    tag: "In progress",
    tags: ["Python", "SQL", "LLM agent"],
    body: "Python LLM agent that answers operations questions over a SQL database and supports demand forecasting and optimization. In progress.",
    href: "https://github.com/zaidmajkhan/supply-chain-copilot",
  },
];

export default function Building() {
  return (
    <section id="building" className="section scroll-mt-24">
      <div className="wrap">
        <div className="mb-8 max-w-2xl">
          <p className="eyebrow reveal text-green">02 — Building</p>
          <h2 className="pin-title display-lg mt-3 text-forest">
            Projects, labs, pharmacy floor.
          </h2>
          <p className="body reveal mt-4 max-w-lg text-mute">
            A shipped Python agent, human-centered lab research, and process work under real
            patient load — same toolkit.
          </p>
        </div>

        <div className="stagger-children grid gap-4 sm:gap-5 md:grid-cols-2">
          {PROJECTS.map((p) => (
            <article key={p.num} className="project-card depth-card surface flex flex-col p-5 md:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-2xl tracking-[-0.03em] text-forest/68 md:text-3xl">
                  {p.num}
                </span>
                <span className={TAG_CLASS[p.tag] || "chip"}>{p.tag}</span>
              </div>
              <h3 className="mt-6 font-display text-xl leading-snug tracking-[-0.03em] text-forest md:text-[1.45rem]">
                {p.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-[1.6] text-mute">{p.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.tags.map((tag) => (
                  <span key={tag} className="project-tag">
                    {tag}
                  </span>
                ))}
              </div>
              {p.href ? (
                <a
                  href={p.href}
                  {...(p.href.startsWith("http")
                    ? { target: "_blank", rel: "noreferrer" }
                    : {})}
                  className="project-open mt-5 inline-flex min-h-11 items-center text-xs font-extrabold tracking-[0.12em] text-green uppercase"
                >
                  Open ↗
                </a>
              ) : null}
            </article>
          ))}
        </div>

        <div className="reveal mt-8">
          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-green track-cta"
            data-track="GitHub Building"
          >
            View GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
