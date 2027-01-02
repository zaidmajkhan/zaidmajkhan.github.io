import { WORK } from "../data/work.js";
import { Stages, Waits } from "./Figures.jsx";
import More from "./More.jsx";
import Sheet, { Stats } from "./Sheet.jsx";

const SHOT = { greenlit: "neomuna", pharmasense: "europa", cvs: "mercury", hypercoach: "edz", "supply-chain": "cosmodrome" };
const FIGURE = { cvs: <Waits />, "supply-chain": <Stages /> };

function Project({ work }) {
  return (
    <Sheet as="h3" kind={`${work.kind}. ${work.status}.`} title={work.title} line={work.line}>
      <p className="brief">{work.brief}</p>
      <Stats items={work.stats} />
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
    </Sheet>
  );
}

export default function Work() {
  return (
    <section id="building" className="work">
      <h2 className="sr">Work</h2>
      {WORK.map((work) => (
        <article className="wrap lead" id={`work-${work.id}`} data-shot={SHOT[work.id]} key={work.id}>
          <Project work={work} />
        </article>
      ))}
    </section>
  );
}
