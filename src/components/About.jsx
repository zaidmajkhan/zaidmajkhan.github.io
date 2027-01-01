import SpotlightCard from "./SpotlightCard.jsx";

const CURRENTLY = [
  ["Studying", "ISEN at Texas A&M", "Engineering Honors, Dec 2028"],
  ["Researching", "ACE Lab", "Hypertension coaching data analysis and lab website admin"],
  ["Building", "Supply Chain Ops Copilot", "In progress: Python, Claude API, SQLite"],
  ["Working", "CVS Health", "Certified Pharmacy Technician"],
];

const HEADLINE = "Systems that lose people deserve better engineering.";

export default function About() {
  return (
    <section id="about" className="block">
      <div className="wrap">
        <h2 className="statement" aria-label={HEADLINE}>
          {HEADLINE.split(" ").map((word, i) => (
            <span key={`${word}-${i}`} className={i > 5 ? "w gold-word" : "w"} aria-hidden="true">
              {word}{" "}
            </span>
          ))}
        </h2>
        <p data-reveal className="story">
          I grew up watching my family navigate a healthcare system that felt designed to lose people in
          the cracks, and I see those as problems an engineer can fix. At CVS, I redesigned task
          sequencing to cut patient wait times by 47% (per my manager&apos;s tracking). At Texas A&amp;M,
          I study industrial and systems engineering, work on hypertension coaching research, and build
          with Python and the Claude API. Long term, I want to build technology that helps people with
          disabilities live more independently.
        </p>
        <div className="now">
          {CURRENTLY.map(([verb, what, detail]) => (
            <div key={verb} data-reveal>
              <SpotlightCard className="now-card" spotlightColor="#f2c56b" intensity={0.35}>
                <small>{verb}</small>
                <h3>{what}</h3>
                <p>{detail}</p>
              </SpotlightCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
