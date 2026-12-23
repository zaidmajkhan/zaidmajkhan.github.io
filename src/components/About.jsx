const CURRENTLY = [
  ["Studying", "ISEN @ Texas A&M", "Engineering Honors · 3.8 GPA · Dec 2028"],
  [
    "Researching",
    "ACE Lab",
    "Lab research and operations support",
  ],
  [
    "Building",
    "AI Lead Follow-Up Agent",
    "Python, Claude API, Gmail API · GitHub Actions CI/CD",
  ],
  [
    "Working",
    "CPhT · CVS Health",
    "47% wait reduction",
  ],
  [
    "Also",
    "Handshake AI · LLM Evaluation",
    "Model response and output evaluation",
  ],
];

const SKILLS = [
  "Python",
  "SQL",
  "Java",
  "JavaScript",
  "Claude API",
  "CI/CD",
  "Prompt engineering",
  "LLM evaluation",
  "Process improvement",
  "Root cause analysis",
  "Operations leadership",
];

export default function About() {
  return (
    <section id="about" className="section section-quiet relative overflow-hidden">
      <div className="wrap relative z-10">
        <div className="mx-auto max-w-3xl lg:mx-0 lg:max-w-3xl">
          <p className="eyebrow reveal text-green">01 About</p>
          <h2 className="pin-title display-lg mt-4 text-balance text-forest">
            Systems that lose people deserve better engineering.
          </h2>
          <p className="body reveal mt-5 max-w-2xl text-mute">
            I grew up watching my family navigate a healthcare system that felt designed to lose
            people in the cracks. An engineer looks at that and sees fixable problems, and the
            toolkit is software as much as operations: Python agents, human-centered research,
            and pharmacy-floor process design. Long term, I want to build technology that helps
            people with disabilities live more independently.
          </p>
        </div>

        <div className="about-now mx-auto mt-10 max-w-2xl lg:mx-0 lg:max-w-none">
          <div className="flex items-center gap-3 pt-4 text-green">
            <span className="rule-grow h-px flex-1 origin-left bg-green/30" />
            <span className="text-[0.65rem] font-extrabold tracking-[0.16em] uppercase">Currently</span>
            <span className="rule-grow h-px flex-1 origin-left bg-green/30" />
          </div>

          <div className="stagger-children mt-2">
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
                <p className="text-sm leading-[1.6] text-mute text-pretty md:text-right">{d}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="skill-row reveal mt-8 flex flex-wrap gap-x-4 gap-y-2 border-t border-forest/12 pt-6">
          {SKILLS.map((skill) => (
            <span
              key={skill}
              className="text-[0.68rem] font-semibold tracking-[0.08em] uppercase"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
