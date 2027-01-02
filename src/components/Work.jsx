import { useEffect, useRef, useState } from "react";
import siteConfig from "../config/siteConfig.js";
import { gsap } from "../lib.js";
import More from "./More.jsx";
import Shot from "./Shot.jsx";
import { Lines } from "./Text.jsx";

const PHONES = [
  ["phone-0", "PharmaSense search results for blood pressure medicines"],
  ["phone-1", "PharmaSense home screen with a scan button and medication list"],
  ["phone-2", "PharmaSense page for lisinopril"],
];

/** Three phones that fan out with a spring on hover, focus, or tap. */
function Phones() {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" className="phones" data-open={open} aria-label="Fan out the three PharmaSense screens" onClick={() => setOpen(!open)}>
      {PHONES.map(([file, alt]) => (
        <img key={file} src={`/shots/${file}.webp`} alt={alt} loading="lazy" decoding="async" width="700" height="1260" />
      ))}
    </button>
  );
}

const PROJECTS = [
  {
    title: "Greenlit",
    status: "Shipped",
    shot: "greenlit",
    alt: "Laptop showing the Greenlit dashboard with sample contacts, beside a brass marble track",
    body: "Job search dashboard I built and use myself. It tracks outreach replies and applications from Gmail, finds new internships, and drafts follow-ups. Nothing sends without my approval.",
    tools: "Python, Gmail API, Google Sheets API, MCP",
    note: "Contacts on screen are made up.",
    href: "https://github.com/zaidmajkhan/greenlit",
  },
  {
    title: "PharmaSense",
    status: "Complete",
    shot: "plate",
    alt: "",
    body: "Drug reference and OTC guidance app with label scan, local drug cache, Claude-powered Ask AI, flashcards, and sodium and blood pressure flags. Claude calls run through a server proxy.",
    tools: "Mobile, Claude API",
    note: "A reference tool, not medical advice.",
    href: "https://github.com/zaidmajkhan/PharmaSense",
  },
  {
    title: "Supply Chain Ops Copilot",
    status: "In progress",
    shot: "rack",
    alt: "Brass warehouse rack, partly filled with parcels",
    body: "A Python agent for supply chain questions over 913,000 rows of retail sales data, with Claude tool use, read-only SQL, demand forecasting, reorder optimization, and Excel export.",
    tools: "Python, Claude API, SQLite, FastAPI, PuLP",
    note: "Data load and sample inventory are built. The agent, forecast, and reorder steps are next.",
    href: "https://github.com/zaidmajkhan/supply-chain-copilot",
  },
];

export default function Work() {
  const root = useRef(null);

  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference) and (min-width: 901px)", () => {
      gsap.utils.toArray(".scene").forEach((scene, i, all) => {
        const plane = scene.querySelector(".shot");
        gsap.fromTo(plane, { scale: 1.14 }, { scale: 1, ease: "none", scrollTrigger: { trigger: scene, start: "top bottom", end: "top top", scrub: true } });
        if (i < all.length - 1)
          gsap.to(scene.querySelector(".scene-dim"), { opacity: 0.72, ease: "none", scrollTrigger: { trigger: all[i + 1], start: "top bottom", end: "top top", scrub: true } });
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section id="building" className="work" ref={root}>
      <div className="wrap work-head">
        <Lines lines={["Selected work"]} />
      </div>
      {PROJECTS.map((project) => (
        <article className="scene" key={project.title} data-shot={project.shot}>
          <Shot name={project.shot} alt={project.alt}>
            {project.shot === "plate" ? <Phones /> : null}
          </Shot>
          <div className="wrap scene-row">
            <div className="scene-copy">
              <h3>{project.title}</h3>
              <p className={project.status === "In progress" ? "status shimmer" : "status"}>{project.status}</p>
              <p>{project.body}</p>
              <p className="tools">{project.tools}</p>
              <p className="note">{project.note}</p>
              <More href={project.href} name={`Repo ${project.title}`}>
                View repo
              </More>
            </div>
          </div>
          <i className="scene-dim" aria-hidden="true" />
        </article>
      ))}
      <p className="wrap work-foot">
        <More href={siteConfig.githubUrl} name="GitHub Building">
          More on GitHub
        </More>
      </p>
    </section>
  );
}
