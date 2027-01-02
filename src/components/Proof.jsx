import Head from "./Head.jsx";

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
        <Head n="05" label="Proof" title="Credentials and awards." />
        <ul className="certs">
          {TAGS.map(([date, title, body]) => (
            <li key={title} data-reveal>
              <span className="label">{date}</span>
              <div>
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
