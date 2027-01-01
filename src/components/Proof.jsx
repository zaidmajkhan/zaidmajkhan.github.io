const TAGS = [
  ["Oct '25", "CPhT (PTCB) + Texas RPhT", "National PTCB exam and Texas State Board of Pharmacy registration."],
  ["Fall '25", "Resume Challenge Winner", "Sole winner across all 13 TAMU Engineering Academy campuses."],
  ["Jul '26", "CITI / Huron IRB", "Human subjects training for ACE Lab research."],
  ["Aug '26", "Nebius Agentic AI Builder", "Agentic AI builder certification."],
];

export default function Proof() {
  return (
    <section id="credentials" className="block">
      <div className="wrap">
        <h2 data-reveal>Pinned up</h2>
        <ul className="line-hang">
          {TAGS.map(([date, title, body], i) => (
            <li key={title} data-reveal style={{ "--d": `${i * -1.4}s` }}>
              <div>
                <small>{date}</small>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
