import { Lines } from "./Text.jsx";

const ROWS = [
  ["Fall 2025", "Engineering Academies Resume Challenge", "Sole winner across all 13 Texas A&M Engineering Academy campuses, representing Collin College."],
  ["2023 to 2025", "Wharton Global Investment Competition", "Top 6% of 4,000 teams with the Founders Classical Academy Investment Club."],
  ["August 2026", "Nebius Agentic AI Builder", "Agentic AI builder certification."],
  ["July 2026", "CITI / Huron IRB", "Human subjects training for ACE Lab research."],
  ["October 2025", "CPhT (PTCB) and Texas RPhT", "National PTCB exam and Texas State Board of Pharmacy registration."],
];

/** Thirteen points on a circle, one for each campus, with the winner lit. */
function Seal() {
  return (
    <svg className="seal" viewBox="-200 -200 400 400" role="img" aria-label="A seal with thirteen points, one of them lit">
      <circle r="186" />
      <circle r="122" />
      <circle r="122" className="seal-ticks" pathLength="130" strokeDasharray="0.4 1.6" />
      {Array.from({ length: 13 }, (_, i) => {
        const turn = (i * 360) / 13;
        return (
          <g key={turn} transform={`rotate(${turn})`}>
            <path className="ray" d="M0-122V-142" />
            <path className={i === 0 ? "point won" : "point"} d="M0-170L10-154L0-138L-10-154Z" />
          </g>
        );
      })}
      <path className="seal-star" d="M0-96L22-22L96 0L22 22L0 96L-22 22L-96 0L-22-22Z" />
      <text y="9">1 of 13</text>
    </svg>
  );
}

export default function Proof() {
  return (
    <section id="credentials" className="proof" data-shot="dreaming">
      <div className="wrap">
        <div className="glass" data-land="">
        <Lines lines={["Credentials"]} />
        <div className="proof-row">
          <Seal />
          <ul>
          {ROWS.map(([date, title, body]) => (
            <li key={title}>
              <p className="date">{date}</p>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
          </ul>
        </div>
        </div>
      </div>
    </section>
  );
}
