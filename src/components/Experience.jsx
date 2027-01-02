import { EXPERIENCE } from "../data/work.js";
import More from "./More.jsx";
import Sheet from "./Sheet.jsx";

export default function Experience() {
  return (
    <section id="experience" className="wrap lead" data-shot="titan">
      <Sheet kind="Experience" title="Where I've worked">
        <ol className="rows">
          {EXPERIENCE.map((job) => (
            <li key={job.title}>
              <p className="date">{job.date}</p>
              <div>
                <h3>{job.title}</h3>
                <p className="role">{job.role}</p>
                {job.points.map((point) => (
                  <p key={point}>{point}</p>
                ))}
                {job.link ? (
                  <More href={job.link[0]} name="ACE Lab Site">
                    {job.link[1]}
                  </More>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </Sheet>
    </section>
  );
}
