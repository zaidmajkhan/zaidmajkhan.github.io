import siteConfig from "../config/siteConfig.js";
import HeroVideo from "./HeroVideo.jsx";

const STONES = [
  ["3.8", "GPA"],
  ["47%", "shorter waits at CVS"],
  ["CPhT", "certified"],
];

export default function Hero() {
  return (
    <section id="hero" className="hero">
      <div className="orb orb-a" aria-hidden="true" />
      <div className="orb orb-b" aria-hidden="true" />
      <div className="wrap hero-grid">
        <div>
          <p className="eyebrow">Applied AI · Operations · SWE · ISE · Summer 2027</p>
          <h1>
            <span>Zaid</span> <em>Khan</em>
          </h1>
          <p className="lede">
            Industrial engineering at Texas A&amp;M. I find where systems lose people, then build the fix.
          </p>
          <p className="actions">
            <a className="btn solid track-cta" href="#building" data-track="See Work Hero">
              See my work
            </a>
            <a className="btn line track-cta" href={siteConfig.linkedinUrl} target="_blank" rel="noreferrer" data-track="LinkedIn Hero">
              LinkedIn
            </a>
            <a className="btn line track-cta" href={siteConfig.githubUrl} target="_blank" rel="noreferrer" data-track="GitHub Hero">
              GitHub
            </a>
          </p>
        </div>

        <div className="portal">
          <div className="portal-ring" aria-hidden="true" />
          <div className="portal-view">
            {siteConfig.portrait ? <img src={siteConfig.portrait} alt="Zaid Khan" /> : <HeroVideo />}
          </div>
          {siteConfig.portrait ? (
            <div className="portal-bubble">
              <HeroVideo />
            </div>
          ) : null}
          <ul>
            {STONES.map(([value, label]) => (
              <li key={label}>
                <b>{value}</b>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
