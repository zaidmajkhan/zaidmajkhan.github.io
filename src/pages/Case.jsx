import { useEffect } from "react";
import More from "../components/More.jsx";
import Phones from "../components/Phones.jsx";
import Shot from "../components/Shot.jsx";
import { CASES } from "../data/work.js";

function Screens({ screens, title }) {
  return (
    <section className="wrap case-screens" aria-label={`${title} screens`}>
      <div className={screens.phones ? "phone-row" : "desk-rows"}>
        {screens.items.map(([file, name, text], i) => (
          <figure key={file}>
            <div className="screen">
              <img
                src={`/screens/${file}.webp`}
                alt={`${title}, ${name}`}
                loading={i ? "lazy" : "eager"}
                decoding="async"
                width={screens.phones ? 780 : 2200}
                height={screens.phones ? 1688 : 1375}
              />
            </div>
            <figcaption>
              <h3>{name}</h3>
              <p>{text}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="note">{screens.note}</p>
    </section>
  );
}

function Build({ build }) {
  return (
    <section className="wrap case-build">
      <div>
        <h2>Built</h2>
        <ul>
          {build.done.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="planned">
        <h2>Still building</h2>
        <ul>
          {build.next.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div>
        <h2>The synthetic set</h2>
        <dl>
          {build.table.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default function Case({ id, onReady }) {
  const item = CASES[id];
  const [nextId, nextTitle] = item.next;

  useEffect(() => onReady(true), [onReady]);

  return (
    <main id="case" className="case">
      <header className="case-top">
        <div className="case-picture">
          <Shot name={item.shot} alt={item.alt}>
            {item.phones ? <Phones /> : null}
          </Shot>
        </div>
        <div className="wrap case-head">
          <h1>{item.title}</h1>
          <p>{item.summary}</p>
          <More href={item.repo} name={`Repo ${item.title} Case`}>
            See the code
          </More>
        </div>
      </header>

      <dl className="wrap case-facts">
        {item.facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <section className="wrap case-split">
        <h2>The problem</h2>
        <div>
          {item.problem.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </section>

      {item.screens ? <Screens screens={item.screens} title={item.title} /> : null}
      {item.build ? <Build build={item.build} /> : null}

      {item.steps ? (
        <section className="case-steps">
          <div className="wrap">
            <h2>{item.steps.title}</h2>
            <ol>
              {item.steps.items.map(([name, text], i) => (
                <li key={name}>
                  <img src={`/shots/marble-${i === item.steps.items.length - 1 ? "brass" : "steel"}.webp`} alt="" width="160" height="160" loading="lazy" />
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="wrap case-split">
        <h2>Decisions</h2>
        <ul className="case-decisions">
          {item.decisions.map(([name, text]) => (
            <li key={name}>
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {item.limits ? (
        <section className="wrap case-split">
          <h2>Known limits</h2>
          <div>
            <p>{item.limits}</p>
          </div>
        </section>
      ) : null}

      <nav className="wrap case-next" aria-label="More work">
        <a href={`/work/${nextId}/`} className="track-cta" data-track={`Next Case ${nextTitle}`}>
          <span>Next case study</span>
          <b>{nextTitle}</b>
        </a>
        <p>
          <a className="btn gloss track-cta" href="/#contact" data-track="Request Resume Case">
            Request resume
          </a>
          <More href="/#building" name="All Work Case">
            All work
          </More>
        </p>
      </nav>
    </main>
  );
}
