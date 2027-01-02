import Head from "./Head.jsx";

const CURRENTLY = [
  ["Studying", "ISEN at Texas A&M", "Engineering Honors, Dec 2028"],
  ["Researching", "ACE Lab", "Hypertension coaching data analysis and lab website admin"],
  ["Building", "Supply Chain Ops Copilot", "In progress: Python, Claude API, SQLite"],
  ["Working", "CVS Health", "Certified Pharmacy Technician"],
];

export default function About() {
  return (
    <section id="about" className="block">
      <div className="wrap">
        <Head n="01" label="About" title="Systems that lose people deserve better engineering." />
        <div className="cols">
          <p className="cols-side label">Background</p>
          <div>
            <p className="story" data-reveal>
              I grew up watching my family navigate a healthcare system that felt designed to lose people
              in the cracks, and I see those as problems an engineer can fix. At CVS, I redesigned task
              sequencing to cut patient wait times by 47% (per my manager&apos;s tracking). At Texas A&amp;M,
              I study industrial and systems engineering, work on hypertension coaching research, and
              build with Python and the Claude API. Long term, I want to build technology that helps
              people with disabilities live more independently.
            </p>
            <ul className="rows" data-reveal>
              {CURRENTLY.map(([verb, what, detail]) => (
                <li key={verb}>
                  <span className="label">{verb}</span>
                  <b>{what}</b>
                  <small>{detail}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
