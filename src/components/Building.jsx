import { useEffect, useRef, useState } from "react";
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
    tags: ["Python", "Claude", "Gmail"],
    body: "Autonomous outreach: JSON leads to Claude-personalized campaigns to Gmail OAuth. Dry-run mode, sent-tracking dedup, rate limiting, structured errors, GitHub Actions CI/CD.",
    href: "https://github.com/zaidmajkhan/lead-followup-agent",
    action: "View repo",
  },
  {
    num: "02",
    kind: "Software",
    title: "Supply Chain Ops Copilot",
    tag: "In progress",
    tags: ["Python", "SQL", "LLM agent"],
    body: "Python LLM agent that answers operations questions over a SQL database and supports demand forecasting and optimization. In progress.",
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
    title: "ACE Lab + HFCS Lab",
    tag: "Active",
    tags: ["Human-centered design", "WordPress"],
    body: "Lab research, study support, and website administration.",
    href: "https://acelab.tamu.edu",
    action: "Lab site",
  },
  {
    num: "05",
    kind: "Operations",
    title: "CVS Pharmacy Workflow",
    tag: "Live",
    tags: ["Process"],
    body: "Pharmacy operations, including a 47% wait reduction.",
    href: "#experience",
    action: "See experience",
  },
];

const TICKETS = [...PROJECTS, ...PRACTICE];

function TicketLink({ ticket }) {
  if (!ticket.href) return null;
  const external = ticket.href.startsWith("http");
  return (
    <a
      href={ticket.href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="project-open focus-ring mt-5 inline-flex min-h-11 items-center text-xs font-extrabold tracking-[0.12em] text-green uppercase"
    >
      {ticket.action}
    </a>
  );
}

function TicketDetail({ ticket }) {
  return (
    <article className="ticket-detail" id="ticket-detail">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.68rem] font-extrabold tracking-[0.14em] text-green uppercase">
          {ticket.num} · {ticket.kind}
        </span>
        <span className={TAG_CLASS[ticket.tag] || "chip"}>{ticket.tag}</span>
      </div>
      <h3 className="mt-4 font-display text-[1.7rem] leading-snug tracking-[-0.03em] text-forest md:text-[2rem]">
        {ticket.title}
      </h3>
      <p className="mt-3 text-sm leading-[1.65] text-mute md:text-[0.95rem]">{ticket.body}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {ticket.tags.map((tag) => (
          <span key={tag} className="project-tag">
            {tag}
          </span>
        ))}
      </div>
      <TicketLink ticket={ticket} />
    </article>
  );
}

export default function Building() {
  const [selected, setSelected] = useState(0);
  const [narrow, setNarrow] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 959px)").matches,
  );
  const buttons = useRef([]);
  const ticket = TICKETS[selected];

  useEffect(() => {
    const media = window.matchMedia("(max-width: 959px)");
    const sync = () => setNarrow(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const move = (index) => {
    const next = (index + TICKETS.length) % TICKETS.length;
    setSelected(next);
    buttons.current[next]?.focus();
  };

  const onKeyDown = (event, index) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      move(index + 1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      move(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      move(0);
    } else if (event.key === "End") {
      event.preventDefault();
      move(TICKETS.length - 1);
    }
  };

  return (
    <section id="building" className="section">
      <div className="wrap">
        <div className="mb-8 max-w-2xl">
          <p className="eyebrow reveal text-green">02 Projects</p>
          <h2 className="pin-title display-lg mt-3 text-forest">Projects, labs, pharmacy floor.</h2>
          <p className="body reveal mt-4 max-w-xl text-mute">
            A shipped Python agent, human-centered lab research, and process work under real patient load.
          </p>
        </div>

        <div className="ticket-board reveal">
          <div className="ticket-list" role="list" aria-label="Project tickets">
            <p className="ticket-group">Open tickets</p>
            {TICKETS.map((item, index) => {
              const active = index === selected;
              return (
                <div key={item.title} role="listitem">
                  {index === PROJECTS.length ? <p className="ticket-group">Also in practice</p> : null}
                  <button
                    type="button"
                    id={`ticket-${item.num}`}
                    aria-pressed={active}
                    aria-controls="ticket-detail"
                    ref={(node) => {
                      buttons.current[index] = node;
                    }}
                    className={`ticket-row focus-ring ${active ? "is-active" : ""}`}
                    onClick={() => setSelected(index)}
                    onKeyDown={(event) => onKeyDown(event, index)}
                  >
                    <span className="ticket-num">{item.num}</span>
                    <span className="ticket-copy">
                      <span className="ticket-kind">{item.kind}</span>
                      <span className="ticket-title">{item.title}</span>
                      <span className="ticket-line">{item.body}</span>
                    </span>
                    <span className={TAG_CLASS[item.tag] || "chip"}>{item.tag}</span>
                  </button>
                  {narrow && active ? (
                    <div className="ticket-inline">
                      <TicketDetail ticket={item} />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {narrow ? null : (
            <div className="ticket-panel">
              <p className="ticket-group">Selected ticket</p>
              <TicketDetail ticket={ticket} />
            </div>
          )}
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
