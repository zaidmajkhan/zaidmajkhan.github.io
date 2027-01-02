import { EXPERIENCE } from "../data/work.js";
import Cradle from "./Cradle.jsx";
import More from "./More.jsx";
import { Lines } from "./Text.jsx";

export default function Experience() {
  return (
    <section id="experience" className="jobs">
      <div className="jobs-stage">
        <Cradle />
      </div>
      <div className="wrap jobs-text">
        <Lines lines={["Experience"]} />
        <ol>
          {EXPERIENCE.map((job) => (
            <li key={job.title}>
              <p className="date">{job.date}</p>
              <h3>{job.title}</h3>
              <p className="role">{job.role}</p>
              <ul>
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              {job.link ? (
                <More href={job.link[0]} name="ACE Lab Site">
                  {job.link[1]}
                </More>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
