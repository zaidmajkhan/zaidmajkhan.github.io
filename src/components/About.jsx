const CURRENTLY = [
  ["Studying", "ISEN @ Texas A&M", "4.0 GPA · Dec 2028"],
  [
    "Researching",
    "ACE Lab + HFCS Lab",
    "HyperCoach analysis · parenting-app interviews · lab web admin · haptic teleoperation (Dr. Ferris)",
  ],
  [
    "Building",
    "AI Lead Follow-Up Agent",
    "Python, Claude API, Gmail API · GitHub Actions CI/CD",
  ],
  [
    "Working",
    "CPhT · CVS Health",
    "200+ patients/day · 47% wait reduction",
  ],
  [
    "Also",
    "Handshake AI · Project Lighthouse",
    "Finance prompts + grading rubrics for frontier models",
  ],
];

const SKILLS = [
  "Python",
  "Java",
  "JavaScript",
  "Claude API",
  "CI/CD",
  "Prompt engineering",
  "Process improvement",
  "Root cause analysis",
  "Operations leadership",
];

export default function About() {
  return (
    <section id="about" className="section section-quiet scroll-mt-24 relative overflow-hidden">
      <div className="wrap relative z-10">
        <div className="mx-auto max-w-3xl lg:mx-0 lg:max-w-3xl">
          <p className="eyebrow reveal text-green">01 — About</p>
          <h2 className="pin-title display-lg mt-4 text-balance text-forest">
            Systems that lose people deserve better engineering.
          </h2>
          <p className="body reveal mt-5 max-w-2xl text-mute">
            I grew up watching my family navigate a healthcare system that felt designed to lose
            people in the cracks. An engineer looks at that and sees fixable problems — and the
            toolkit is software as much as operations: Python agents, human-centered research,
            and pharmacy-floor process design. Long term, I want to build technology that helps
            people with disabilities live more independently.
          </p>
        </div>

        <div className="mx-auto mt-10 flex max-w-2xl items-center gap-3 text-green lg:mx-0 lg:max-w-none">
          <span className="rule-grow h-px flex-1 origin-left bg-green/30" />
          <span className="text-[0.65rem] font-extrabold tracking-[0.16em] uppercase">Currently</span>
          <span className="rule-grow h-px flex-1 origin-left bg-green/30" />
        </div>

        <div className="stagger-children mt-2 border-y border-forest/12">
          {CURRENTLY.map(([k, t, d], i, rows) => (
            <article
              key={k}
              className={`grid gap-2 py-5 md:grid-cols-[7.5rem_1fr_1.2fr] md:items-baseline md:gap-6 ${
                i < rows.length - 1 ? "border-b border-forest/12" : ""
              }`}
            >
              <span className="text-[0.65rem] font-extrabold tracking-[0.14em] text-green uppercase">
                {k}
              </span>
              <h3 className="font-display text-2xl leading-snug tracking-[-0.03em] text-forest md:text-[1.65rem]">
                {t}
              </h3>
              <p className="text-sm leading-[1.6] text-mute md:text-right">{d}</p>
            </article>
          ))}
        </div>

        <div className="reveal mt-8 flex flex-wrap gap-x-4 gap-y-2 border-t border-forest/12 pt-6">
          {SKILLS.map((skill) => (
            <span
              key={skill}
              className="text-[0.68rem] font-semibold tracking-[0.08em] text-mute uppercase"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
