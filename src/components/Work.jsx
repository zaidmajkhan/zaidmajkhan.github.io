import { WORK } from "../data/work.js";
import { Stages, Waits } from "./Figures.jsx";
import More from "./More.jsx";
import { Lines, useSeen } from "./Text.jsx";

const SHOT = { greenlit: "neomuna", pharmasense: "europa", cvs: "mercury", hypercoach: "edz", "supply-chain": "cosmodrome" };
const FIGURE = { cvs: <Waits />, "supply-chain": <Stages /> };

/** One project, set straight into its scene: title, what it is, the short version, then the numbers. */
function Project({ work }) {
  const [ref, seen] = useSeen("0px 0px -22% 0px");
  return (
    <div className="glass project" ref={ref} data-seen={seen} data-land="">
      <p className="kind">
        {work.kind}. {work.status}.
      </p>
      <h3>{work.title}</h3>
      <p className="line">{work.line}</p>
      <p className="brief">{work.brief}</p>
      <dl className="stats">
        {work.stats.map(([value, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {FIGURE[work.id]}
      <footer>
        {work.page ? (
          <a className="btn gloss track-cta" href={work.page} data-track={`Case ${work.title}`}>
            Read the case study
          </a>
        ) : null}
        {work.repo ? (
          <More href={work.repo} name={`Repo ${work.title}`}>
            Code
          </More>
        ) : null}
        {work.site ? (
          <More href={work.site} name={`Site ${work.title}`}>
            Lab site
          </More>
        ) : null}
      </footer>
      {work.tools ? <p className="tools">{work.tools}</p> : null}
    </div>
  );
}

export default function Work() {
  return (
    <section id="building" className="work">
      <div className="wrap work-head">
        <Lines lines={["Work"]} />
      </div>
      {WORK.map((work) => (
        <article className={`wrap lead ${work.id === "supply-chain" ? "lead-right" : ""}`} id={`work-${work.id}`} data-shot={SHOT[work.id]} key={work.id}>
          <Project work={work} />
        </article>
      ))}
    </section>
  );
}
