import SpotlightCard from "./SpotlightCard.jsx";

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
        <h2 data-reveal>Credentials</h2>
        <ul className="certs">
          {TAGS.map(([date, title, body]) => (
            <li key={title} data-reveal>
              <SpotlightCard className="cert" theme="light" spotlightColor="#b0842f" intensity={0.6}>
                <i aria-hidden="true">✓</i>
                <small>{date}</small>
                <h3>{title}</h3>
                <p>{body}</p>
              </SpotlightCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
