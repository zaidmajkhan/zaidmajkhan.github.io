import { EXPERIENCE } from "../data/work.js";
import More from "./More.jsx";
import { Lines } from "./Text.jsx";

export default function Experience() {
  return (
    <section id="experience" className="jobs" data-shot="cradle">
      <div className="wrap">
        <div className="glass jobs-text" data-land="">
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
      </div>
    </section>
  );
}
