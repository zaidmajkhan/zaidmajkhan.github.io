import siteConfig from "../config/siteConfig.js";
import HeroVideo from "./HeroVideo.jsx";

const STATS = [
  ["47%", "shorter patient waits at CVS"],
  ["3.8", "GPA, Engineering Honors"],
  ["13", "campuses, one Resume Challenge winner"],
];

export default function Hero() {
  return (
    <section id="hero" className="hero">
      <HeroVideo />
      <div className="wrap hero-copy">
        <p className="eyebrow">Applied AI · Operations · SWE · ISE · Summer 2027</p>
        <h1>
          Zaid <em>Khan</em>
        </h1>
        <div className="hero-row">
          <div>
            <p className="lede">
              Industrial engineering at Texas A&amp;M. I find where systems lose people, then build the fix.
            </p>
            <p className="actions">
              <a className="btn gold track-cta" href="#building" data-track="See Work Hero">
                See my work
              </a>
              <a className="btn glass track-cta" href={siteConfig.linkedinUrl} target="_blank" rel="noreferrer" data-track="LinkedIn Hero">
                LinkedIn
              </a>
              <a className="btn glass track-cta" href={siteConfig.githubUrl} target="_blank" rel="noreferrer" data-track="GitHub Hero">
                GitHub
              </a>
            </p>
          </div>
          {siteConfig.portrait ? <img className="portrait" src={siteConfig.portrait} alt="Zaid Khan" /> : null}
          <ul className="stats">
            {STATS.map(([value, label]) => (
              <li key={label}>
                <b>{value}</b>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
