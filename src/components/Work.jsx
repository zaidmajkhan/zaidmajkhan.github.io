import siteConfig from "../config/siteConfig.js";
import { WORK } from "../data/work.js";
import { Stages, Study, Waits } from "./Figures.jsx";
import More from "./More.jsx";
import { Lines, useSeen } from "./Text.jsx";

const SHOT = { greenlit: "neomuna", pharmasense: "europa", hypercoach: "edz", "supply-chain": "cosmodrome" };
const FLAT = { hypercoach: <Study />, "supply-chain": <Stages /> };

/** Project card. The header carries the name and kind, like an item screen. */
function Card({ work, children }) {
  const [ref, seen] = useSeen("0px 0px -22% 0px");
  return (
    <div className={`card ${work.lead ? "card-gold" : ""}`} ref={ref} data-seen={seen} data-land="">
      <header>
        <h3>{work.title}</h3>
        <p>
          {work.kind}. {work.status}.
        </p>
      </header>
      <div className="card-body">
        <p className="line">{work.line}</p>
        {children}
        <dl>
          {work.story.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        {work.tools ? <p className="tools">{work.tools}</p> : null}
      </div>
      {work.page || work.site ? (
        <footer>
          {work.page ? (
            <a className={`btn track-cta ${work.lead ? "gloss" : "ghost-btn"}`} href={work.page} data-track={`Case ${work.title}`}>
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
      ) : null}
    </div>
  );
}

export default function Work() {
  return (
    <section id="building" className="work">
      <div className="wrap work-head">
        <Lines lines={["Work"]} />
      </div>
      {WORK.filter((work) => work.lead).map((work) => (
        <article className="wrap lead" id={`work-${work.id}`} data-shot={SHOT[work.id]} key={work.id}>
          <Card work={work} />
        </article>
      ))}
      <article className="wrap lead" id="work-cvs" data-shot="mercury">
        <Card work={WORK.find((work) => work.id === "cvs")}>
          <Waits />
        </Card>
      </article>
      {WORK.filter((work) => FLAT[work.id]).map((work) => (
        <article className={`wrap lead ${work.id === "supply-chain" ? "lead-right" : ""}`} id={`work-${work.id}`} data-shot={SHOT[work.id]} key={work.id}>
          <Card work={work}>{FLAT[work.id]}</Card>
          {work.id === "supply-chain" ? (
            <More href={siteConfig.githubUrl} name="GitHub Building">
              More on GitHub
            </More>
          ) : null}
        </article>
      ))}
    </section>
  );
}
