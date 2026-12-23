const ITEMS = [
  {
    date: "Jul 2026 to Now",
    type: "Research",
    title: "ACE Lab, Texas A&M, Undergraduate Researcher",
    body: "Analyzed research data and supported lab operations.",
    link: {
      href: "https://acelab.tamu.edu",
      label: "acelab.tamu.edu",
    },
  },
  {
    date: "Jul 2026 to Dec 2026",
    type: "Research",
    title: "Human Factors & Cognitive Systems Lab, Research Volunteer",
    body: "Collected and analyzed study data.",
  },
  {
    date: "Mar 2025 to Now",
    type: "Healthcare",
    title: "CVS Health, Certified Pharmacy Technician",
    body: "Pharmacy operations, including a 47% wait reduction.",
  },
  {
    date: "Jun 2026 to Nov 2026",
    type: "AI",
    title: "Handshake AI, LLM Evaluation Specialist",
    body: "Evaluated model responses and generated image and video outputs.",
  },
  {
    date: "2025 to Dec 2028",
    type: "Education",
    title: "Texas A&M, B.S. Industrial & Systems Engineering",
    body: "Craig and Galen Brown Engineering Honors Program. 3.8 GPA. Sole winner of the Engineering Academies Resume Challenge across 13 campuses.",
  },
  {
    date: "2021 to 2026",
    type: "Operations",
    title: "IACC Sunday School, Operations Team Leader / Teacher",
    body: "Led classroom operations and teaching.",
  },
];

export default function Experience() {
  return (
    <section id="experience" className="section band-forest relative overflow-hidden">
      <div className="wrap relative z-10">
        <div className="grid gap-5 md:grid-cols-[1.15fr_0.85fr] md:items-end">
          <div>
            <p className="eyebrow reveal text-lime">03 Experience · Shift log</p>
            <h2 className="display-lg mt-3 text-cream reveal" style={{ transitionDelay: "40ms" }}>
              Research labs, pharmacy floors, shipped software.
            </h2>
          </div>
          <p className="reveal body max-w-md text-cream/70 md:justify-self-end md:text-right" style={{ transitionDelay: "80ms" }}>
            Every role is practice in mapping how systems behave under constraint.
          </p>
        </div>

        <ol className="timeline mt-10">
          {ITEMS.map((item, index) => (
            <li key={item.title} className="timeline-item reveal">
              <article className="exp-row grid gap-3 md:grid-cols-[10rem_1fr] md:gap-8">
                <div className="timeline-meta">
                  <p className="shift-index">{String(index + 1).padStart(2, "0")}</p>
                  <p className="text-sm font-bold text-lime">{item.date}</p>
                  <p className="mt-0.5 text-[0.62rem] font-extrabold tracking-[0.14em] text-cream/70 uppercase">{item.type}</p>
                </div>
                <div className="timeline-body">
                  <h3 className="display-md text-cream">{item.title}</h3>
                  <p className="mt-2 max-w-3xl text-sm leading-[1.6] text-cream/80">{item.body}</p>
                  {item.link ? (
                    <a
                      href={item.link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex min-h-11 items-center text-sm font-bold tracking-[0.08em] text-lime uppercase hover:text-cream transition-colors focus-ring"
                    >
                      {item.link.label} ↗
                    </a>
                  ) : null}
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}