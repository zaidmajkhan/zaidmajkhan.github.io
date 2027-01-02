import { useEffect, useRef, useState } from "react";
import Head from "./Head.jsx";

const RUNGS = [
  { date: "Jul 2026 to Now", title: "ACE Lab, Texas A&M", role: "Undergraduate Researcher", body: "Analyzed research data and supported lab operations.", link: "https://acelab.tamu.edu" },
  { date: "Jul 2026 to Dec 2026", title: "Human Factors & Cognitive Systems Lab", role: "Research Volunteer", body: "Collected and analyzed study data." },
  { date: "Mar 2025 to Now", title: "CVS Health", role: "Certified Pharmacy Technician", body: "Pharmacy operations, including a 47% wait reduction." },
  { date: "Jun 2026 to Present", title: "Handshake AI", role: "LLM Evaluation Specialist", body: "Evaluated model responses and generated image and video outputs." },
  { date: "2025 to Dec 2028", title: "Texas A&M University", role: "B.S. Industrial & Systems Engineering", body: "Craig and Galen Brown Engineering Honors Program. 3.8 GPA." },
  { date: "2021 to 2026", title: "IACC Sunday School", role: "Operations Team Leader / Teacher", body: "Led classroom operations and teaching." },
];

export default function Experience() {
  const list = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const items = [...list.current.children];
    const onScroll = () => {
      const line = window.innerHeight * 0.5;
      let current = 0;
      items.forEach((item, i) => {
        if (item.getBoundingClientRect().top < line) current = i;
      });
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section id="experience" className="block">
      <div className="wrap">
        <Head n="03" label="Experience" title="Research labs, pharmacy floors, shipped software." />
        <div className="cols">
          <div className="cols-side climb" aria-hidden="true">
            <div className="climb-box">
              <div className="rungs">
                {RUNGS.map((rung, i) => (
                  <i key={rung.title} className={i === active ? "on" : ""} />
                ))}
              </div>
              <b>{RUNGS[active].date.match(/\d{4}/)[0]}</b>
            </div>
          </div>
          <ol ref={list} className="timeline">
            {RUNGS.map((rung, i) => (
              <li key={rung.title} className={i === active ? "on" : ""}>
                <span className="label">{rung.date}</span>
                <h3>{rung.title}</h3>
                <b>{rung.role}</b>
                <p>{rung.body}</p>
                {rung.link ? (
                  <a className="arrow" href={rung.link} target="_blank" rel="noreferrer">
                    Lab site
                  </a>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
