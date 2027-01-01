const RUNGS = [
  { date: "Jul 2026 to Now", title: "ACE Lab, Texas A&M", role: "Undergraduate Researcher", body: "Analyzed research data and supported lab operations.", link: "https://acelab.tamu.edu" },
  { date: "Jul 2026 to Dec 2026", title: "Human Factors & Cognitive Systems Lab", role: "Research Volunteer", body: "Collected and analyzed study data." },
  { date: "Mar 2025 to Now", title: "CVS Health", role: "Certified Pharmacy Technician", body: "Pharmacy operations, including a 47% wait reduction." },
  { date: "Jun 2026 to Present", title: "Handshake AI", role: "LLM Evaluation Specialist", body: "Evaluated model responses and generated image and video outputs." },
  { date: "2025 to Dec 2028", title: "Texas A&M University", role: "B.S. Industrial & Systems Engineering", body: "Craig and Galen Brown Engineering Honors Program. 3.8 GPA." },
  { date: "2021 to 2026", title: "IACC Sunday School", role: "Operations Team Leader / Teacher", body: "Led classroom operations and teaching." },
];

export default function Experience() {
  return (
    <section id="experience" className="block climb">
      <div className="wrap">
        <h2 data-reveal>The climb so far</h2>
        <div className="ladder">
          <div className="rails" aria-hidden="true">
            <i className="climb-fill" />
            <i className="rungs" />
          </div>
          <ol>
            {RUNGS.map((rung) => (
              <li key={rung.title} data-reveal>
                <span className="year" aria-hidden="true">{rung.date.match(/\d{4}/)[0]}</span>
                <article>
                  <small>{rung.date}</small>
                  <h3>{rung.title}</h3>
                  <b>{rung.role}</b>
                  <p>{rung.body}</p>
                  {rung.link ? (
                    <a className="arrow" href={rung.link} target="_blank" rel="noreferrer">
                      Lab site
                    </a>
                  ) : null}
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
