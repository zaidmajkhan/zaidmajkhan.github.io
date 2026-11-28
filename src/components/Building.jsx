import { lazy, Suspense } from "react";
import siteConfig from "../config/siteConfig.js";

const SceneCanvas = lazy(() => import("./SceneCanvas.jsx"));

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
    body: "Autonomous outreach: JSON leads → Claude-personalized campaigns → Gmail OAuth. Dry-run mode, sent-tracking dedup, rate limiting, structured errors, GitHub Actions CI/CD.",
    href: "https://github.com/zaidmajkhan/lead-followup-agent",
  },
  {
    num: "02",
    title: "ACE Lab + HFCS Lab",
    tag: "Active",
    body: "Parent/caregiver interviews for a coaching app (CITI/IRB). Multi-year plan with Dr. Ferris on haptic teleoperation for remote medical exam.",
    href: "#experience",
  },
  {
    num: "03",
    title: "CVS Pharmacy Workflow",
    tag: "Live",
    body: "High-volume RxConnect ops for 200+ patients daily. Peak-hour sequencing rewrite drove a 47% wait-time cut — per my manager's tracking.",
    href: "#experience",
  },
  {
    num: "04",
    title: "PharmaSense",
    tag: "Complete",
    body: "Drug reference and OTC guidance app with label scan, local drug cache, Claude-powered Ask AI, flashcards, and sodium and blood pressure flags. Claude calls run through a server proxy. A reference tool, not medical advice.",
    href: "https://github.com/zaidmajkhan/PharmaSense",
  },
  {
    num: "05",
    title: "Supply Chain Ops Copilot",
    tag: "In progress",
    body: "Python LLM agent that answers operations questions over a SQL database and supports demand forecasting and optimization. In progress.",
    href: "https://github.com/zaidmajkhan/supply-chain-copilot",
  },
];

export default function Building() {
  return (
    <section id="building" className="section scroll-mt-24">
      <div className="wrap">
        <div className="surface mx-auto overflow-hidden p-5 md:p-8 lg:p-10">
          <div className="grid items-end gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="eyebrow reveal text-green">03 — Building</p>
              <h2 className="pin-title display-lg mt-3 text-forest">
                Projects, labs, pharmacy floor.
              </h2>
              <p className="body reveal mt-4 max-w-lg text-mute">
                A shipped Python agent, human-centered lab research, and process work under real
                patient load — same toolkit.
              </p>
            </div>
            <div className="reveal relative hidden h-48 overflow-hidden rounded-xl bg-forest lg:block">
              <Suspense fallback={null}>
                <SceneCanvas
                  variant="rocket"
                  tone="forest"
                  compact
                  className="absolute inset-0 h-full w-full opacity-90"
                />
              </Suspense>
            </div>
          </div>

          <div className="stagger-children mt-8 grid border-y border-forest/12 md:grid-cols-3">
            {PROJECTS.map((p, i) => {
              const isLastRowStart = i >= PROJECTS.length - ((PROJECTS.length % 3) || 3);
              return (
                <article
                  key={p.num}
                  className={`depth-card flex min-h-[14rem] flex-col justify-between p-5 transition-colors duration-500 hover:bg-forest/[0.03] ${
                    i % 3 !== 2 ? "md:border-r md:border-forest/12" : ""
                  } border-b border-forest/12 last:border-b-0 ${
                    isLastRowStart ? "md:border-b-0" : "md:border-b md:border-forest/12"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-3xl text-forest">{p.num}</span>
                    <span className={TAG_CLASS[p.tag] || "chip"}>{p.tag}</span>
                  </div>
                  <div className="mt-8">
                    <h3 className="font-display text-xl leading-snug tracking-[-0.02em] text-forest">
                      {p.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-mute">{p.body}</p>
                    {p.href ? (
                      <a
                        href={p.href}
                        {...(p.href.startsWith("http")
                          ? { target: "_blank", rel: "noreferrer" }
                          : {})}
                        className="mt-4 inline-block text-xs font-extrabold tracking-[0.12em] text-green uppercase transition-opacity hover:opacity-70"
                      >
                        Open ↗
                      </a>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="reveal mt-7">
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
      </div>
    </section>
  );
}
