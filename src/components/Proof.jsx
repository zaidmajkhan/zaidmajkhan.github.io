import { Lines } from "./Text.jsx";

const PLATES = [
  ["Winner", "Engineering Academies Resume Challenge", "Fall 2025", "Sole winner across all 13 Texas A&M Engineering Academy campuses, representing Collin College."],
  ["Certified", "CPhT (PTCB) and Texas RPhT", "October 2025", "National PTCB exam and Texas State Board of Pharmacy registration."],
  ["Certified", "Nebius Agentic AI Builder", "August 2026", "Agentic AI builder certification."],
  ["Certified", "CITI / Huron IRB", "July 2026", "Human subjects training for ACE Lab research."],
  ["Top 6%", "Wharton Global Investment Competition", "2023 to 2025", "Placed in the top 6% of 4,000 teams with the Founders Classical Academy Investment Club."],
];

/* Thirteen campuses packed 4, 5, 4, with the winner in the middle */
const PACK = [[0, 1, 2, 3], [4, 5, 6, 7, 8], [9, 10, 11, 12]];
const WINNER = 6;

function Thirteen() {
  return (
    <div className="thirteen" aria-hidden="true">
      {PACK.map((row) => (
        <div key={row[0]}>
          {row.map((i) => (
            <img key={i} className={i === WINNER ? "won" : ""} style={{ "--i": i }} src={`/shots/marble-${i === WINNER ? "brass" : "steel"}.webp`} alt="" width="160" height="160" loading="lazy" />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Proof() {
  return (
    <section id="credentials" className="proof">
      <div className="wrap">
        <Lines lines={["Credentials"]} />
        <ul className="plates">
          {PLATES.map(([kind, title, date, body]) => (
            <li key={title} className={kind === "Winner" ? "won-plate" : ""}>
              {kind === "Winner" ? <Thirteen /> : null}
              <p className="date">
                {kind}, {date}
              </p>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
