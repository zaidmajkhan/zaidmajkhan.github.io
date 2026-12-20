const ITEMS = [
  {
    date: "Jul 2026 — Now",
    type: "Research",
    title: "ACE Lab, Texas A&M — Undergraduate Researcher (Dr. Sasangohar, Dr. Smith)",
    body: "Analyzing data from HyperCoach, a remote 90-day hypertension coaching study using a mobile app and a Bluetooth blood pressure cuff and scale, to build a predictive model that personalizes patient coaching. CITI human-subjects + Huron IRB certified; conducting parent/caregiver interviews for a parenting coaching app usability study. WordPress site admin for the lab website.",
    link: {
      href: "https://acelab.tamu.edu",
      label: "acelab.tamu.edu",
    },
  },
  {
    date: "Jul 2026 — Dec 2026",
    type: "Research",
    title: "Human Factors & Cognitive Systems Lab — Research Volunteer (Dr. Ferris)",
    body: "Collected and analyzed data for the lab’s haptic teleoperation project on remote medical examination, in which a caregiver wearing touch-sensitive gloves is guided by a remote physician using a physical examination cockpit. Attended lab meetings with Dr. Ferris and his research group.",
  },
  {
    date: "Mar 2025 — Now",
    type: "Healthcare",
    title: "CVS Health — Certified Pharmacy Technician",
    body: "RxConnect for 200+ patients daily. Peak-hour task sequencing rewrite — 47% wait reduction. Licensed CPhT (PTCB) + Texas RPhT.",
  },
  {
    date: "Jun 2026 — Nov 2026",
    type: "AI",
    title: "Handshake AI — LLM Evaluation Specialist (Projects Lighthouse, Lizard, Hedgehog)",
    body: "Designed LLM evaluation rubrics (Critical Elements, Failure Justifications, Golden Trajectory) to score three frontier model responses per task against persona-grounded personal finance prompts. Evaluated AI-generated image and video outputs against prompts across text-to-image, text-to-video, and reference-to-image tasks, and wrote visual question-and-answer pairs used to train models.",
  },
  {
    date: "2025 — Dec 2028",
    type: "Education",
    title: "Texas A&M — B.S. Industrial & Systems Engineering",
    body: "3.8 GPA. Coursework includes CSCE 111, ISEN 210, STAT 211, Java. Sole winner of the TAMU Engineering Academies Resume Challenge across 13 Academy campuses.",
  },
  {
    date: "2021 — 2026",
    type: "Operations",
    title: "IACC Sunday School — Operations Team Leader / Teacher",
    body: "Facility and classroom ops for 600+ students weekly. Teacher setup redesign — 73% time cut, measured with surveys and timing, adopted program-wide.",
  },
];

export default function Experience() {
  return (
    <section id="experience" className="section band-forest scroll-mt-24 relative overflow-hidden">
      <div className="wrap relative z-10">
        <div className="grid gap-5 md:grid-cols-[1.15fr_0.85fr] md:items-end">
          <div>
            <p className="eyebrow reveal text-lime">03 — Experience</p>
            <h2 className="pin-title display-lg mt-3 text-cream">
              Research labs, pharmacy floors, shipped software.
            </h2>
          </div>
          <p className="reveal body max-w-md text-cream/65 md:justify-self-end md:text-right">
            Every role is practice in mapping how systems behave under constraint.
          </p>
        </div>

        <ol className="timeline mt-10">
          {ITEMS.map((item) => (
            <li key={item.title} className="timeline-item">
              <article className="exp-row grid gap-3 md:grid-cols-[10rem_1fr] md:gap-8">
                <div className="timeline-meta">
                  <p className="text-sm font-bold text-lime">{item.date}</p>
                  <p className="mt-0.5 text-[0.62rem] font-extrabold tracking-[0.14em] text-cream/45 uppercase">
                    {item.type}
                  </p>
                </div>
                <div className="timeline-body">
                  <h3 className="font-display text-xl leading-snug tracking-[-0.03em] text-cream md:text-[1.45rem]">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-3xl text-sm leading-[1.6] text-cream/60">{item.body}</p>
                  {item.link ? (
                    <a
                      href={item.link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex min-h-11 items-center text-sm font-bold tracking-[0.08em] text-lime uppercase transition-opacity hover:opacity-80 focus-ring"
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
