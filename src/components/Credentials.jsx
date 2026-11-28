const CREDS = [
  {
    year: "Jul '26",
    title: "CITI / Huron IRB",
    badge: "Certified",
    desc: "Human subjects training for ACE Lab research.",
  },
  {
    year: "Oct '25",
    title: "CPhT (PTCB) + Texas RPhT",
    badge: "Licensed",
    desc: "National PTCB exam and Texas State Board of Pharmacy registration.",
  },
  {
    year: "Aug '26",
    title: "Nebius Agentic AI Builder",
    badge: "Certified",
    desc: "Agentic AI builder certification.",
  },
  {
    year: "Fall '25",
    title: "Engineering Academies Resume Challenge",
    badge: "Winner",
    desc: "Sole winner across all 13 TAMU Engineering Academy campuses.",
  },
  {
    year: "Jun '26",
    title: "Handshake AI — Project Lighthouse Fellow",
    badge: "Active",
    desc: "Frontier model evaluation: finance prompts and grading rubrics.",
  },
];

const STATS = [
  { val: "4.0", label: "GPA", count: "4", decimals: "1" },
  { val: "47%*", label: "Wait ↓ at CVS", count: null },
  { val: "Winner", label: "Resume Ch.", count: null },
  { val: "CPhT", label: "Licensed", count: null },
];

export default function Credentials() {
  return (
    <section id="credentials" className="section section-quiet scroll-mt-24 relative overflow-hidden">
      <div className="wrap relative z-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow reveal text-green">04 — Proof</p>
          <h2 className="pin-title display-lg mt-3 text-forest">Proof, not posture.</h2>
        </div>

        <div className="proof-stats stagger-children mt-10 grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-4">
          {STATS.map((s) => (
            <div key={s.label} className="stat-cell text-center md:text-left">
              <span
                className="font-display text-5xl leading-none tracking-[-0.04em] text-forest md:text-[3.25rem]"
                {...(s.count
                  ? {
                      "data-count": s.count,
                      "data-suffix": s.suffix || "",
                      "data-decimals": s.decimals || "0",
                    }
                  : {})}
              >
                {s.val}
              </span>
              <span className="mt-2 block text-[0.68rem] font-extrabold tracking-[0.12em] text-mute uppercase">
                {s.label}
              </span>
            </div>
          ))}
        </div>
        <p className="reveal mt-3 text-center text-[0.68rem] text-mute md:text-left">
          *per my manager&apos;s tracking
        </p>

        <ul className="cred-grid stagger-children mt-10 border-t border-forest/12 pt-2">
          {CREDS.map((c) => (
            <li key={c.title} className="cred-item">
              <span className="text-sm font-bold text-green">{c.year}</span>
              <div>
                <p className="font-display text-lg leading-snug tracking-[-0.03em] text-forest">
                  {c.title}
                </p>
                <p className="mt-1 text-sm leading-[1.6] text-mute">{c.desc}</p>
              </div>
              <span className="chip w-fit">{c.badge}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
