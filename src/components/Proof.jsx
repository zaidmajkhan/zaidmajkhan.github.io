import Sheet, { Stats } from "./Sheet.jsx";

const ROWS = [
  ["Fall 2025", "Engineering Academies Resume Challenge", "Sole winner across all 13 Texas A&M Engineering Academy campuses, representing Collin College."],
  ["2023 to 2025", "Wharton Global Investment Competition", "Top 6% of 4,000 teams with the Founders Classical Academy Investment Club."],
  ["August 2026", "Nebius Agentic AI Builder", "Agentic AI builder certification."],
  ["July 2026", "CITI / Huron IRB", "Human subjects training for ACE Lab research."],
  ["October 2025", "CPhT (PTCB) and Texas RPhT", "National PTCB exam and Texas State Board of Pharmacy registration."],
];

export default function Proof() {
  return (
    <section id="credentials" className="wrap lead" data-shot="dreaming">
      <Sheet kind="Credentials" title="Awards and certifications">
        <Stats
          items={[
            ["1 of 13", "campuses, resume challenge winner"],
            ["Top 6%", "of 4,000 teams, Wharton competition"],
          ]}
        />
        <ul className="rows">
          {ROWS.map(([date, title, body]) => (
            <li key={title}>
              <p className="date">{date}</p>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Sheet>
    </section>
  );
}
