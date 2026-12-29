import { useEffect, useRef } from "react";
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
    kind: "Software",
    title: "AI Lead Follow-Up Agent",
    tag: "Shipped",
    tags: ["Python", "Gmail API", "Google Sheets API", "Claude API", "MCP"],
    body: "End-to-end email outreach system I built and use myself. It detects replies and bounces through the Gmail API, drafts every follow-up, and sends nothing without human approval. Includes a local dashboard, Google Sheets sync, an MCP server for AI assistants, and automated tests on every push.",
    href: "https://github.com/zaidmajkhan/lead-followup-agent",
    action: "View repo",
  },
  {
    num: "02",
    kind: "Software",
    title: "Supply Chain Ops Copilot",
    tag: "In progress",
    tags: ["Python", "Claude API", "SQLite", "FastAPI", "PuLP"],
    body: "In progress: a Python agent for supply chain questions over 913,000 rows of retail sales data, with Claude tool use, read-only SQL, demand forecasting, reorder optimization, and Excel export.",
    href: "https://github.com/zaidmajkhan/supply-chain-copilot",
    action: "View repo",
  },
  {
    num: "03",
    kind: "Software",
    title: "PharmaSense",
    tag: "Complete",
    tags: ["Mobile", "Claude API"],
    body: "Drug reference and OTC guidance app with label scan, local drug cache, Claude-powered Ask AI, flashcards, and sodium and blood pressure flags. Claude calls run through a server proxy. A reference tool, not medical advice.",
    href: "https://github.com/zaidmajkhan/PharmaSense",
    action: "View repo",
  },
];

const PRACTICE = [
  {
    num: "04",
    kind: "Lab",
    title: "ACE Lab",
    tag: "Active",
    tags: ["Human-centered design", "WordPress"],
    body: "Research data analysis, lab operations support, and website administration.",
    href: "https://acelab.tamu.edu",
    action: "Lab site",
  },
  {
    num: "05",
    kind: "Lab",
    title: "Human Factors & Cognitive Systems Lab",
    tag: "Jul to Dec 2026",
    tags: ["Human-centered design"],
    body: "Study data collection and analysis.",
  },
  {
    num: "06",
    kind: "Operations",
    title: "CVS Pharmacy Workflow",
    tag: "Live",
    tags: ["Process"],
    body: "Pharmacy operations, including a 47% wait reduction.",
    href: "#experience",
    action: "See experience",
  },
  {
    num: "07",
    kind: "Evaluation",
    title: "Handshake AI",
    tag: "Jun 2026 to Present",
    tags: ["LLM evaluation"],
    body: "Evaluated model responses and generated image and video outputs.",
    href: "#experience",
    action: "See experience",
  },
];

function canTilt() {
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function ProjectCard({ project }) {
  const ref = useRef(null);

  useEffect(() => {
    const card = ref.current;
    if (!card) return undefined;

    const reset = () => {
      card.style.transform = "";
    };

    const onMove = (event) => {
      if (!canTilt()) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 3.2).toFixed(2)}deg) rotateY(${(x * 3.2).toFixed(2)}deg) translateY(-3px)`;
    };

    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", reset);
    return () => {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", reset);
      reset();
    };
  }, []);

  return (
    <article ref={ref} className="project-card depth-card surface flex flex-col p-5 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.68rem] font-extrabold tracking-[0.14em] text-green uppercase">
          {project.num} · {project.kind}
        </span>
        <span className={TAG_CLASS[project.tag] || "chip"}>{project.tag}</span>
      </div>
      <h3 className="mt-4 font-display text-[1.45rem] leading-snug tracking-[-0.03em] text-forest md:text-[1.6rem]">
        {project.title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-[1.6] text-mute">{project.body}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <span key={tag} className="project-tag">
            {tag}
          </span>
        ))}
      </div>
      {project.href ? (
        <a
          href={project.href}
          {...(project.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
          className="project-open focus-ring mt-5 inline-flex min-h-11 items-center text-xs font-extrabold tracking-[0.12em] text-green uppercase"
        >
          {project.action}
        </a>
      ) : (
        <span className="project-open-slot mt-5 hidden min-h-11 md:inline-flex" aria-hidden="true" />
      )}
    </article>
  );
}

export default function Building() {
  return (
    <section id="building" className="section">
      <div className="wrap">
        <div className="mb-8 max-w-2xl">
          <p className="eyebrow reveal text-green">02 Projects</p>
          <h2 className="pin-title display-lg mt-3 text-forest">Projects, labs, pharmacy floor.</h2>
          <p className="body reveal mt-4 max-w-xl text-mute">
            A shipped Python agent, human-centered lab research, model evaluation, and process work under real patient load.
          </p>
        </div>

        <div className="project-grid stagger-children grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
        </div>

        <p className="eyebrow reveal mt-10 text-green">Also in practice</p>
        <div className="project-grid practice-grid stagger-children mt-4 grid gap-4 sm:gap-5 md:grid-cols-2">
          {PRACTICE.map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
        </div>

        <div className="reveal mt-8">
          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-green track-cta focus-ring"
            data-track="GitHub Building"
          >
            View GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
